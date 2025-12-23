import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db/prisma';
import { verifyAccessToken } from '@/lib/auth/jwt';
import { cookies } from 'next/headers';

async function getUser() {
    const token = cookies().get('access_token')?.value;
    if (!token) return null;
    return verifyAccessToken(token);
}

export async function POST(request: Request) {
    const user = await getUser();
    if (!user) return new NextResponse('Unauthorized', { status: 401 });

    try {
        const { quiz_id, answers } = await request.json(); // answers: { [questionId]: answerIndex }

        const quiz = await prisma.quiz.findUnique({
            where: { id: quiz_id },
            include: { questions: true }
        });

        if (!quiz) return new NextResponse('Quiz not found', { status: 404 });

        // Calculate Score
        let totalPoints = 0;
        let earnedPoints = 0;

        quiz.questions.forEach(q => {
            totalPoints += q.points;
            const userAnswer = answers[q.id];
            if (userAnswer === q.correct_answer) {
                earnedPoints += q.points;
            }
        });

        // Store Submission
        const submission = await prisma.submission.create({
            data: {
                user_id: user.userId,
                quiz_id: quiz_id,
                answer_data: answers,
                score: earnedPoints,
                submitted_at: new Date(),
                graded_at: new Date(), // Auto-graded
            }
        });

        return NextResponse.json({
            submission,
            result: {
                earnedPoints,
                totalPoints,
                percentage: totalPoints > 0 ? (earnedPoints / totalPoints) * 100 : 0
            }
        });

    } catch (error) {
        console.error('Error submitting quiz:', error);
        return new NextResponse('Internal Server Error', { status: 500 });
    }
}
