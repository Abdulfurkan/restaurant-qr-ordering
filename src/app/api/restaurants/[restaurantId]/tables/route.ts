import { NextRequest } from 'next/server'
import { requireRestaurantAccess } from '@/lib/auth/middleware'
import { ApiResponseHandler, withErrorHandling } from '@/lib/api/response'
import { validateRequest, createTableSchema, CreateTableData } from '@/lib/api/validation'
import { prisma } from '@/lib/prisma'
import { QRCodeService } from '@/lib/qr-code'

interface RouteParams {
  params: { restaurantId: string }
}

export async function GET(request: NextRequest, { params }: RouteParams) {
  return requireRestaurantAccess(request, params.restaurantId, async (req) => {
    return withErrorHandling(async () => {
      const { searchParams } = new URL(request.url)
      const includeCurrentOrder = searchParams.get('includeCurrentOrder') === 'true'

      const tables = await prisma.table.findMany({
        where: { 
          restaurantId: params.restaurantId 
        },
        include: {
          currentOrder: includeCurrentOrder ? {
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
          } : false,
          _count: {
            select: {
              orders: true,
            }
          }
        },
        orderBy: { number: 'asc' }
      })

      return ApiResponseHandler.success(tables)
    })()
  })
}

export async function POST(request: NextRequest, { params }: RouteParams) {
  return requireRestaurantAccess(request, params.restaurantId, async (req) => {
    return withErrorHandling(async () => {
      const body = await request.json()
      
      // Validate request data
      const validation = validateRequest(createTableSchema, body)
      if (!validation.success) {
        return ApiResponseHandler.validation(validation.errors)
      }

      const data: CreateTableData = validation.data

      // Check if table number already exists
      const existingTable = await prisma.table.findFirst({
        where: {
          restaurantId: params.restaurantId,
          number: data.number
        }
      })

      if (existingTable) {
        return ApiResponseHandler.error('Table number already exists', 409)
      }

      // Generate QR code
      const qrCode = await QRCodeService.generateQRCode(params.restaurantId, data.number)

      // Create table
      const table = await prisma.table.create({
        data: {
          ...data,
          restaurantId: params.restaurantId,
          qrCode,
        },
        include: {
          _count: {
            select: {
              orders: true,
            }
          }
        }
      })

      return ApiResponseHandler.created(table, 'Table created successfully')
    })()
  })
}