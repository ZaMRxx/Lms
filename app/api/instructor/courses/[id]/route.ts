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

export async function PATCH(
    request: Request,
    { params }: { params: { id: string } }
) {
    const instructor = await getInstructor();
    if (!instructor) return new NextResponse('Unauthorized', { status: 401 });

    try {
        const { id } = params;
        const data = await request.json();

        // Verify ownership
        const course = await prisma.course.findUnique({
            where: { id },
        });

        if (!course || (course.instructor_id !== instructor.userId && instructor.role !== 'ADMIN')) {
            return new NextResponse('Unauthorized', { status: 401 });
        }

        const updatedCourse = await prisma.course.update({
            where: { id },
            data: {
                ...(data.title && { title: data.title }),
                ...(data.description && { description: data.description }),
                ...(data.category && { category: data.category }),
                ...(data.thumbnail && { thumbnail: data.thumbnail }),
                ...(data.status && { status: data.status }),
            },
        });

        return NextResponse.json(updatedCourse);
    } catch (error) {
        console.error('Error updating course:', error);
        return new NextResponse('Internal Server Error', { status: 500 });
    }
}

export async function DELETE(
    request: Request,
    { params }: { params: { id: string } }
) {
    const instructor = await getInstructor();
    if (!instructor) return new NextResponse('Unauthorized', { status: 401 });

    try {
        const { id } = params;

        // Verify ownership
        const course = await prisma.course.findUnique({
            where: { id },
        });

        if (!course || (course.instructor_id !== instructor.userId && instructor.role !== 'ADMIN')) {
            return new NextResponse('Unauthorized', { status: 401 });
        }

        await prisma.course.delete({
            where: { id },
        });

        return new NextResponse(null, { status: 204 });
    } catch (error) {
        console.error('Error deleting course:', error);
        return new NextResponse('Internal Server Error', { status: 500 });
    }
}
