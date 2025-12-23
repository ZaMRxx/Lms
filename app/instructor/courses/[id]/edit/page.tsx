import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { verifyAccessToken } from '@/lib/auth/jwt';
import { prisma } from '@/lib/db/prisma';
import { DashboardLayout } from '@/components/layouts/DashboardLayout';
import { CourseEditorClient } from '@/components/instructor/CourseEditorClient';

export default async function CourseEditorPage({ params }: { params: { id: string } }) {
    const token = cookies().get('access_token')?.value;

    if (!token) {
        redirect('/login');
    }

    const payload = verifyAccessToken(token);
    if (!payload || (payload.role !== 'INSTRUCTOR' && payload.role !== 'ADMIN')) {
        redirect('/login');
    }

    const { id } = params;

    const course = await prisma.course.findUnique({
        where: { id },
        include: {
            modules: {
                include: {
                    lessons: {
                        orderBy: { order: 'asc' },
                        include: {
                            quizzes: {
                                include: {
                                    questions: {
                                        orderBy: { order: 'asc' }
                                    }
                                }
                            }
                        }
                    },
                },
                orderBy: { order: 'asc' },
            },
        },
    });

    if (!course || (course.instructor_id !== payload.userId && payload.role !== 'ADMIN')) {
        redirect('/instructor');
    }

    const user = await prisma.user.findUnique({
        where: { id: payload.userId },
        select: { id: true, name: true, email: true, role: true },
    });

    return (
        <DashboardLayout user={user as any}>
            <div className="h-full flex flex-col">
                <CourseEditorClient initialCourse={JSON.parse(JSON.stringify(course))} />
            </div>
        </DashboardLayout>
    );
}
