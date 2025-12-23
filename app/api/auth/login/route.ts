import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db/prisma';
import { comparePassword } from '@/lib/auth/password';
import { generateAccessToken, generateRefreshToken } from '@/lib/auth/jwt';
import { loginSchema } from '@/lib/utils/validation';
import { successResponse, errorResponse } from '@/lib/utils/api-response';

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();

        // Validate input
        const validatedData = loginSchema.parse(body);

        // Find user
        const user = await prisma.user.findUnique({
            where: { email: validatedData.email },
        });

        if (!user) {
            return NextResponse.json(errorResponse('Invalid email or password'), { status: 401 });
        }

        // Verify password
        const isValidPassword = await comparePassword(validatedData.password, user.password_hash);

        if (!isValidPassword) {
            return NextResponse.json(errorResponse('Invalid email or password'), { status: 401 });
        }

        // Generate tokens
        const accessToken = generateAccessToken({
            userId: user.id,
            email: user.email,
            role: user.role,
        });

        const refreshToken = generateRefreshToken({
            userId: user.id,
            email: user.email,
            role: user.role,
        });

        // Create response with cookies
        const response = NextResponse.json(
            successResponse({
                user: {
                    id: user.id,
                    name: user.name,
                    email: user.email,
                    role: user.role,
                },
                accessToken,
            }),
            { status: 200 }
        );

        // Set HTTP-only cookies
        response.cookies.set('access_token', accessToken, {
            httpOnly: true,
            secure: false, // Set to false for development (localhost)
            sameSite: 'strict',
            path: '/',
            maxAge: 60 * 15, // 15 minutes
        });

        response.cookies.set('refresh_token', refreshToken, {
            httpOnly: true,
            secure: false, // Set to false for development (localhost)
            sameSite: 'strict',
            path: '/',
            maxAge: 60 * 60 * 24 * 7, // 7 days
        });

        console.log('Cookies set successfully for user:', user.email);

        return response;
    } catch (error: any) {
        console.error('Login error:', error);

        if (error.name === 'ZodError') {
            return NextResponse.json(errorResponse(error.errors[0].message, 'VALIDATION_ERROR'), {
                status: 400,
            });
        }

        return NextResponse.json(errorResponse('Internal server error'), { status: 500 });
    }
}
