import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { verifyAccessToken } from '@/lib/auth/jwt';
import { prisma } from '@/lib/db/prisma';
import { DashboardLayout } from '@/components/layouts/DashboardLayout';
import { Card } from '@/components/ui/Card';

export default async function StudentMyLearningPage() {
    const token = cookies().get('access_token')?.value;

    if (!token) {
        redirect('/login');
    }

    const payload = verifyAccessToken(token);
    if (!payload || payload.role !== 'STUDENT') {
        redirect('/login');
    }

    const enrollments = await prisma.enrollment.findMany({
        where: { user_id: payload.userId },
        include: {
            course: {
                select: { id: true, title: true, description: true, thumbnail: true, instructor: { select: { name: true } } }
            }
        },
        orderBy: { enrolled_at: 'desc' }
    });

    const user = await prisma.user.findUnique({
        where: { id: payload.userId },
        select: { id: true, name: true, email: true, role: true },
    });

    return (
        <DashboardLayout user={user as any}>
            <div className="p-4 lg:p-8 space-y-8">
                <div>
                    <h1 className="text-3xl font-black tracking-tight mb-2">My Learning</h1>
                    <p className="text-text-secondary">Continue where you left off in your educational journey.</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {enrollments.length === 0 ? (
                        <Card className="col-span-full p-16 text-center border-2 border-dashed border-border-dark flex flex-col items-center gap-6">
                            <span className="material-symbols-outlined text-7xl opacity-10">school</span>
                            <div className="space-y-2">
                                <h2 className="text-2xl font-bold">No Enrollments Found</h2>
                                <p className="text-text-secondary">You haven&apos;t joined any courses yet. Explore our catalog to find something new!</p>
                            </div>
                            <a
                                href="/student/catalog"
                                className="bg-primary hover:bg-primary-hover text-white px-8 py-3 rounded-xl font-bold transition-all shadow-xl shadow-primary/20"
                            >
                                Browse Catalog
                            </a>
                        </Card>
                    ) : (
                        enrollments.map((enr) => (
                            <Card key={enr.id} className="group overflow-hidden flex flex-col h-full shadow-lg" hover>
                                <div className="aspect-video w-full bg-surface-darker overflow-hidden border-b border-border-dark">
                                    {enr.course.thumbnail ? (
                                        <img src={enr.course.thumbnail} alt={enr.course.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                                    ) : (
                                        <div className="w-full h-full flex items-center justify-center bg-primary/5">
                                            <span className="material-symbols-outlined text-4xl text-primary/20">video_library</span>
                                        </div>
                                    )}
                                </div>
                                <div className="p-6 flex flex-col flex-1 gap-4">
                                    <div className="flex-1">
                                        <h3 className="text-xl font-bold group-hover:text-primary transition-colors line-clamp-1 mb-1">{enr.course.title}</h3>
                                        <div className="flex items-center gap-2 text-xs text-text-secondary mb-3">
                                            <span className="material-symbols-outlined text-[14px]">person</span>
                                            {enr.course.instructor.name}
                                        </div>
                                        <p className="text-sm text-text-secondary line-clamp-2">{enr.course.description}</p>
                                    </div>

                                    <div className="space-y-2">
                                        <div className="flex justify-between items-end text-xs font-bold">
                                            <span className="text-text-secondary">Progress</span>
                                            <span className="text-primary">{enr.progress_percent}%</span>
                                        </div>
                                        <div className="h-2 w-full bg-surface-darker rounded-full overflow-hidden">
                                            <div
                                                className="h-full bg-primary transition-all duration-1000"
                                                style={{ width: `${enr.progress_percent}%` }}
                                            ></div>
                                        </div>
                                    </div>

                                    <a
                                        href={`/student/courses/${enr.course.id}`}
                                        className="w-full py-3 rounded-xl bg-surface-dark group-hover:bg-primary group-hover:text-white transition-all text-sm font-bold border border-border-dark group-hover:border-primary text-center"
                                    >
                                        Resume Learning
                                    </a>
                                </div>
                            </Card>
                        ))
                    )}
                </div>
            </div>
        </DashboardLayout>
    );
}
