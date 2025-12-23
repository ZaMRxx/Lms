import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { verifyAccessToken } from '@/lib/auth/jwt';
import { prisma } from '@/lib/db/prisma';
import { DashboardLayout } from '@/components/layouts/DashboardLayout';
import { Card } from '@/components/ui/Card';

export default async function AdminAnalyticsPage() {
    const token = cookies().get('access_token')?.value;

    if (!token) {
        redirect('/login');
    }

    const payload = verifyAccessToken(token);
    if (!payload || payload.role !== 'ADMIN') {
        redirect('/login');
    }

    const [totalUsers, totalCourses, totalEnrollments, popularCourses] = await Promise.all([
        prisma.user.count(),
        prisma.course.count(),
        prisma.enrollment.count(),
        prisma.course.findMany({
            include: { _count: { select: { enrollments: true } } },
            orderBy: { enrollments: { _count: 'desc' } },
            take: 5
        })
    ]);

    const user = await prisma.user.findUnique({
        where: { id: payload.userId },
        select: { id: true, name: true, email: true, role: true },
    });

    return (
        <DashboardLayout user={user as any}>
            <div className="p-4 lg:p-8 space-y-8">
                <div>
                    <h1 className="text-3xl font-black tracking-tight mb-2">System Analytics</h1>
                    <p className="text-text-secondary">Global insights into platform growth and content performance.</p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    <Card className="lg:col-span-2 p-8 flex flex-col gap-6">
                        <h2 className="text-xl font-bold">Content Popularity</h2>
                        <div className="space-y-4">
                            {popularCourses.map((course, i) => (
                                <div key={course.id} className="flex items-center gap-4">
                                    <span className="text-primary font-black opacity-20 text-2xl">0{i + 1}</span>
                                    <div className="flex-1">
                                        <div className="flex justify-between items-center mb-1">
                                            <span className="font-bold text-sm">{course.title}</span>
                                            <span className="text-xs font-bold text-text-secondary">{course._count.enrollments} Students</span>
                                        </div>
                                        <div className="h-2 w-full bg-surface-darker rounded-full overflow-hidden">
                                            <div
                                                className="h-full bg-primary"
                                                style={{ width: `${(course._count.enrollments / (totalEnrollments || 1)) * 100}%` }}
                                            ></div>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </Card>

                    <div className="flex flex-col gap-4">
                        <Card className="p-6 bg-blue-500/5 border-blue-500/20">
                            <div className="text-xs font-black uppercase tracking-widest text-blue-500 mb-1">User Growth</div>
                            <div className="text-3xl font-black">{totalUsers}</div>
                            <div className="text-xs text-text-secondary mt-1">Total registered accounts</div>
                        </Card>
                        <Card className="p-6 bg-purple-500/5 border-purple-500/20">
                            <div className="text-xs font-black uppercase tracking-widest text-purple-500 mb-1">Course Catalog</div>
                            <div className="text-3xl font-black">{totalCourses}</div>
                            <div className="text-xs text-text-secondary mt-1">Active learning assets</div>
                        </Card>
                        <Card className="p-6 bg-emerald-500/5 border-emerald-500/20">
                            <div className="text-xs font-black uppercase tracking-widest text-emerald-500 mb-1">Learning Value</div>
                            <div className="text-3xl font-black">{totalEnrollments}</div>
                            <div className="text-xs text-text-secondary mt-1">Total enrollments recorded</div>
                        </Card>
                    </div>
                </div>
            </div>
        </DashboardLayout>
    );
}
