import { NextRequest, NextResponse } from 'next/server';
import { verifyAccessToken } from '@/lib/auth/jwt';

export async function GET(request: NextRequest) {
    const token = request.cookies.get('access_token')?.value;

    if (!token) {
        return NextResponse.json({
            authenticated: false,
            message: 'No token found'
        });
    }

    const payload = verifyAccessToken(token);

    if (!payload) {
        return NextResponse.json({
            authenticated: false,
            message: 'Invalid token'
        });
    }

    return NextResponse.json({
        authenticated: true,
        user: payload
    });
}
