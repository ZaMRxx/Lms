import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { verifyAccessToken } from '@/lib/auth/jwt';
import { prisma } from '@/lib/db/prisma';
import { DashboardLayout } from '@/components/layouts/DashboardLayout';
import { CatalogClient } from '@/components/student/CatalogClient';

export default async function CatalogPage() {
    const token = cookies().get('access_token')?.value;

    if (!token) {
        redirect('/login');
    }

    const payload = verifyAccessToken(token);
    if (!payload || payload.role !== 'STUDENT') {
        redirect('/login');
    }

    const user = await prisma.user.findUnique({
        where: { id: payload.userId },
        select: { id: true, name: true, email: true, role: true },
    });

    if (!user) {
        redirect('/login');
    }

    // Fetch published courses and check enrollment status
    const [courses, myEnrollments] = await Promise.all([
        prisma.course.findMany({
            where: { status: 'PUBLISHED' },
            include: {
                instructor: { select: { name: true } },
                _count: { select: { modules: true } },
            },
            orderBy: { created_at: 'desc' },
        }),
        prisma.enrollment.findMany({
            where: { user_id: payload.userId },
            select: { course_id: true },
        }),
    ]);

    const enrolledCourseIds = new Set(myEnrollments.map(e => e.course_id));

    return (
        <DashboardLayout user={user as any}>
            <div className="p-4 lg:p-8">
                <div className="max-w-7xl mx-auto">
                    <div className="mb-10">
                        <h1 className="text-4xl font-black tracking-tight mb-2">Explore Courses</h1>
                        <p className="text-text-secondary text-lg">Invest in your future with our world-class learning content.</p>
                    </div>

                    <CatalogClient
                        initialCourses={JSON.parse(JSON.stringify(courses))}
                        enrolledCourseIds={Array.from(enrolledCourseIds)}
                    />
                </div>
            </div>
        </DashboardLayout>
    );
}
