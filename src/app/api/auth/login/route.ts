import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { AuthUtils } from '@/lib/auth/utils'
import { ApiResponseHandler, withErrorHandling } from '@/lib/api/response'
import { validateRequest, loginSchema, LoginData } from '@/lib/api/validation'

export async function POST(request: NextRequest) {
  return withErrorHandling(async () => {
    const body = await request.json()
    
    // Validate request data
    const validation = validateRequest(loginSchema, body)
    if (!validation.success) {
      return ApiResponseHandler.validation(validation.errors)
    }

    const { email, password }: LoginData = validation.data

    // Find user by email
    const user = await prisma.user.findUnique({
      where: { email },
      include: {
        restaurant: {
          select: {
            id: true,
            name: true,
            logo: true,
          }
        }
      }
    })

    if (!user) {
      return ApiResponseHandler.error('Invalid email or password', 401)
    }

    // Verify password
    const isValidPassword = await AuthUtils.verifyPassword(password, user.passwordHash)
    if (!isValidPassword) {
      return ApiResponseHandler.error('Invalid email or password', 401)
    }

    // Generate JWT token
    const token = AuthUtils.generateToken({
      userId: user.id,
      email: user.email,
      role: user.role,
      restaurantId: user.restaurantId || undefined,
    })

    // Return user data without password
    const { passwordHash, ...userWithoutPassword } = user

    return ApiResponseHandler.success({
      user: userWithoutPassword,
      token,
    }, 'Login successful')
  })()
}