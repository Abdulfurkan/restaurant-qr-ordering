import { NextRequest } from 'next/server'
import { requireRestaurantAccess } from '@/lib/auth/middleware'
import { ApiResponseHandler, withErrorHandling } from '@/lib/api/response'
import { validateRequest, createMenuCategorySchema, CreateMenuCategoryData } from '@/lib/api/validation'
import { prisma } from '@/lib/prisma'

interface RouteParams {
  params: { restaurantId: string }
}

export async function GET(request: NextRequest, { params }: RouteParams) {
  const { restaurantId } = await params
  return requireRestaurantAccess(request, restaurantId, async (req) => {
    return withErrorHandling(async () => {
      const { searchParams } = new URL(request.url)
      const includeItems = searchParams.get('includeItems') === 'true'

      const categories = await prisma.menuCategory.findMany({
        where: { 
          restaurantId: restaurantId,
          isActive: true,
        },
        include: {
          items: includeItems ? {
            where: { isAvailable: true },
            include: {
              variations: {
                include: {
                  options: true,
                }
              }
            },
            orderBy: { sortOrder: 'asc' }
          } : false,
          _count: {
            select: {
              items: true,
            }
          }
        },
        orderBy: { sortOrder: 'asc' }
      })

      return ApiResponseHandler.success(categories)
    })()
  })
}

export async function POST(request: NextRequest, { params }: RouteParams) {
  const { restaurantId } = await params
  return requireRestaurantAccess(request, restaurantId, async (req) => {
    return withErrorHandling(async () => {
      const body = await request.json()
      
      // Validate request data
      const validation = validateRequest(createMenuCategorySchema, body)
      if (!validation.success) {
        return ApiResponseHandler.validation(validation.errors)
      }

      const data: CreateMenuCategoryData = validation.data

      // Get the next sort order if not provided
      let sortOrder = data.sortOrder
      if (sortOrder === undefined) {
        const lastCategory = await prisma.menuCategory.findFirst({
          where: { restaurantId: restaurantId },
          orderBy: { sortOrder: 'desc' }
        })
        sortOrder = (lastCategory?.sortOrder || 0) + 1
      }

      // Create category
      const category = await prisma.menuCategory.create({
        data: {
          ...data,
          sortOrder,
          restaurantId: restaurantId,
        },
        include: {
          _count: {
            select: {
              items: true,
            }
          }
        }
      })

      return ApiResponseHandler.created(category, 'Menu category created successfully')
    })()
  })
}