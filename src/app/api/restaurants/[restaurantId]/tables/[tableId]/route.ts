import { NextRequest } from 'next/server'
import { requireRestaurantAccess } from '@/lib/auth/middleware'
import { ApiResponseHandler, withErrorHandling } from '@/lib/api/response'
import { validateRequest, updateTableSchema, UpdateTableData } from '@/lib/api/validation'
import { prisma } from '@/lib/prisma'
import { QRCodeService } from '@/lib/qr-code'

interface RouteParams {
  params: { restaurantId: string; tableId: string }
}

export async function GET(request: NextRequest, { params }: RouteParams) {
  return requireRestaurantAccess(request, params.restaurantId, async (req) => {
    return withErrorHandling(async () => {
      const table = await prisma.table.findFirst({
        where: {
          id: params.tableId,
          restaurantId: params.restaurantId
        },
        include: {
          currentOrder: {
            include: {
              items: {
                include: {
                  menuItem: {
                    select: {
                      id: true,
                      name: true,
                      price: true,
                    }
                  },
                  selectedOptions: true,
                }
              }
            }
          },
          orders: {
            take: 10,
            orderBy: { createdAt: 'desc' },
            include: {
              items: {
                include: {
                  menuItem: {
                    select: {
                      id: true,
                      name: true,
                    }
                  }
                }
              }
            }
          }
        }
      })

      if (!table) {
        return ApiResponseHandler.notFound('Table not found')
      }

      return ApiResponseHandler.success(table)
    })()
  })
}

export async function PUT(request: NextRequest, { params }: RouteParams) {
  return requireRestaurantAccess(request, params.restaurantId, async (req) => {
    return withErrorHandling(async () => {
      const body = await request.json()
      
      // Validate request data
      const validation = validateRequest(updateTableSchema, body)
      if (!validation.success) {
        return ApiResponseHandler.validation(validation.errors)
      }

      const data: UpdateTableData = validation.data

      // Check if table exists
      const existingTable = await prisma.table.findFirst({
        where: {
          id: params.tableId,
          restaurantId: params.restaurantId
        }
      })

      if (!existingTable) {
        return ApiResponseHandler.notFound('Table not found')
      }

      // Check if new table number conflicts (if number is being changed)
      if (data.number && data.number !== existingTable.number) {
        const conflictingTable = await prisma.table.findFirst({
          where: {
            restaurantId: params.restaurantId,
            number: data.number,
            id: { not: params.tableId }
          }
        })

        if (conflictingTable) {
          return ApiResponseHandler.error('Table number already exists', 409)
        }
      }

      // Update table
      const updatedTable = await prisma.table.update({
        where: { id: params.tableId },
        data,
        include: {
          currentOrder: {
            include: {
              items: {
                include: {
                  menuItem: {
                    select: {
                      id: true,
                      name: true,
                      price: true,
                    }
                  }
                }
              }
            }
          },
          _count: {
            select: {
              orders: true,
            }
          }
        }
      })

      return ApiResponseHandler.updated(updatedTable, 'Table updated successfully')
    })()
  })
}

export async function DELETE(request: NextRequest, { params }: RouteParams) {
  return requireRestaurantAccess(request, params.restaurantId, async (req) => {
    return withErrorHandling(async () => {
      // Check if table exists
      const table = await prisma.table.findFirst({
        where: {
          id: params.tableId,
          restaurantId: params.restaurantId
        },
        include: {
          currentOrder: true,
        }
      })

      if (!table) {
        return ApiResponseHandler.notFound('Table not found')
      }

      // Don't allow deletion if table has an active order
      if (table.currentOrder) {
        return ApiResponseHandler.error('Cannot delete table with active order', 409)
      }

      // Delete table
      await prisma.table.delete({
        where: { id: params.tableId }
      })

      return ApiResponseHandler.deleted('Table deleted successfully')
    })()
  })
}