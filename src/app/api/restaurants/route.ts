import { NextRequest } from 'next/server'
import { requireRole } from '@/lib/auth/middleware'
import { ApiResponseHandler, withErrorHandling } from '@/lib/api/response'
import { validateRequest, createRestaurantSchema, CreateRestaurantData } from '@/lib/api/validation'
import { prisma } from '@/lib/prisma'

export async function POST(request: NextRequest) {
  return requireRole(request, ['RESTAURANT_OWNER'], async (req) => {
    return withErrorHandling(async () => {
      const body = await request.json()
      
      // Validate request data
      const validation = validateRequest(createRestaurantSchema, body)
      if (!validation.success) {
        return ApiResponseHandler.validation(validation.errors)
      }

      const data: CreateRestaurantData = validation.data

      // Check if user already has a restaurant
      const existingUser = await prisma.user.findUnique({
        where: { id: req.user.userId },
        include: { restaurant: true }
      })

      if (existingUser?.restaurant) {
        return ApiResponseHandler.error('User already owns a restaurant', 409)
      }

      // Create restaurant and update user
      const result = await prisma.$transaction(async (tx) => {
        // Create restaurant
        const restaurant = await tx.restaurant.create({
          data: {
            ...data,
            ownerId: req.user.userId,
          },
          include: {
            settings: true,
          }
        })

        // Create default restaurant settings
        const settings = await tx.restaurantSettings.create({
          data: {
            restaurantId: restaurant.id,
            currency: 'USD',
            taxRate: 0.0875, // Default 8.75% tax
            serviceChargeRate: 0.0, // No service charge by default
            acceptsOnlinePayments: true,
            requiresTableService: false,
            autoAcceptOrders: true,
          }
        })

        // Create default operating hours (9 AM - 10 PM daily)
        const operatingHoursData = Array.from({ length: 7 }, (_, day) => ({
          restaurantSettingsId: settings.id,
          dayOfWeek: day,
          openTime: '09:00',
          closeTime: '22:00',
          isOpen: true,
        }))

        await tx.operatingHours.createMany({
          data: operatingHoursData
        })

        // Update user's restaurantId
        await tx.user.update({
          where: { id: req.user.userId },
          data: { restaurantId: restaurant.id }
        })

        // Return restaurant with settings and operating hours
        return await tx.restaurant.findUnique({
          where: { id: restaurant.id },
          include: {
            settings: {
              include: {
                operatingHours: true,
              }
            }
          }
        })
      })

      return ApiResponseHandler.created(result, 'Restaurant created successfully')
    })()
  })
}

export async function GET(request: NextRequest) {
  return requireRole(request, ['RESTAURANT_OWNER', 'STAFF'], async (req) => {
    return withErrorHandling(async () => {
      let restaurantId = req.user.restaurantId

      // If no restaurant ID in token, get from user record
      if (!restaurantId) {
        const user = await prisma.user.findUnique({
          where: { id: req.user.userId },
          select: { restaurantId: true }
        })
        restaurantId = user?.restaurantId || undefined
      }

      if (!restaurantId) {
        return ApiResponseHandler.notFound('No restaurant found for this user')
      }

      const restaurant = await prisma.restaurant.findUnique({
        where: { id: restaurantId },
        include: {
          settings: {
            include: {
              operatingHours: true,
            }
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