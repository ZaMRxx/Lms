import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { verifyAccessToken } from '@/lib/auth/jwt';
import { prisma } from '@/lib/db/prisma';
import { DashboardLayout } from '@/components/layouts/DashboardLayout';
import { CourseCreateForm } from '@/components/instructor/CourseCreateForm';

export default async function NewCoursePage() {
    const token = cookies().get('access_token')?.value;

    if (!token) {
        redirect('/login');
    }

    const payload = verifyAccessToken(token);
    if (!payload || (payload.role !== 'INSTRUCTOR' && payload.role !== 'ADMIN')) {
        redirect('/login');
    }

    const user = await prisma.user.findUnique({
        where: { id: payload.userId },
        select: { id: true, name: true, email: true, role: true },
    });

    if (!user) {
        redirect('/login');
    }

    return (
        <DashboardLayout user={user as any}>
            <div className="p-4 lg:p-8">
                <div className="max-w-3xl mx-auto">
                    <div className="mb-8">
                        <h1 className="text-3xl font-black tracking-tight mb-2">Create New Course</h1>
                        <p className="text-text-secondary">Fill in the basic details to start building your course.</p>
                    </div>

                    <CourseCreateForm />
                </div>
            </div>
        </DashboardLayout>
    );
}
