import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { verifyAccessToken } from '@/lib/auth/jwt';
import { prisma } from '@/lib/db/prisma';
import { DashboardLayout } from '@/components/layouts/DashboardLayout';
import { Card } from '@/components/ui/Card';

export default async function StudentDashboard() {
    const token = cookies().get('access_token')?.value;

    if (!token) {
        redirect('/login');
    }

    const payload = verifyAccessToken(token);
    if (!payload || payload.role !== 'STUDENT') {
        redirect('/login');
    }

    const [enrollments, totalLessonsCompleted] = await Promise.all([
        prisma.enrollment.findMany({
            where: { user_id: payload.userId },
            include: {
                course: {
                    select: { id: true, title: true, thumbnail: true }
                }
            },
            orderBy: { enrolled_at: 'desc' }, // Fixed: uses enrolled_at instead of last_accessed
            take: 4
        }),
        prisma.progress.count({
            where: { user_id: payload.userId }
        })
    ]);

    const user = await prisma.user.findUnique({
        where: { id: payload.userId },
        select: { id: true, name: true, email: true, role: true },
    });

    const stats = [
        { label: 'Active Courses', value: enrollments.length, icon: 'book', color: 'text-blue-500', bg: 'bg-blue-500/10' },
        { label: 'Completed', value: enrollments.filter(e => e.progress_percent === 100).length, icon: 'emoji_events', color: 'text-emerald-500', bg: 'bg-emerald-500/10' },
        { label: 'Lessons Done', value: totalLessonsCompleted, icon: 'check_circle', color: 'text-purple-500', bg: 'bg-purple-500/10' },
        { label: 'Certificates', value: '0', icon: 'verified', color: 'text-amber-500', bg: 'bg-amber-500/10' },
    ];

    return (
        <DashboardLayout user={user as any}>
            <div className="p-4 lg:p-8 space-y-8">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                        <h1 className="text-4xl font-black tracking-tight mb-2">Welcome Back!</h1>
                        <p className="text-text-secondary text-lg">Ready to continue your learning journey?</p>
                    </div>
                    <a
                        href="/student/catalog"
                        className="bg-primary hover:bg-primary-hover text-white px-8 py-3 rounded-xl font-bold transition-all shadow-xl shadow-primary/20 flex items-center gap-2 w-fit"
                    >
                        <span className="material-symbols-outlined">search</span>
                        Browse Catalog
                    </a>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {stats.map((stat) => (
                        <Card key={stat.label} className="p-6">
                            <div className="flex items-center justify-between mb-4">
                                <div className={`${stat.bg} ${stat.color} p-3 rounded-xl`}>
                                    <span className="material-symbols-outlined text-[24px]">{stat.icon}</span>
                                </div>
                                <span className="text-xs font-black uppercase tracking-widest text-text-secondary">Progress</span>
                            </div>
                            <div className="text-3xl font-black mb-1">{stat.value}</div>
                            <div className="text-sm font-bold text-text-secondary">{stat.label}</div>
                        </Card>
                    ))}
                </div>

                <div className="space-y-6">
                    <h2 className="text-2xl font-bold">Continue Learning</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {enrollments.length === 0 ? (
                            <Card className="col-span-full p-12 text-center border-2 border-dashed border-border-dark flex flex-col items-center gap-4">
                                <span className="material-symbols-outlined text-6xl opacity-10">school</span>
                                <p className="text-text-secondary text-lg">You are not enrolled in any courses yet.</p>
                                <a
                                    href="/student/catalog"
                                    className="bg-primary hover:bg-primary-hover text-white px-8 py-3 rounded-xl font-bold transition-all shadow-xl shadow-primary/20"
                                >
                                    Explore Catalog
                                </a>
                            </Card>
                        ) : (
                            enrollments.map((enr) => (
                                <Card key={enr.course.id} className="p-6 flex flex-col gap-4 group" hover>
                                    <div className="flex items-start gap-4">
                                        <div className="w-20 h-20 rounded-xl bg-surface-darker overflow-hidden shrink-0 border border-border-dark">
                                            {enr.course.thumbnail ? (
                                                <img src={enr.course.thumbnail} alt={enr.course.title} className="w-full h-full object-cover" />
                                            ) : (
                                                <div className="w-full h-full flex items-center justify-center bg-primary/10">
                                                    <span className="material-symbols-outlined text-primary/40">video_library</span>
                                                </div>
                                            )}
                                        </div>
                                        <div className="flex-1">
                                            <h3 className="text-xl font-bold group-hover:text-primary transition-colors line-clamp-1">{enr.course.title}</h3>
                                            <div className="mt-2 space-y-1">
                                                <div className="flex justify-between text-xs font-bold mb-1">
                                                    <span className="text-text-secondary">Your Progress</span>
                                                    <span className="text-primary">{enr.progress_percent}%</span>
                                                </div>
                                                <div className="h-1.5 w-full bg-surface-darker rounded-full overflow-hidden">
                                                    <div
                                                        className="h-full bg-primary transition-all duration-1000"
                                                        style={{ width: `${enr.progress_percent}%` }}
                                                    ></div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                    <a
                                        href={`/student/courses/${enr.course.id}`}
                                        className="w-full py-3 rounded-lg bg-surface-dark hover:bg-border-dark transition-all text-sm font-bold border border-border-dark text-center"
                                    >
                                        Resume Course
                                    </a>
                                </Card>
                            ))
                        )}
                    </div>
                </div>
            </div>
        </DashboardLayout>
    );
}
