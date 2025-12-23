import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { verifyAccessToken } from '@/lib/auth/jwt';
import { prisma } from '@/lib/db/prisma';
import { DashboardLayout } from '@/components/layouts/DashboardLayout';
import { LessonPlayerClient } from '@/components/student/LessonPlayerClient';

export default async function LessonPlayerPage({ params }: { params: { id: string, lessonId: string } }) {
    const token = cookies().get('access_token')?.value;

    if (!token) {
        redirect('/login');
    }

    const payload = verifyAccessToken(token);
    if (!payload || payload.role !== 'STUDENT') {
        redirect('/login');
    }

    const { id: courseId, lessonId } = params;

    // Fetch lesson and verify enrollment
    const [lesson, enrollment] = await Promise.all([
        prisma.lesson.findUnique({
            where: { id: lessonId },
            include: {
                module: {
                    include: {
                        course: true,
                        lessons: { orderBy: { order: 'asc' } }
                    }
                },
                progress: {
                    where: { user_id: payload.userId }
                }
            }
        }),
        prisma.enrollment.findUnique({
            where: {
                user_id_course_id: {
                    user_id: payload.userId,
                    course_id: courseId,
                }
            }
        })
    ]);

    if (!lesson || !enrollment || lesson.module.course_id !== courseId) {
        redirect(`/student/courses/${courseId}`);
    }

    const user = await prisma.user.findUnique({
        where: { id: payload.userId },
        select: { id: true, name: true, email: true, role: true },
    });

    // Find next and previous lessons
    const moduleLessons = lesson.module.lessons;
    const currentIndex = moduleLessons.findIndex(l => l.id === lessonId);
    const prevLesson = moduleLessons[currentIndex - 1];
    const nextLesson = moduleLessons[currentIndex + 1];

    return (
        <DashboardLayout user={user as any}>
            <div className="h-full flex flex-col">
                <LessonPlayerClient
                    courseId={courseId}
                    lesson={JSON.parse(JSON.stringify(lesson))}
                    isCompleted={lesson.progress.length > 0}
                    prevLessonId={prevLesson?.id}
                    nextLessonId={nextLesson?.id}
                />
            </div>
        </DashboardLayout>
    );
}
