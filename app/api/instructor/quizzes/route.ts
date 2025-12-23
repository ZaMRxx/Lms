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
        const { title, lesson_id, time_limit, total_score } = await request.json();

        // Verify lesson ownership
        const lesson = await prisma.lesson.findUnique({
            where: { id: lesson_id },
            include: { module: { include: { course: true } } }
        });

        if (!lesson || lesson.module.course.instructor_id !== instructor.userId) {
            return new NextResponse('Unauthorized', { status: 401 });
        }

        const quiz = await prisma.quiz.create({
            data: {
                title,
                lesson_id,
                time_limit: time_limit || 30,
                total_score: total_score || 100,
            }
        });

        return NextResponse.json(quiz);
    } catch (error) {
        console.error('Error creating quiz:', error);
        return new NextResponse('Internal Server Error', { status: 500 });
    }
}

export async function PATCH(request: Request) {
    const instructor = await getInstructor();
    if (!instructor) return new NextResponse('Unauthorized', { status: 401 });

    try {
        const { id, title, time_limit, total_score } = await request.json();

        const quiz = await prisma.quiz.findUnique({
            where: { id },
            include: { lesson: { include: { module: { include: { course: true } } } } }
        });

        if (!quiz || quiz.lesson.module.course.instructor_id !== instructor.userId) {
            return new NextResponse('Unauthorized', { status: 401 });
        }

        const updatedQuiz = await prisma.quiz.update({
            where: { id },
            data: {
                ...(title && { title }),
                ...(time_limit !== undefined && { time_limit }),
                ...(total_score !== undefined && { total_score }),
            }
        });

        return NextResponse.json(updatedQuiz);
    } catch (error) {
        console.error('Error updating quiz:', error);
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
        const quiz = await prisma.quiz.findUnique({
            where: { id },
            include: { lesson: { include: { module: { include: { course: true } } } } }
        });

        if (!quiz || quiz.lesson.module.course.instructor_id !== instructor.userId) {
            return new NextResponse('Unauthorized', { status: 401 });
        }

        await prisma.quiz.delete({ where: { id } });
        return new NextResponse(null, { status: 204 });
    } catch (error) {
        console.error('Error deleting quiz:', error);
        return new NextResponse('Internal Server Error', { status: 500 });
    }
}
