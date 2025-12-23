import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { verifyAccessToken } from '@/lib/auth/jwt';
import { prisma } from '@/lib/db/prisma';
import { DashboardLayout } from '@/components/layouts/DashboardLayout';
import { Card } from '@/components/ui/Card';

export default async function StudentGradesPage() {
    const token = cookies().get('access_token')?.value;

    if (!token) {
        redirect('/login');
    }

    const payload = verifyAccessToken(token);
    if (!payload || payload.role !== 'STUDENT') {
        redirect('/login');
    }

    const submissions = await prisma.submission.findMany({
        where: { user_id: payload.userId },
        include: {
            quiz: { select: { title: true, lesson: { include: { module: { include: { course: { select: { title: true } } } } } } } },
            assignment: { select: { title: true, lesson: { include: { module: { include: { course: { select: { title: true } } } } } } } }
        },
        orderBy: { submitted_at: 'desc' }
    });

    const user = await prisma.user.findUnique({
        where: { id: payload.userId },
        select: { id: true, name: true, email: true, role: true },
    });

    return (
        <DashboardLayout user={user as any}>
            <div className="p-4 lg:p-8 space-y-8">
                <div>
                    <h1 className="text-3xl font-black tracking-tight mb-2">My Grades</h1>
                    <p className="text-text-secondary">Review your performance and feedback from instructors.</p>
                </div>

                <div className="grid grid-cols-1 gap-4">
                    {submissions.length === 0 ? (
                        <Card className="p-16 text-center text-text-secondary border-2 border-dashed border-border-dark">
                            <span className="material-symbols-outlined text-6xl mb-4 opacity-10">grade</span>
                            <p className="text-lg">You haven&apos;t completed any assessments yet.</p>
                        </Card>
                    ) : (
                        submissions.map((sub) => (
                            <Card key={sub.id} className="p-6 flex flex-col md:flex-row md:items-center justify-between gap-6 hover:border-primary/30 transition-all group">
                                <div className="flex items-center gap-6">
                                    <div className="w-12 h-12 rounded-xl bg-surface-darker flex items-center justify-center">
                                        <span className={`material-symbols-outlined ${sub.quiz_id ? 'text-amber-500' : 'text-blue-500'}`}>
                                            {sub.quiz_id ? 'quiz' : 'article'}
                                        </span>
                                    </div>
                                    <div>
                                        <div className="font-bold text-lg mb-1">{sub.quiz?.title || sub.assignment?.title}</div>
                                        <div className="text-xs text-text-secondary flex items-center gap-2">
                                            <span className="font-bold text-primary">{sub.quiz?.lesson.module.course.title || sub.assignment?.lesson.module.course.title}</span>
                                            <span>•</span>
                                            <span>Completed {new Date(sub.submitted_at).toLocaleDateString()}</span>
                                        </div>
                                    </div>
                                </div>

                                <div className="flex items-center gap-8 pl-14 md:pl-0">
                                    <div className="text-center">
                                        <div className="text-[10px] font-black uppercase tracking-widest text-text-secondary mb-1">Score</div>
                                        <div className={`text-2xl font-black ${sub.score !== null && sub.score >= 70 ? 'text-green-500' : 'text-amber-500'}`}>
                                            {sub.score !== null ? `${sub.score}%` : 'PENDING'}
                                        </div>
                                    </div>
                                    <div className="text-center min-w-[80px]">
                                        <div className="text-[10px] font-black uppercase tracking-widest text-text-secondary mb-1">Status</div>
                                        <span className={`px-2 py-1 rounded text-[10px] font-black uppercase tracking-widest ${sub.score !== null && sub.score >= 70 ? 'bg-green-500/10 text-green-500' : 'bg-amber-500/10 text-amber-500'
                                            }`}>
                                            {sub.score !== null ? (sub.score >= 70 ? 'Passed' : 'Review') : 'Grading'}
                                        </span>
                                    </div>
                                    <button className="material-symbols-outlined text-text-secondary hover:text-white transition-colors">
                                        chevron_right
                                    </button>
                                </div>
                            </Card>
                        ))
                    )}
                </div>
            </div>
        </DashboardLayout>
    );
}
