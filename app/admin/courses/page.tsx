import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { verifyAccessToken } from '@/lib/auth/jwt';
import { prisma } from '@/lib/db/prisma';
import { DashboardLayout } from '@/components/layouts/DashboardLayout';
import { CourseModerationClient } from '@/components/admin/CourseModerationClient';

export default async function AdminCoursesPage() {
    const token = cookies().get('access_token')?.value;

    if (!token) {
        redirect('/login');
    }

    const payload = verifyAccessToken(token);
    if (!payload || payload.role !== 'ADMIN') {
        redirect('/login');
    }

    const user = await prisma.user.findUnique({
        where: { id: payload.userId },
        select: { id: true, name: true, email: true, role: true },
    });

    if (!user) {
        redirect('/login');
    }

    const courses = await prisma.course.findMany({
        include: {
            instructor: {
                select: { name: true },
            },
            _count: {
                select: { modules: true },
            },
        },
        orderBy: { created_at: 'desc' },
    });

    return (
        <DashboardLayout user={user as any}>
            <div className="p-4 lg:p-8">
                <div className="max-w-7xl mx-auto">
                    <div className="mb-8">
                        <h1 className="text-3xl font-black tracking-tight mb-2">Course Moderation</h1>
                        <p className="text-text-secondary">Review, approve, or archive courses on the platform.</p>
                    </div>

                    <CourseModerationClient initialCourses={JSON.parse(JSON.stringify(courses))} />
                </div>
            </div>
        </DashboardLayout>
    );
}
