/**
 * Middleware for OBHIS Result Management System
 * Handles authentication and role-based route protection
 * Updated for Convex Auth
 */

import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

// Routes that don't require authentication
const publicRoutes = ['/login', '/api/auth']

// Role to allowed paths mapping
const rolePaths: Record<string, string[]> = {
    ADMIN: ['/admin'],
    TEACHER: ['/teacher'],
    PARENT: ['/parent'],
    STUDENT: ['/student'],
}

// Role to dashboard mapping
const roleDashboards: Record<string, string> = {
    ADMIN: '/admin',
    TEACHER: '/teacher',
    PARENT: '/parent',
    STUDENT: '/student',
}

export function middleware(request: NextRequest) {
    const { pathname } = request.nextUrl

    // Allow public routes
    if (publicRoutes.some((route) => pathname.startsWith(route))) {
        return NextResponse.next()
    }

    // Allow static files and api routes
    if (
        pathname.startsWith('/_next') ||
        pathname.startsWith('/favicon') ||
        pathname.includes('.') ||
        pathname.startsWith('/api/')
    ) {
        return NextResponse.next()
    }

    // Check for protected routes
    const isProtectedRoute = Object.values(rolePaths)
        .flat()
        .some((path) => pathname.startsWith(path))

    if (!isProtectedRoute) {
        // Not a protected route (e.g., home page), allow through
        return NextResponse.next()
    }

    // For Convex Auth, the session is managed via cookies
    // Check for Convex Auth session cookie
    const convexAuthCookie = request.cookies.get('convex-auth')?.value

    // Also check for the auth token (fallback)
    const authToken = request.cookies.get('auth_token')?.value

    // No session cookies, redirect to login
    if (!convexAuthCookie && !authToken) {
        const loginUrl = new URL('/login', request.url)
        return NextResponse.redirect(loginUrl)
    }

    // Note: Role-based access control is handled client-side after Convex Auth loads
    // The middleware just ensures the user has a session cookie
    // Full role verification happens in the client components using useQuery

    return NextResponse.next()
}

export const config = {
    matcher: [
        // Match all routes except static files
        '/((?!_next/static|_next/image|favicon.ico|public).*)',
    ],
}
