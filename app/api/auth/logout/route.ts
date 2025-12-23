import { NextRequest, NextResponse } from 'next/server';
import { successResponse } from '@/lib/utils/api-response';

export async function POST(request: NextRequest) {
    // Create redirect response
    const response = NextResponse.redirect(new URL('/login', request.url));

    // Clear cookies
    response.cookies.delete('access_token');
    response.cookies.delete('refresh_token');

    return response;
}
