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

export async function POST(request: Request) {
    const instructor = await getInstructor();
    if (!instructor) return new NextResponse('Unauthorized', { status: 401 });

    try {
        const { title, module_id, content_type, content_value, order } = await request.json();

        // Verify ownership
        const moduleData = await prisma.module.findUnique({
            where: { id: module_id },
            include: { course: true },
        });

        if (!moduleData || moduleData.course.instructor_id !== instructor.userId) {
            return new NextResponse('Unauthorized', { status: 401 });
        }

        const lesson = await prisma.lesson.create({
            data: {
                title,
                module_id,
                content_type,
                content_value: content_value || '',
                order: order || 0,
            },
        });

        return NextResponse.json(lesson);
    } catch (error) {
        console.error('Error creating lesson:', error);
        return new NextResponse('Internal Server Error', { status: 500 });
    }
}

export async function PATCH(request: Request) {
    const instructor = await getInstructor();
    if (!instructor) return new NextResponse('Unauthorized', { status: 401 });

    try {
        const payload = await request.json();
        const { id, title, content_type, content_value, order } = payload;
        // console.log('PATCH Lesson Payload:', payload);

        const lesson = await prisma.lesson.findUnique({
            where: { id },
            include: { module: { include: { course: true } } },
        });

        if (!lesson || lesson.module.course.instructor_id !== instructor.userId) {
            return new NextResponse('Unauthorized', { status: 401 });
        }

        const updatedLesson = await prisma.lesson.update({
            where: { id },
            data: {
                // Update all fields provided, allowing empty strings
                ...(title !== undefined && { title }),
                ...(content_type !== undefined && { content_type }),
                ...(content_value !== undefined && { content_value }),
                ...(order !== undefined && { order }),
            },
        });

        return NextResponse.json(updatedLesson);
    } catch (error: any) {
        console.error('Error updating lesson:', error);
        return new NextResponse(error.message || 'Internal Server Error', { status: 500 });
    }
}

export async function DELETE(request: Request) {
    const instructor = await getInstructor();
    if (!instructor) return new NextResponse('Unauthorized', { status: 401 });

    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) return new NextResponse('Missing ID', { status: 400 });

    try {
        const lesson = await prisma.lesson.findUnique({
            where: { id },
            include: { module: { include: { course: true } } },
        });

        if (!lesson || lesson.module.course.instructor_id !== instructor.userId) {
            return new NextResponse('Unauthorized', { status: 401 });
        }

        await prisma.lesson.delete({ where: { id } });
        return new NextResponse(null, { status: 204 });
    } catch (error) {
        console.error('Error deleting lesson:', error);
        return new NextResponse('Internal Server Error', { status: 500 });
    }
}
