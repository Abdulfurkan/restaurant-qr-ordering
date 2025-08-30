import { NextRequest } from 'next/server'
import { requireRestaurantAccess } from '@/lib/auth/middleware'
import { ApiResponseHandler, withErrorHandling } from '@/lib/api/response'
import { prisma } from '@/lib/prisma'
import { QRCodeService } from '@/lib/qr-code'

interface RouteParams {
  params: { restaurantId: string; tableId: string }
}

export async function POST(request: NextRequest, { params }: RouteParams) {
  return requireRestaurantAccess(request, params.restaurantId, async (req) => {
    return withErrorHandling(async () => {
      // Check if table exists
      const table = await prisma.table.findFirst({
        where: {
          id: params.tableId,
          restaurantId: params.restaurantId
        }
      })

      if (!table) {
        return ApiResponseHandler.notFound('Table not found')
      }

      // Generate new QR code
      const newQrCode = await QRCodeService.generateQRCode(params.restaurantId, table.number)

      // Update table with new QR code
      const updatedTable = await prisma.table.update({
        where: { id: params.tableId },
        data: { qrCode: newQrCode },
        select: {
          id: true,
          number: true,
          qrCode: true,
          updatedAt: true,
        }
      })

      return ApiResponseHandler.success(updatedTable, 'QR code regenerated successfully')
    })()
  })
}