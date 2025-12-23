import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { verifyAccessToken } from '@/lib/auth/jwt';
import { prisma } from '@/lib/db/prisma';
import { DashboardLayout } from '@/components/layouts/DashboardLayout';
import { StudentQuizPlayer } from '@/components/student/StudentQuizPlayer';

export default async function QuizPage({ params }: { params: { id: string, quizId: string } }) {
    const token = cookies().get('access_token')?.value;

    if (!token) {
        redirect('/login');
    }

    const payload = verifyAccessToken(token);
    if (!payload || payload.role !== 'STUDENT') {
        redirect('/login');
    }

    const quiz = await prisma.quiz.findUnique({
        where: { id: params.quizId },
        include: {
            questions: {
                orderBy: { order: 'asc' },
            }
        }
    });

    if (!quiz) {
        redirect(`/student/courses/${params.id}`);
    }

    const user = await prisma.user.findUnique({
        where: { id: payload.userId },
        select: { id: true, name: true, email: true, role: true },
    });

    const formattedQuiz = {
        ...quiz,
        questions: quiz.questions.map(q => ({
            ...q,
            options: (q.options as string[]) || [], // Convert Json to array
        }))
    };

    return (
        <DashboardLayout user={user as any}>
            <div className="p-4 lg:p-8">
                <StudentQuizPlayer quiz={formattedQuiz as any} courseId={params.id} />
            </div>
        </DashboardLayout>
    );
}
