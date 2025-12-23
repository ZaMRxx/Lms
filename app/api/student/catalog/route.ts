import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db/prisma';
import { verifyAccessToken } from '@/lib/auth/jwt';
import { cookies } from 'next/headers';

async function getStudent() {
    const token = cookies().get('access_token')?.value;
    if (!token) return null;
    const payload = verifyAccessToken(token);
    if (!payload || payload.role !== 'STUDENT') return null;
    return payload;
}

export async function GET(request: Request) {
    try {
        const courses = await prisma.course.findMany({
            where: { status: 'PUBLISHED' },
            include: {
                instructor: {
                    select: { name: true },
                },
                _count: {
                    select: { modules: true, enrollments: true },
                },
            },
            orderBy: { created_at: 'desc' },
        });

        return NextResponse.json(courses);
    } catch (error) {
        console.error('Error fetching catalog:', error);
        return new NextResponse('Internal Server Error', { status: 500 });
    }
}

export async function POST(request: Request) {
    const student = await getStudent();
    if (!student) return new NextResponse('Unauthorized', { status: 401 });

    try {
        const { course_id } = await request.json();

        if (!course_id) return new NextResponse('Missing course ID', { status: 400 });

        // Check if already enrolled
        const existing = await prisma.enrollment.findUnique({
            where: {
                user_id_course_id: {
                    user_id: student.userId,
                    course_id,
                },
            },
        });

        if (existing) {
            return new NextResponse('Already enrolled', { status: 400 });
        }

        const enrollment = await prisma.enrollment.create({
            data: {
                user_id: student.userId,
                course_id,
                progress_percent: 0,
            },
        });

        return NextResponse.json(enrollment);
    } catch (error) {
        console.error('Error enrolling in course:', error);
        return new NextResponse('Internal Server Error', { status: 500 });
    }
}
