import { NextRequest } from 'next/server'
import { ApiResponseHandler, withErrorHandling } from '@/lib/api/response'
import { prisma } from '@/lib/prisma'

interface RouteParams {
  params: { orderId: string }
}

export async function GET(request: NextRequest, { params }: RouteParams) {
  return withErrorHandling(async () => {
    const order = await prisma.order.findUnique({
      where: { id: params.orderId },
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
        },
        table: {
          select: {
            id: true,
            number: true,
          }
        },
        restaurant: {
          select: {
            id: true,
            name: true,
            phone: true,
          }
        }
      }
    })

    if (!order) {
      return ApiResponseHandler.notFound('Order not found')
    }

    return ApiResponseHandler.success(order)
  })()
}