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
        const { title, course_id, order } = await request.json();

        // Verify ownership
        const course = await prisma.course.findUnique({
            where: { id: course_id },
        });

        if (!course || course.instructor_id !== instructor.userId) {
            return new NextResponse('Unauthorized', { status: 401 });
        }

        const moduleData = await prisma.module.create({
            data: {
                title,
                course_id,
                order: order || 0,
            },
        });

        return NextResponse.json(moduleData);
    } catch (error) {
        console.error('Error creating module:', error);
        return new NextResponse('Internal Server Error', { status: 500 });
    }
}

export async function PATCH(request: Request) {
    const instructor = await getInstructor();
    if (!instructor) return new NextResponse('Unauthorized', { status: 401 });

    try {
        const { id, title, order } = await request.json();

        const moduleData = await prisma.module.findUnique({
            where: { id: id },
            include: { course: true },
        });

        if (!moduleData || moduleData.course.instructor_id !== instructor.userId) {
            return new NextResponse('Unauthorized', { status: 401 });
        }

        const updatedModule = await prisma.module.update({
            where: { id },
            data: {
                ...(title && { title }),
                ...(order !== undefined && { order }),
            },
        });

        return NextResponse.json(updatedModule);
    } catch (error) {
        console.error('Error updating module:', error);
        return new NextResponse('Internal Server Error', { status: 500 });
    }
}

export async function DELETE(request: Request) {
    const instructor = await getInstructor();
    if (!instructor) return new NextResponse('Unauthorized', { status: 401 });

    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) return new NextResponse('Missing ID', { status: 400 });

    try {
        const moduleData = await prisma.module.findUnique({
            where: { id },
            include: { course: true },
        });

        if (!moduleData || moduleData.course.instructor_id !== instructor.userId) {
            return new NextResponse('Unauthorized', { status: 401 });
        }

        await prisma.module.delete({ where: { id } });
        return new NextResponse(null, { status: 204 });
    } catch (error) {
        console.error('Error deleting module:', error);
        return new NextResponse('Internal Server Error', { status: 500 });
    }
}
