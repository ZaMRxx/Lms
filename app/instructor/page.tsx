import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { verifyAccessToken } from '@/lib/auth/jwt';
import { prisma } from '@/lib/db/prisma';
import { DashboardLayout } from '@/components/layouts/DashboardLayout';
import { Card } from '@/components/ui/Card';

export default async function InstructorDashboard() {
    const token = cookies().get('access_token')?.value;

    if (!token) {
        redirect('/login');
    }

    const payload = verifyAccessToken(token);
    if (!payload || (payload.role !== 'INSTRUCTOR' && payload.role !== 'ADMIN')) {
        redirect('/login');
    }

    const [courses, studentCount] = await Promise.all([
        prisma.course.findMany({
            where: { instructor_id: payload.userId },
            include: {
                _count: { select: { enrollments: true, modules: true } }
            },
            orderBy: { created_at: 'desc' }
        }),
        prisma.enrollment.count({
            where: { course: { instructor_id: payload.userId } }
        })
    ]);

    const user = await prisma.user.findUnique({
        where: { id: payload.userId },
        select: { id: true, name: true, email: true, role: true },
    });

    const stats = [
        { label: 'My Courses', value: courses.length, icon: 'book', color: 'text-blue-500', bg: 'bg-blue-500/10' },
        { label: 'Total Students', value: studentCount, icon: 'group', color: 'text-emerald-500', bg: 'bg-emerald-500/10' },
        { label: 'Avg. Progress', value: '0%', icon: 'trending_up', color: 'text-purple-500', bg: 'bg-purple-500/10' },
        { label: 'Earnings', value: '$0', icon: 'payments', color: 'text-amber-500', bg: 'bg-amber-500/10' },
    ];

    return (
        <DashboardLayout user={user as any}>
            <div className="p-4 lg:p-8 space-y-8">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                        <h1 className="text-4xl font-black tracking-tight mb-2">Instructor Studio</h1>
                        <p className="text-text-secondary">Create and manage your educational content.</p>
                    </div>
                    <a
                        href="/instructor/courses/new"
                        className="bg-primary hover:bg-primary-hover text-white px-8 py-3 rounded-xl font-bold transition-all shadow-xl shadow-primary/20 flex items-center gap-2 w-fit"
                    >
                        <span className="material-symbols-outlined">add_circle</span>
                        Create New Course
                    </a>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {stats.map((stat) => (
                        <Card key={stat.label} className="p-6">
                            <div className="flex items-center justify-between mb-4">
                                <div className={`${stat.bg} ${stat.color} p-3 rounded-xl`}>
                                    <span className="material-symbols-outlined text-[24px]">{stat.icon}</span>
                                </div>
                                <span className="text-xs font-black uppercase tracking-widest text-text-secondary">Updated</span>
                            </div>
                            <div className="text-3xl font-black mb-1">{stat.value}</div>
                            <div className="text-sm font-bold text-text-secondary">{stat.label}</div>
                        </Card>
                    ))}
                </div>

                <div className="space-y-6">
                    <h2 className="text-2xl font-bold">My Courses</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {courses.length === 0 ? (
                            <Card className="col-span-full p-12 text-center border-2 border-dashed border-border-dark flex flex-col items-center gap-4">
                                <span className="material-symbols-outlined text-6xl opacity-10">draw</span>
                                <p className="text-text-secondary">You haven&apos;t created any courses yet. Start your journey today!</p>
                                <a href="/instructor/courses/new" className="text-primary font-bold hover:underline">Begin Authoring</a>
                            </Card>
                        ) : (
                            courses.map((course) => (
                                <Card key={course.id} className="p-6 flex flex-col gap-4 group" hover>
                                    <div className="flex justify-between items-start">
                                        <div className="flex-1">
                                            <div className="flex items-center gap-2 mb-1">
                                                <h3 className="text-xl font-bold group-hover:text-primary transition-colors">{course.title}</h3>
                                                <span className={`text-[10px] font-black uppercase tracking-widest px-1.5 py-0.5 rounded ${course.status === 'PUBLISHED' ? 'bg-green-500/10 text-green-500' : 'bg-amber-500/10 text-amber-500'
                                                    }`}>
                                                    {course.status}
                                                </span>
                                            </div>
                                            <p className="text-sm text-text-secondary line-clamp-1">{course.description}</p>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-6 text-xs text-text-secondary border-t border-border-dark pt-4">
                                        <span className="flex items-center gap-1.5">
                                            <span className="material-symbols-outlined text-[16px]">inventory_2</span>
                                            {course._count.modules} Modules
                                        </span>
                                        <span className="flex items-center gap-1.5">
                                            <span className="material-symbols-outlined text-[16px]">group</span>
                                            {course._count.enrollments} Students
                                        </span>
                                    </div>

                                    <div className="flex gap-2">
                                        <a
                                            href={`/instructor/courses/${course.id}/edit`}
                                            className="flex-1 text-center py-2.5 rounded-lg bg-surface-darker hover:bg-border-dark transition-all text-sm font-bold border border-border-dark"
                                        >
                                            Edit Curriculum
                                        </a>
                                        <button className="px-3 rounded-lg bg-surface-darker hover:bg-border-dark transition-all border border-border-dark">
                                            <span className="material-symbols-outlined text-[18px]">more_vert</span>
                                        </button>
                                    </div>
                                </Card>
                            ))
                        )}
                    </div>
                </div>
            </div>
        </DashboardLayout>
    );
}
