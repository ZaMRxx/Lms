import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { verifyAccessToken } from '@/lib/auth/jwt';
import { prisma } from '@/lib/db/prisma';
import { DashboardLayout } from '@/components/layouts/DashboardLayout';
import { Card } from '@/components/ui/Card';

export default async function InstructorSubmissionsPage() {
    const token = cookies().get('access_token')?.value;

    if (!token) {
        redirect('/login');
    }

    const payload = verifyAccessToken(token);
    if (!payload || (payload.role !== 'INSTRUCTOR' && payload.role !== 'ADMIN')) {
        redirect('/login');
    }

    // Fetch submissions for courses taught by this instructor
    const submissions = await prisma.submission.findMany({
        where: {
            OR: [
                { quiz: { lesson: { module: { course: { instructor_id: payload.userId } } } } },
                { assignment: { lesson: { module: { course: { instructor_id: payload.userId } } } } }
            ]
        },
        include: {
            user: { select: { name: true, email: true } },
            quiz: { select: { title: true } },
            assignment: { select: { title: true } }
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
                    <h1 className="text-3xl font-black tracking-tight mb-2">Submissions</h1>
                    <p className="text-text-secondary">Grade and provide feedback on student work.</p>
                </div>

                <div className="flex flex-col gap-4">
                    {submissions.length === 0 ? (
                        <Card className="p-12 text-center text-text-secondary border-2 border-dashed border-border-dark">
                            <span className="material-symbols-outlined text-4xl mb-2 opacity-20">assignment_turned_in</span>
                            <p>No submissions to review yet.</p>
                        </Card>
                    ) : (
                        submissions.map((sub) => (
                            <Card key={sub.id} className="p-6 flex items-center justify-between group hover:border-primary/30 transition-all">
                                <div className="flex items-center gap-6">
                                    <div className="w-12 h-12 rounded-xl bg-surface-darker flex items-center justify-center">
                                        <span className={`material-symbols-outlined ${sub.quiz_id ? 'text-amber-500' : 'text-blue-500'}`}>
                                            {sub.quiz_id ? 'quiz' : 'article'}
                                        </span>
                                    </div>
                                    <div>
                                        <div className="font-bold text-lg leading-tight mb-1">
                                            {sub.quiz?.title || sub.assignment?.title}
                                        </div>
                                        <div className="flex items-center gap-2 text-xs text-text-secondary">
                                            <span className="font-bold text-primary">{sub.user.name}</span>
                                            <span>•</span>
                                            <span>Submitted {new Date(sub.submitted_at).toLocaleString()}</span>
                                        </div>
                                    </div>
                                </div>

                                <div className="flex items-center gap-8">
                                    <div className="text-right">
                                        <div className="text-[10px] font-black uppercase tracking-widest text-text-secondary mb-1">Grade</div>
                                        <div className={`text-xl font-black ${sub.score !== null ? 'text-green-500' : 'text-amber-500'}`}>
                                            {sub.score !== null ? `${sub.score}%` : 'PENDING'}
                                        </div>
                                    </div>
                                    <button className="bg-surface-darker hover:bg-border-dark px-4 py-2 rounded-lg text-sm font-bold border border-border-dark transition-all">
                                        {sub.score !== null ? 'View Details' : 'Grade Now'}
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
