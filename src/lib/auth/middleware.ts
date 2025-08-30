import { NextRequest, NextResponse } from 'next/server'
import { AuthUtils, JWTPayload, AuthError, AUTH_ERRORS } from './utils'
import { prisma } from '@/lib/prisma'

export interface AuthenticatedRequest extends NextRequest {
  user: JWTPayload
}

export async function requireAuth(
  request: NextRequest,
  handler: (req: AuthenticatedRequest) => Promise<NextResponse>
): Promise<NextResponse> {
  try {
    const token = AuthUtils.extractTokenFromRequest(request)
    
    if (!token) {
      return NextResponse.json(
        { success: false, error: 'No authentication token provided' },
        { status: 401 }
      )
    }

    const payload = AuthUtils.verifyToken(token)
    if (!payload) {
      return NextResponse.json(
        { success: false, error: 'Invalid or expired token' },
        { status: 401 }
      )
    }

    // Verify user still exists in database
    const user = await prisma.user.findUnique({
      where: { id: payload.userId }
    })

    if (!user) {
      return NextResponse.json(
        { success: false, error: 'User not found' },
        { status: 401 }
      )
    }

    // Attach user to request
    const authenticatedRequest = request as AuthenticatedRequest
    authenticatedRequest.user = payload

    return handler(authenticatedRequest)
  } catch (error) {
    console.error('Authentication error:', error)
    return NextResponse.json(
      { success: false, error: 'Authentication failed' },
      { status: 500 }
    )
  }
}

export async function requireRestaurantAccess(
  request: NextRequest,
  restaurantId: string,
  handler: (req: AuthenticatedRequest) => Promise<NextResponse>
): Promise<NextResponse> {
  return requireAuth(request, async (req) => {
    const { user } = req

    // Check if user has access to this restaurant
    if (user.role === 'RESTAURANT_OWNER' && user.restaurantId !== restaurantId) {
      return NextResponse.json(
        { success: false, error: 'Access denied to this restaurant' },
        { status: 403 }
      )
    }

    if (user.role === 'STAFF') {
      // Verify staff member has access to this restaurant
      const staffUser = await prisma.user.findFirst({
        where: {
          id: user.userId,
          restaurantId: restaurantId
        }
      })

      if (!staffUser) {
        return NextResponse.json(
          { success: false, error: 'Access denied to this restaurant' },
          { status: 403 }
        )
      }
    }

    return handler(req)
  })
}

export async function requireRole(
  request: NextRequest,
  allowedRoles: string[],
  handler: (req: AuthenticatedRequest) => Promise<NextResponse>
): Promise<NextResponse> {
  return requireAuth(request, async (req) => {
    const { user } = req

    if (!allowedRoles.includes(user.role)) {
      return NextResponse.json(
        { success: false, error: 'Insufficient permissions' },
        { status: 403 }
      )
    }

    return handler(req)
  })
}