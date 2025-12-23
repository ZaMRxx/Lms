import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { verifyAccessToken } from '@/lib/auth/jwt';
import { prisma } from '@/lib/db/prisma';
import { DashboardLayout } from '@/components/layouts/DashboardLayout';
import { CourseListClient } from '@/components/instructor/CourseListClient';
import { Card } from '@/components/ui/Card';

export default async function InstructorCoursesPage() {
    const token = cookies().get('access_token')?.value;

    if (!token) {
        redirect('/login');
    }

    const payload = verifyAccessToken(token);
    if (!payload || (payload.role !== 'INSTRUCTOR' && payload.role !== 'ADMIN')) {
        redirect('/login');
    }

    const courses = await prisma.course.findMany({
        where: { instructor_id: payload.userId },
        include: {
            _count: { select: { enrollments: true, modules: true } }
        },
        orderBy: { created_at: 'desc' }
    });

    const user = await prisma.user.findUnique({
        where: { id: payload.userId },
        select: { id: true, name: true, email: true, role: true },
    });

    return (
        <DashboardLayout user={user as any}>
            <div className="p-4 lg:p-8 space-y-8">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                        <h1 className="text-3xl font-black tracking-tight mb-2">My Courses</h1>
                        <p className="text-text-secondary">Manage and organize your curriculum.</p>
                    </div>
                    <a
                        href="/instructor/courses/new"
                        className="bg-primary hover:bg-primary-hover text-white px-6 py-2.5 rounded-xl font-bold transition-all shadow-xl shadow-primary/20 flex items-center gap-2 w-fit"
                    >
                        <span className="material-symbols-outlined">add_circle</span>
                        New Course
                    </a>
                </div>

                <CourseListClient initialCourses={JSON.parse(JSON.stringify(courses))} />
            </div>
        </DashboardLayout>
    );
}
