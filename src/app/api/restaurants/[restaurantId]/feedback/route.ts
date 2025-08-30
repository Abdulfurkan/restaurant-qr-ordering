import { NextRequest } from 'next/server'
import { prisma } from '@/lib/database'
import { ApiResponseHandler } from '@/lib/api/response'
import { z } from 'zod'

const createFeedbackSchema = z.object({
  orderId: z.string().optional(),
  customerName: z.string().optional(),
  customerEmail: z.string().email().optional(),
  rating: z.number().min(1).max(5),
  comment: z.string().optional(),
  serviceRating: z.number().min(1).max(5).optional(),
  foodRating: z.number().min(1).max(5).optional(),
  speedRating: z.number().min(1).max(5).optional(),
  valueRating: z.number().min(1).max(5).optional(),
  isAnonymous: z.boolean().default(false),
  isPublic: z.boolean().default(true),
})

export async function POST(
  request: NextRequest,
  { params }: { params: { restaurantId: string } }
) {
  try {
    const { restaurantId } = params
    const body = await request.json()
    
    const validatedData = createFeedbackSchema.parse(body)
    
    // Verify restaurant exists
    const restaurant = await prisma.restaurant.findUnique({
      where: { id: restaurantId }
    })
    
    if (!restaurant) {
      return ApiResponseHandler.notFound('Restaurant not found')
    }
    
    // If orderId is provided, verify the order exists and belongs to the restaurant
    if (validatedData.orderId) {
      const order = await prisma.order.findFirst({
        where: {
          id: validatedData.orderId,
          restaurantId,
          status: 'SERVED' // Only allow feedback for completed orders
        }
      })
      
      if (!order) {
        return ApiResponseHandler.notFound('Order not found or not completed')
      }
      
      // Check if feedback already exists for this order
      const existingFeedback = await prisma.feedback.findUnique({
        where: { orderId: validatedData.orderId }
      })
      
      if (existingFeedback) {
        return ApiResponseHandler.error('Feedback already submitted for this order', 409)
      }
    }
    
    const feedback = await prisma.feedback.create({
      data: {
        ...validatedData,
        restaurantId,
      },
      include: {
        order: {
          select: {
            id: true,
            createdAt: true,
            totalAmount: true,
          }
        }
      }
    })
    
    return ApiResponseHandler.created(feedback, 'Feedback submitted successfully')
  } catch (error) {
    console.error('Error creating feedback:', error)
    
    if (error instanceof z.ZodError) {
      return ApiResponseHandler.validation(
        error.errors.reduce((acc, err) => {
          acc[err.path.join('.')] = err.message
          return acc
        }, {} as Record<string, string>)
      )
    }
    
    return ApiResponseHandler.serverError('Failed to submit feedback')
  }
}

export async function GET(
  request: NextRequest,
  { params }: { params: { restaurantId: string } }
) {
  try {
    const { restaurantId } = params
    const { searchParams } = new URL(request.url)
    
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '10')
    const includePrivate = searchParams.get('includePrivate') === 'true'
    const minRating = searchParams.get('minRating')
    const maxRating = searchParams.get('maxRating')
    
    const skip = (page - 1) * limit
    
    const where: any = {
      restaurantId,
      ...(includePrivate ? {} : { isPublic: true }),
      ...(minRating && { rating: { gte: parseInt(minRating) } }),
      ...(maxRating && { rating: { lte: parseInt(maxRating) } }),
    }
    
    const [feedback, total] = await Promise.all([
      prisma.feedback.findMany({
        where,
        include: {
          order: {
            select: {
              id: true,
              createdAt: true,
              totalAmount: true,
            }
          }
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      prisma.feedback.count({ where })
    ])
    
    return ApiResponseHandler.paginated(feedback, page, limit, total)
  } catch (error) {
    console.error('Error fetching feedback:', error)
    return ApiResponseHandler.serverError('Failed to fetch feedback')
  }
}