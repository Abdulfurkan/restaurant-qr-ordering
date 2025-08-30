import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { AuthUtils, AuthError, AUTH_ERRORS } from '@/lib/auth/utils'
import { ApiResponseHandler, withErrorHandling } from '@/lib/api/response'
import { validateRequest, registerSchema, RegisterData } from '@/lib/api/validation'

export async function POST(request: NextRequest) {
  return withErrorHandling(async () => {
    const body = await request.json()
    
    // Validate request data
    const validation = validateRequest(registerSchema, body)
    if (!validation.success) {
      return ApiResponseHandler.validation(validation.errors)
    }

    const { name, email, password, role }: RegisterData = validation.data

    // Check if user already exists
    const existingUser = await prisma.user.findUnique({
      where: { email }
    })

    if (existingUser) {
      return ApiResponseHandler.error('Email already registered', 409)
    }

    // Hash password
    const passwordHash = await AuthUtils.hashPassword(password)

    // Create user
    const user = await prisma.user.create({
      data: {
        name,
        email,
        passwordHash,
        role,
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        restaurantId: true,
        createdAt: true,
      }
    })

    // Generate JWT token
    const token = AuthUtils.generateToken({
      userId: user.id,
      email: user.email,
      role: user.role,
      restaurantId: user.restaurantId || undefined,
    })

    return ApiResponseHandler.created({
      user,
      token,
    }, 'Account created successfully')
  })()
}