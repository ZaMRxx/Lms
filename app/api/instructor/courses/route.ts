import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db/prisma';
import { verifyAccessToken } from '@/lib/auth/jwt';
import { cookies } from 'next/headers';

async function getInstructor() {
    const token = cookies().get('access_token')?.value;
    if (!token) return null;
    const payload = verifyAccessToken(token);
    if (!payload || (payload.role !== 'INSTRUCTOR' && payload.role !== 'ADMIN')) return null;
    return payload;
}

export async function GET(request: Request) {
    const instructor = await getInstructor();
    if (!instructor) return new NextResponse('Unauthorized', { status: 401 });

    try {
        const courses = await prisma.course.findMany({
            where: { instructor_id: instructor.userId },
            include: {
                _count: {
                    select: { modules: true, enrollments: true },
                },
            },
            orderBy: { created_at: 'desc' },
        });

        return NextResponse.json(courses);
    } catch (error) {
        console.error('Error fetching instructor courses:', error);
        return new NextResponse('Internal Server Error', { status: 500 });
    }
}

export async function POST(request: Request) {
    const instructor = await getInstructor();
    if (!instructor) return new NextResponse('Unauthorized', { status: 401 });

    try {
        const { title, description, category, thumbnail } = await request.json();

        if (!title || !description) {
            return new NextResponse('Missing title or description', { status: 400 });
        }

        const course = await prisma.course.create({
            data: {
                title,
                description,
                category,
                thumbnail,
                instructor_id: instructor.userId,
                status: 'DRAFT',
            },
        });

        return NextResponse.json(course);
    } catch (error) {
        console.error('Error creating course:', error);
        return new NextResponse('Internal Server Error', { status: 500 });
    }
}
