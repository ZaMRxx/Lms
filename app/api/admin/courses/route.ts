import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db/prisma';
import { verifyAccessToken } from '@/lib/auth/jwt';
import { cookies } from 'next/headers';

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

    try {
        const courses = await prisma.course.findMany({
            include: {
                instructor: {
                    select: { name: true, email: true },
                },
                _count: {
                    select: { modules: true, enrollments: true },
                },
            },
            orderBy: { created_at: 'desc' },
        });

        return NextResponse.json(courses);
    } catch (error) {
        console.error('Error fetching courses:', error);
        return new NextResponse('Internal Server Error', { status: 500 });
    }
}

export async function PATCH(
    request: Request,
    { params }: { params: { id: string } }
) {
    if (!(await isAdmin())) {
        return new NextResponse('Unauthorized', { status: 401 });
    }

    try {
        const { id } = params;
        const { status } = await request.json();

        if (!['PUBLISHED', 'DRAFT', 'ARCHIVED'].includes(status)) {
            return new NextResponse('Invalid status', { status: 400 });
        }

        const course = await prisma.course.update({
            where: { id },
            data: { status },
        });

        return NextResponse.json(course);
    } catch (error) {
        console.error('Error updating course status:', error);
        return new NextResponse('Internal Server Error', { status: 500 });
    }
}
