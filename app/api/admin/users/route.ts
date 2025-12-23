import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db/prisma';
import { hashPassword } from '@/lib/auth/password';
import { verifyAccessToken } from '@/lib/auth/jwt';
import { cookies } from 'next/headers';

// Helper to verify admin role
async function isAdmin() {
    const token = cookies().get('access_token')?.value;
    if (!token) return false;
    const payload = verifyAccessToken(token);
    return payload && payload.role === 'ADMIN';
}

export async function GET(request: Request) {
    if (!(await isAdmin())) {
        return new NextResponse('Unauthorized', { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const role = searchParams.get('role');
    const email = searchParams.get('email');

    try {
        const users = await prisma.user.findMany({
            where: {
                ...(role && { role: role as any }),
                ...(email && { email: { contains: email } }),
            },
            select: {
                id: true,
                name: true,
                email: true,
                role: true,
                created_at: true,
            },
            orderBy: { created_at: 'desc' },
        });

        return NextResponse.json(users);
    } catch (error) {
        console.error('Error fetching users:', error);
        return new NextResponse('Internal Server Error', { status: 500 });
    }
}

export async function POST(request: Request) {
    if (!(await isAdmin())) {
        return new NextResponse('Unauthorized', { status: 401 });
    }

    try {
        const body = await request.json();
        const { name, email, password, role } = body;

        if (!name || !email || !password || !role) {
            return new NextResponse('Missing required fields', { status: 400 });
        }

        // Check if user already exists
        const existingUser = await prisma.user.findUnique({
            where: { email },
        });

        if (existingUser) {
            return new NextResponse('User already exists', { status: 400 });
        }

        const password_hash = await hashPassword(password);

        const user = await prisma.user.create({
            data: {
                name,
                email,
                password_hash,
                role,
            },
            select: {
                id: true,
                name: true,
                email: true,
                role: true,
            },
        });

        return NextResponse.json(user);
    } catch (error) {
        console.error('Error creating user:', error);
        return new NextResponse('Internal Server Error', { status: 500 });
    }
}
