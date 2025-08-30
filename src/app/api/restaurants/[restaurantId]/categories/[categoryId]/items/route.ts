import { NextRequest } from 'next/server'
import { requireRestaurantAccess } from '@/lib/auth/middleware'
import { ApiResponseHandler, withErrorHandling } from '@/lib/api/response'
import { validateRequest, createMenuItemSchema, CreateMenuItemData } from '@/lib/api/validation'
import { prisma } from '@/lib/prisma'

interface RouteParams {
  params: { restaurantId: string; categoryId: string }
}

export async function GET(request: NextRequest, { params }: RouteParams) {
  return requireRestaurantAccess(request, params.restaurantId, async (req) => {
    return withErrorHandling(async () => {
      const { searchParams } = new URL(request.url)
      const includeVariations = searchParams.get('includeVariations') === 'true'

      const items = await prisma.menuItem.findMany({
        where: { 
          categoryId: params.categoryId,
          category: {
            restaurantId: params.restaurantId
          }
        },
        include: {
          variations: includeVariations ? {
            include: {
              options: true,
            }
          } : false,
          category: {
            select: {
              id: true,
              name: true,
            }
          }
        },
        orderBy: { sortOrder: 'asc' }
      })

      return ApiResponseHandler.success(items)
    })()
  })
}

export async function POST(request: NextRequest, { params }: RouteParams) {
  return requireRestaurantAccess(request, params.restaurantId, async (req) => {
    return withErrorHandling(async () => {
      const body = await request.json()
      
      // Validate request data
      const validation = validateRequest(createMenuItemSchema, body)
      if (!validation.success) {
        return ApiResponseHandler.validation(validation.errors)
      }

      const { variations, ...itemData }: CreateMenuItemData = validation.data

      // Verify category belongs to restaurant
      const category = await prisma.menuCategory.findFirst({
        where: {
          id: params.categoryId,
          restaurantId: params.restaurantId
        }
      })

      if (!category) {
        return ApiResponseHandler.notFound('Category not found')
      }

      // Get the next sort order if not provided
      let sortOrder = itemData.sortOrder
      if (sortOrder === undefined) {
        const lastItem = await prisma.menuItem.findFirst({
          where: { categoryId: params.categoryId },
          orderBy: { sortOrder: 'desc' }
        })
        sortOrder = (lastItem?.sortOrder || 0) + 1
      }

      // Create menu item with variations in a transaction
      const menuItem = await prisma.$transaction(async (tx) => {
        // Create the menu item
        const item = await tx.menuItem.create({
          data: {
            ...itemData,
            sortOrder,
            categoryId: params.categoryId,
          }
        })

        // Create variations and options if provided
        if (variations && variations.length > 0) {
          for (const variation of variations) {
            const { options, ...variationData } = variation
            
            const createdVariation = await tx.menuItemVariation.create({
              data: {
                ...variationData,
                menuItemId: item.id,
              }
            })

            // Create options for this variation
            if (options && options.length > 0) {
              await tx.menuItemOption.createMany({
                data: options.map(option => ({
                  ...option,
                  variationId: createdVariation.id,
                }))
              })
            }
          }
        }

        // Return the complete item with variations and options
        return tx.menuItem.findUnique({
          where: { id: item.id },
          include: {
            variations: {
              include: {
                options: true,
              }
            },
            category: {
              select: {
                id: true,
                name: true,
              }
            }
          }
        })
      })

      return ApiResponseHandler.created(menuItem, 'Menu item created successfully')
    })()
  })
}