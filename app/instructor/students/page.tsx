import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { verifyAccessToken } from '@/lib/auth/jwt';
import { prisma } from '@/lib/db/prisma';
import { DashboardLayout } from '@/components/layouts/DashboardLayout';
import { Card } from '@/components/ui/Card';

export default async function InstructorStudentsPage() {
    const token = cookies().get('access_token')?.value;

    if (!token) {
        redirect('/login');
    }

    const payload = verifyAccessToken(token);
    if (!payload || (payload.role !== 'INSTRUCTOR' && payload.role !== 'ADMIN')) {
        redirect('/login');
    }

    const enrollments = await prisma.enrollment.findMany({
        where: {
            course: { instructor_id: payload.userId }
        },
        include: {
            user: { select: { name: true, email: true } },
            course: { select: { title: true } }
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
                    <h1 className="text-3xl font-black tracking-tight mb-2">Students</h1>
                    <p className="text-text-secondary">Track student enrollment and progress across your courses.</p>
                </div>

                <Card className="overflow-hidden border border-border-dark">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-surface-dark border-b border-border-dark">
                                    <th className="px-6 py-4 text-xs font-black uppercase tracking-widest text-text-secondary">Student</th>
                                    <th className="px-6 py-4 text-xs font-black uppercase tracking-widest text-text-secondary">Course</th>
                                    <th className="px-6 py-4 text-xs font-black uppercase tracking-widest text-text-secondary">Enrolled Date</th>
                                    <th className="px-6 py-4 text-xs font-black uppercase tracking-widest text-text-secondary">Progress</th>
                                    <th className="px-6 py-4 text-xs font-black uppercase tracking-widest text-text-secondary text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-border-dark">
                                {enrollments.length === 0 ? (
                                    <tr>
                                        <td colSpan={5} className="px-6 py-12 text-center text-text-secondary">
                                            No students enrolled yet.
                                        </td>
                                    </tr>
                                ) : (
                                    enrollments.map((enrollment) => (
                                        <tr key={enrollment.id} className="hover:bg-surface-dark/30 transition-colors">
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center font-bold text-primary text-xs">
                                                        {enrollment.user.name.charAt(0)}
                                                    </div>
                                                    <div>
                                                        <div className="font-bold text-sm">{enrollment.user.name}</div>
                                                        <div className="text-xs text-text-secondary">{enrollment.user.email}</div>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="text-sm font-medium">{enrollment.course.title}</div>
                                            </td>
                                            <td className="px-6 py-4 text-sm text-text-secondary">
                                                {new Date(enrollment.enrolled_at).toLocaleDateString()}
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-2">
                                                    <div className="flex-1 h-1.5 w-24 bg-surface-darker rounded-full overflow-hidden">
                                                        <div
                                                            className="h-full bg-primary"
                                                            style={{ width: `${enrollment.progress_percent}%` }}
                                                        ></div>
                                                    </div>
                                                    <span className="text-xs font-bold text-primary">{enrollment.progress_percent}%</span>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 text-right">
                                                <button className="text-text-secondary hover:text-white transition-colors">
                                                    <span className="material-symbols-outlined text-[20px]">more_vert</span>
                                                </button>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </Card>
            </div>
        </DashboardLayout>
    );
}
