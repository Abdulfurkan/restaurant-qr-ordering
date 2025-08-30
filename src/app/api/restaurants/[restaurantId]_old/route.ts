import { NextRequest } from 'next/server'
import { requireRestaurantAccess } from '@/lib/auth/middleware'
import { ApiResponseHandler, withErrorHandling } from '@/lib/api/response'
import { validateRequest, updateRestaurantSchema, UpdateRestaurantData } from '@/lib/api/validation'
import { prisma } from '@/lib/prisma'

interface RouteParams {
  params: { id: string }
}

export async function GET(request: NextRequest, { params }: RouteParams) {
  return requireRestaurantAccess(request, params.id, async (req) => {
    return withErrorHandling(async () => {
      const restaurant = await prisma.restaurant.findUnique({
        where: { id: params.id },
        include: {
          settings: {
            include: {
              operatingHours: true,
            }
          },
          tables: {
            orderBy: { number: 'asc' }
          },
          categories: {
            include: {
              items: {
                include: {
                  variations: {
                    include: {
                      options: true,
                    }
                  }
                }
              }
            },
            orderBy: { sortOrder: 'asc' }
          },
          _count: {
            select: {
              tables: true,
              categories: true,
              orders: true,
            }
          }
        }
      })

      if (!restaurant) {
        return ApiResponseHandler.notFound('Restaurant not found')
      }

      return ApiResponseHandler.success(restaurant)
    })()
  })
}

export async function PUT(request: NextRequest, { params }: RouteParams) {
  return requireRestaurantAccess(request, params.id, async (req) => {
    return withErrorHandling(async () => {
      const body = await request.json()
      
      // Validate request data
      const validation = validateRequest(updateRestaurantSchema, body)
      if (!validation.success) {
        return ApiResponseHandler.validation(validation.errors)
      }

      const data: UpdateRestaurantData = validation.data

      // Check if restaurant exists and user has access
      const restaurant = await prisma.restaurant.findUnique({
        where: { id: params.id }
      })

      if (!restaurant) {
        return ApiResponseHandler.notFound('Restaurant not found')
      }

      // Update restaurant
      const updatedRestaurant = await prisma.restaurant.update({
        where: { id: params.id },
        data,
        include: {
          settings: {
            include: {
              operatingHours: true,
            }
          }
        }
      })

      return ApiResponseHandler.updated(updatedRestaurant, 'Restaurant updated successfully')
    })()
  })
}

export async function DELETE(request: NextRequest, { params }: RouteParams) {
  return requireRestaurantAccess(request, params.id, async (req) => {
    return withErrorHandling(async () => {
      // Only restaurant owner can delete
      if (req.user.role !== 'RESTAURANT_OWNER') {
        return ApiResponseHandler.forbidden('Only restaurant owners can delete restaurants')
      }

      const restaurant = await prisma.restaurant.findUnique({
        where: { id: params.id }
      })

      if (!restaurant) {
        return ApiResponseHandler.notFound('Restaurant not found')
      }

      if (restaurant.ownerId !== req.user.userId) {
        return ApiResponseHandler.forbidden('You can only delete your own restaurant')
      }

      // Delete restaurant (cascade will handle related records)
      await prisma.restaurant.delete({
        where: { id: params.id }
      })

      return ApiResponseHandler.deleted('Restaurant deleted successfully')
    })()
  })
}