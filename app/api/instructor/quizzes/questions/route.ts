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
        const { quiz_id, question_text, type, options, correct_answer, points, order } = await request.json();

        // Verify quiz ownership
        const quiz = await prisma.quiz.findUnique({
            where: { id: quiz_id },
            include: { lesson: { include: { module: { include: { course: true } } } } }
        });

        if (!quiz || quiz.lesson.module.course.instructor_id !== instructor.userId) {
            return new NextResponse('Unauthorized', { status: 401 });
        }

        const question = await prisma.question.create({
            data: {
                quiz_id,
                type: type || 'MCQ',
                question_text,
                options: options || [], // Json array
                correct_answer: correct_answer || '0',
                points: points || 10,
                order: order || 0,
            }
        });

        return NextResponse.json(question);
    } catch (error) {
        console.error('Error creating question:', error);
        return new NextResponse('Internal Server Error', { status: 500 });
    }
}

// ... existing imports

export async function PATCH(request: Request) {
    const instructor = await getInstructor();
    if (!instructor) return new NextResponse('Unauthorized', { status: 401 });

    try {
        const { id, question_text, options, correct_answer, points } = await request.json();

        // Verify question ownership
        const question = await prisma.question.findUnique({
            where: { id },
            include: { quiz: { include: { lesson: { include: { module: { include: { course: true } } } } } } }
        });

        if (!question || question.quiz.lesson.module.course.instructor_id !== instructor.userId) {
            return new NextResponse('Unauthorized', { status: 401 });
        }

        const updatedQuestion = await prisma.question.update({
            where: { id },
            data: {
                ...(question_text && { question_text }),
                ...(options && { options }),
                ...(correct_answer && { correct_answer }),
                ...(points !== undefined && { points }),
            }
        });

        return NextResponse.json(updatedQuestion);
    } catch (error) {
        console.error('Error updating question:', error);
        return new NextResponse('Internal Server Error', { status: 500 });
    }
}

export async function DELETE(request: Request) {
    // ... rest of DELETE

    const instructor = await getInstructor();
    if (!instructor) return new NextResponse('Unauthorized', { status: 401 });

    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) return new NextResponse('Missing ID', { status: 400 });

    try {
        const question = await prisma.question.findUnique({
            where: { id },
            include: { quiz: { include: { lesson: { include: { module: { include: { course: true } } } } } } }
        });

        if (!question || question.quiz.lesson.module.course.instructor_id !== instructor.userId) {
            return new NextResponse('Unauthorized', { status: 401 });
        }

        await prisma.question.delete({ where: { id } });
        return new NextResponse(null, { status: 204 });
    } catch (error) {
        console.error('Error deleting question:', error);
        return new NextResponse('Internal Server Error', { status: 500 });
    }
}
