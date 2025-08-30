import { NextRequest } from 'next/server'
import { requireAuth } from '@/lib/auth/middleware'
import { ApiResponseHandler } from '@/lib/api/response'
import { prisma } from '@/lib/prisma'

export async function GET(request: NextRequest) {
  return requireAuth(request, async (req) => {
    const user = await prisma.user.findUnique({
      where: { id: req.user.userId },
      include: {
        restaurant: {
          select: {
            id: true,
            name: true,
            logo: true,
          }
        }
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        restaurantId: true,
        restaurant: true,
        createdAt: true,
        updatedAt: true,
      }
    })

    if (!user) {
      return ApiResponseHandler.notFound('User not found')
    }

    return ApiResponseHandler.success(user)
  })
}