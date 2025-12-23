import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { verifyAccessToken } from '@/lib/auth/jwt';
import { prisma } from '@/lib/db/prisma';
import { DashboardLayout } from '@/components/layouts/DashboardLayout';
import { Card } from '@/components/ui/Card';

export default async function AdminDashboard() {
    const token = cookies().get('access_token')?.value;

    if (!token) {
        redirect('/login');
    }

    const payload = verifyAccessToken(token);
    if (!payload || payload.role !== 'ADMIN') {
        redirect('/login');
    }

    const [userCount, courseCount, enrollmentCount, recentUsers] = await Promise.all([
        prisma.user.count(),
        prisma.course.count(),
        prisma.enrollment.count(),
        prisma.user.findMany({
            take: 5,
            orderBy: { created_at: 'desc' },
            select: { id: true, name: true, email: true, role: true, created_at: true }
        })
    ]);

    const user = await prisma.user.findUnique({
        where: { id: payload.userId },
        select: { id: true, name: true, email: true, role: true },
    });

    const stats = [
        { label: 'Total Users', value: userCount, icon: 'group', color: 'text-blue-500', bg: 'bg-blue-500/10' },
        { label: 'Total Courses', value: courseCount, icon: 'menu_book', color: 'text-purple-500', bg: 'bg-purple-500/10' },
        { label: 'Enrollments', value: enrollmentCount, icon: 'trending_up', color: 'text-emerald-500', bg: 'bg-emerald-500/10' },
        { label: 'System Health', value: '100%', icon: 'bolt', color: 'text-amber-500', bg: 'bg-amber-500/10' },
    ];

    return (
        <DashboardLayout user={user as any}>
            <div className="p-4 lg:p-8 space-y-8">
                <div>
                    <h1 className="text-4xl font-black tracking-tight mb-2">Admin Command Center</h1>
                    <p className="text-text-secondary">Global overview and system administration controls.</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {stats.map((stat) => (
                        <Card key={stat.label} className="p-6">
                            <div className="flex items-center justify-between mb-4">
                                <div className={`${stat.bg} ${stat.color} p-3 rounded-xl`}>
                                    <span className="material-symbols-outlined text-[24px]">{stat.icon}</span>
                                </div>
                                <span className="text-xs font-black uppercase tracking-widest text-text-secondary">Realtime</span>
                            </div>
                            <div className="text-3xl font-black mb-1">{stat.value}</div>
                            <div className="text-sm font-bold text-text-secondary">{stat.label}</div>
                        </Card>
                    ))}
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    <Card className="lg:col-span-2 p-8">
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="text-xl font-bold">Recent User Activity</h2>
                            <a href="/admin/users" className="text-primary text-sm font-bold hover:underline">View All</a>
                        </div>
                        <div className="space-y-4">
                            {recentUsers.map(u => (
                                <div key={u.id} className="flex items-center justify-between p-4 rounded-xl bg-surface-darker/50 border border-border-dark">
                                    <div className="flex items-center gap-4">
                                        <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center font-bold text-primary">
                                            {u.name.charAt(0)}
                                        </div>
                                        <div>
                                            <div className="font-bold">{u.name}</div>
                                            <div className="text-xs text-text-secondary">{u.email}</div>
                                        </div>
                                    </div>
                                    <span className="px-2 py-1 rounded bg-surface-dark text-[10px] font-black uppercase tracking-widest border border-border-dark whitespace-nowrap">
                                        {u.role}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </Card>

                    <Card className="p-8">
                        <h2 className="text-xl font-bold mb-6">Quick Actions</h2>
                        <div className="flex flex-col gap-3">
                            <a href="/admin/users" className="flex items-center gap-3 p-4 rounded-xl bg-surface-dark hover:bg-border-dark transition-all border border-border-dark group">
                                <span className="material-symbols-outlined text-primary group-hover:scale-110 transition-transform">person_add</span>
                                <span className="font-bold text-sm">Manage Users</span>
                            </a>
                            <a href="/admin/courses" className="flex items-center gap-3 p-4 rounded-xl bg-surface-dark hover:bg-border-dark transition-all border border-border-dark group">
                                <span className="material-symbols-outlined text-purple-500 group-hover:scale-110 transition-transform">fact_check</span>
                                <span className="font-bold text-sm">Moderate Courses</span>
                            </a>
                            <button className="flex items-center gap-3 p-4 rounded-xl bg-surface-dark hover:bg-border-dark transition-all border border-border-dark group text-left">
                                <span className="material-symbols-outlined text-amber-500 group-hover:scale-110 transition-transform">settings</span>
                                <span className="font-bold text-sm">System Settings</span>
                            </button>
                        </div>
                    </Card>
                </div>
            </div>
        </DashboardLayout>
    );
}
