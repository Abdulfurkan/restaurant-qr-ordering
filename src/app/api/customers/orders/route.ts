import { NextRequest } from 'next/server'
import { prisma } from '@/lib/database'
import { ApiResponseHandler } from '@/lib/api/response'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const customerPhone = searchParams.get('customerPhone')
    const customerName = searchParams.get('customerName')
    const restaurantId = searchParams.get('restaurantId')
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '10')
    
    if (!customerPhone && !customerName) {
      return ApiResponseHandler.error('Customer phone or name is required')
    }
    
    const skip = (page - 1) * limit
    
    const where: any = {
      OR: [
        ...(customerPhone ? [{ customerPhone }] : []),
        ...(customerName ? [{ customerName }] : []),
      ],
      ...(restaurantId && { restaurantId }),
    }
    
    const [orders, total] = await Promise.all([
      prisma.order.findMany({
        where,
        include: {
          restaurant: {
            select: {
              id: true,
              name: true,
              logo: true,
              address: true,
            }
          },
          table: {
            select: {
              id: true,
              number: true,
            }
          },
          items: {
            include: {
              menuItem: {
                select: {
                  id: true,
                  name: true,
                  image: true,
                }
              },
              selectedOptions: {
                include: {
                  variation: true,
                  option: true,
                }
              }
            }
          },
          feedback: {
            select: {
              id: true,
              rating: true,
              comment: true,
              createdAt: true,
            }
          }
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      prisma.order.count({ where })
    ])
    
    return ApiResponseHandler.paginated(orders, page, limit, total)
  } catch (error) {
    console.error('Error fetching customer orders:', error)
    return ApiResponseHandler.serverError('Failed to fetch order history')
  }
}