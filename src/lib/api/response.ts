import { NextResponse } from 'next/server'

export interface ApiResponse<T = any> {
  success: boolean
  data?: T
  error?: string
  message?: string
}

export interface PaginatedResponse<T> {
  success: boolean
  data: T[]
  pagination: {
    page: number
    limit: number
    total: number
    totalPages: number
  }
}

export class ApiResponseHandler {
  static success<T>(data: T, message?: string): NextResponse {
    return NextResponse.json({
      success: true,
      data,
      message,
    })
  }

  static error(error: string, status: number = 400): NextResponse {
    return NextResponse.json(
      {
        success: false,
        error,
      },
      { status }
    )
  }

  static paginated<T>(
    data: T[],
    page: number,
    limit: number,
    total: number
  ): NextResponse {
    const totalPages = Math.ceil(total / limit)

    return NextResponse.json({
      success: true,
      data,
      pagination: {
        page,
        limit,
        total,
        totalPages,
      },
    })
  }

  static created<T>(data: T, message?: string): NextResponse {
    return NextResponse.json(
      {
        success: true,
        data,
        message: message || 'Resource created successfully',
      },
      { status: 201 }
    )
  }

  static updated<T>(data: T, message?: string): NextResponse {
    return NextResponse.json({
      success: true,
      data,
      message: message || 'Resource updated successfully',
    })
  }

  static deleted(message?: string): NextResponse {
    return NextResponse.json({
      success: true,
      message: message || 'Resource deleted successfully',
    })
  }

  static unauthorized(message?: string): NextResponse {
    return NextResponse.json(
      {
        success: false,
        error: message || 'Unauthorized access',
      },
      { status: 401 }
    )
  }

  static forbidden(message?: string): NextResponse {
    return NextResponse.json(
      {
        success: false,
        error: message || 'Forbidden access',
      },
      { status: 403 }
    )
  }

  static notFound(message?: string): NextResponse {
    return NextResponse.json(
      {
        success: false,
        error: message || 'Resource not found',
      },
      { status: 404 }
    )
  }

  static validation(errors: Record<string, string>): NextResponse {
    return NextResponse.json(
      {
        success: false,
        error: 'Validation failed',
        validationErrors: errors,
      },
      { status: 422 }
    )
  }

  static serverError(message?: string): NextResponse {
    return NextResponse.json(
      {
        success: false,
        error: message || 'Internal server error',
      },
      { status: 500 }
    )
  }
}

export const withErrorHandling = (
  handler: () => Promise<NextResponse>
) => {
  return async (): Promise<NextResponse> => {
    try {
      return await handler()
    } catch (error) {
      console.error('API Error:', error)
      
      if (error instanceof Error) {
        return ApiResponseHandler.serverError(error.message)
      }
      
      return ApiResponseHandler.serverError('Unknown error occurred')
    }
  }
}