import { NextRequest, NextResponse } from 'next/server'
import { jwtVerify } from 'jose'

export async function middleware(request: NextRequest) {
  // Check if this is a dashboard route
  if (request.nextUrl.pathname.startsWith('/dashboard')) {
    const token = request.cookies.get('auth-token')?.value

    if (!token) {
      return NextResponse.redirect(new URL('/auth/login', request.url))
    }

    try {
      const secret = new TextEncoder().encode(
        process.env.JWT_SECRET || 'your-secret-key'
      )
      
      const { payload } = await jwtVerify(token, secret)
      
      // Check if user has restaurant access
      if (!payload.role || !['RESTAURANT_OWNER', 'STAFF'].includes(payload.role as string)) {
        return NextResponse.redirect(new URL('/auth/login?error=unauthorized', request.url))
      }

      // Add user info to request headers
      const requestHeaders = new Headers(request.headers)
      requestHeaders.set('x-user-id', payload.sub as string)
      requestHeaders.set('x-user-role', payload.role as string)
      requestHeaders.set('x-restaurant-id', payload.restaurantId as string || '')

      return NextResponse.next({
        request: {
          headers: requestHeaders,
        },
      })
    } catch (error) {
      console.error('JWT verification failed:', error)
      return NextResponse.redirect(new URL('/auth/login?error=invalid-token', request.url))
    }
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/dashboard/:path*']
}