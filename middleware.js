// middleware.js
import { NextResponse } from 'next/server'

export function middleware(request) {
  const { pathname } = request.nextUrl
  
  // If the path is not the root "/", redirect to "/"
  if (pathname !== '/') {
    return NextResponse.redirect(new URL('/', request.url))
  }
  
  return NextResponse.next()
}

export const config = {
  matcher: [
    // Apply to all routes except API routes, static files, and the root path
    '/((?!api|_next/static|_next/image|favicon.ico|aiworkshop|feedback).*)',
  ],
}