import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { verifyAccessToken } from '@/lib/auth/jwt';
import { prisma } from '@/lib/db/prisma';
import { DashboardLayout } from '@/components/layouts/DashboardLayout';
import { Card } from '@/components/ui/Card';

export default async function StudentCourseDashboard({ params }: { params: { id: string } }) {
    const token = cookies().get('access_token')?.value;

    if (!token) {
        redirect('/login');
    }

    const payload = verifyAccessToken(token);
    if (!payload || payload.role !== 'STUDENT') {
        redirect('/login');
    }

    const { id: courseId } = params;

    // Verify enrollment
    const enrollment = await prisma.enrollment.findUnique({
        where: {
            user_id_course_id: {
                user_id: payload.userId,
                course_id: courseId,
            },
        },
        include: {
            course: {
                include: {
                    instructor: { select: { name: true } },
                    modules: {
                        include: {
                            lessons: {
                                orderBy: { order: 'asc' },
                                include: {
                                    progress: {
                                        where: { user_id: payload.userId }
                                    },
                                    quizzes: true
                                }
                            }
                        },
                        orderBy: { order: 'asc' },
                    }
                }
            }
        }
    });

    if (!enrollment) {
        redirect('/student/catalog');
    }

    const user = await prisma.user.findUnique({
        where: { id: payload.userId },
        select: { id: true, name: true, email: true, role: true },
    });

    return (
        <DashboardLayout user={user as any}>
            <div className="p-4 lg:p-8">
                <div className="max-w-5xl mx-auto flex flex-col gap-8">
                    {/* Course Header */}
                    <div className="relative overflow-hidden rounded-2xl bg-surface-dark border border-border-dark p-8 shadow-2xl">
                        <div className="relative z-10">
                            <h1 className="text-4xl font-black tracking-tight mb-4">{enrollment.course.title}</h1>
                            <div className="flex items-center gap-6 text-sm text-text-secondary">
                                <span className="flex items-center gap-2">
                                    <span className="material-symbols-outlined text-primary text-[20px]">person</span>
                                    {enrollment.course.instructor.name}
                                </span>
                                <span className="flex items-center gap-2">
                                    <span className="material-symbols-outlined text-primary text-[20px]">inventory_2</span>
                                    {enrollment.course.modules.length} Modules
                                </span>
                                <span className="flex items-center gap-2">
                                    <span className="material-symbols-outlined text-primary text-[20px]">grading</span>
                                    {enrollment.progress_percent}% Complete
                                </span>
                            </div>
                        </div>
                        <div className="absolute top-0 right-0 w-1/3 h-full bg-gradient-to-l from-primary/5 to-transparent pointer-events-none"></div>
                    </div>

                    {/* Curriculum */}
                    <div className="space-y-6">
                        <h2 className="text-2xl font-bold">Course Content</h2>
                        <div className="flex flex-col gap-6">
                            {enrollment.course.modules.map((module) => (
                                <div key={module.id} className="space-y-3">
                                    <h3 className="font-bold flex items-center gap-2 px-2">
                                        <span className="text-primary text-[10px] font-black uppercase tracking-widest opacity-50">Module</span>
                                        {module.title}
                                    </h3>
                                    <div className="flex flex-col gap-2">
                                        {module.lessons.map((lesson) => (
                                            <div key={lesson.id} className="space-y-2">
                                                <a
                                                    href={`/student/courses/${courseId}/lessons/${lesson.id}`}
                                                    className="flex items-center justify-between p-4 rounded-xl bg-surface-dark border border-border-dark hover:border-primary/50 transition-all group"
                                                >
                                                    <div className="flex items-center gap-4">
                                                        <div className={`w-8 h-8 rounded-full flex items-center justify-center ${lesson.progress.length > 0 ? 'bg-green-500/10 text-green-500' : 'bg-surface-darker text-text-secondary'
                                                            }`}>
                                                            <span className="material-symbols-outlined text-[18px]">
                                                                {lesson.progress.length > 0 ? 'check' : lesson.content_type === 'VIDEO' ? 'play_arrow' : 'description'}
                                                            </span>
                                                        </div>
                                                        <span className="font-medium group-hover:text-primary transition-colors">{lesson.title}</span>
                                                    </div>
                                                    <span className="material-symbols-outlined text-text-secondary text-[20px] opacity-0 group-hover:opacity-100 -translate-x-2 group-hover:translate-x-0 transition-all">
                                                        chevron_right
                                                    </span>
                                                </a>

                                                {/* Quizzes */}
                                                {(lesson as any).quizzes?.map((quiz: any) => (
                                                    <a
                                                        key={quiz.id}
                                                        href={`/student/courses/${courseId}/quizzes/${quiz.id}`}
                                                        className="ml-8 flex items-center gap-3 p-3 rounded-xl bg-amber-500/5 hover:bg-amber-500/10 border border-amber-500/10 hover:border-amber-500/30 transition-all group/quiz"
                                                    >
                                                        <span className="material-symbols-outlined text-amber-500 text-[18px]">assignment</span>
                                                        <span className="text-sm font-bold text-amber-500/80 group-hover/quiz:text-amber-500 transition-colors">{quiz.title}</span>
                                                        <span className="ml-auto text-[10px] font-black uppercase bg-amber-500/10 px-1.5 py-0.5 rounded text-amber-500">Quiz</span>
                                                    </a>
                                                ))}
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </DashboardLayout>
    );
}
