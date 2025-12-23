import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { verifyAccessToken } from './lib/auth/jwt-edge';

// Routes that require authentication
const protectedRoutes = ['/admin', '/instructor', '/student', '/api'];

// Routes that should redirect to dashboard if already authenticated
const authRoutes = ['/login', '/register'];

// Public API routes that don't need authentication
const publicApiRoutes = ['/api/auth/login', '/api/auth/register'];

export async function middleware(request: NextRequest) {
    const { pathname } = request.nextUrl;
    const token = request.cookies.get('access_token')?.value;

    console.log('Middleware - Path:', pathname, 'Token:', token ? 'EXISTS' : 'MISSING');

    // Check if route is protected
    const isProtectedRoute = protectedRoutes.some((route) => pathname.startsWith(route));
    const isAuthRoute = authRoutes.some((route) => pathname.startsWith(route));
    const isPublicApiRoute = publicApiRoutes.some((route) => pathname.startsWith(route));

    // Allow public API routes
    if (isPublicApiRoute) {
        return NextResponse.next();
    }

    // Verify token if accessing protected routes
    if (isProtectedRoute) {
        if (!token) {
            console.log('No token found, redirecting to login');
            // Redirect to login if no token
            const url = new URL('/login', request.url);
            url.searchParams.set('redirect', pathname);
            return NextResponse.redirect(url);
        }

        const payload = await verifyAccessToken(token);
        if (!payload) {
            // Invalid token, redirect to login
            const url = new URL('/login', request.url);
            url.searchParams.set('redirect', pathname);
            const response = NextResponse.redirect(url);
            response.cookies.delete('access_token');
            response.cookies.delete('refresh_token');
            return response;
        }

        // Check role-based access
        const { role } = payload;

        if (pathname.startsWith('/admin') && role !== 'ADMIN') {
            return new NextResponse('Forbidden', { status: 403 });
        }

        if (pathname.startsWith('/instructor') && role !== 'INSTRUCTOR' && role !== 'ADMIN') {
            return new NextResponse('Forbidden', { status: 403 });
        }

        if (pathname.startsWith('/student') && role !== 'STUDENT' && role !== 'ADMIN') {
            return new NextResponse('Forbidden', { status: 403 });
        }

        // Add user info to headers for API routes
        if (pathname.startsWith('/api')) {
            const requestHeaders = new Headers(request.headers);
            requestHeaders.set('x-user-id', payload.userId);
            requestHeaders.set('x-user-email', payload.email);
            requestHeaders.set('x-user-role', payload.role);

            return NextResponse.next({
                request: {
                    headers: requestHeaders,
                },
            });
        }
    }

    // Redirect to dashboard if already authenticated and trying to access auth routes
    if (isAuthRoute && token) {
        console.log('Auth route detected with token, verifying...');
        const payload = await verifyAccessToken(token);
        console.log('Token payload:', payload);

        if (payload) {
            // Redirect based on role
            const dashboardUrl =
                payload.role === 'ADMIN'
                    ? '/admin'
                    : payload.role === 'INSTRUCTOR'
                        ? '/instructor'
                        : '/student';
            console.log('Redirecting authenticated user to:', dashboardUrl);
            return NextResponse.redirect(new URL(dashboardUrl, request.url));
        }
    }

    return NextResponse.next();
}

export const config = {
    matcher: [
        /*
         * Match all request paths except for the ones starting with:
         * - _next/static (static files)
         * - _next/image (image optimization files)
         * - favicon.ico (favicon file)
         * - public files (public folder)
         */
        '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
    ],
};
