import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { verifyAccessToken } from '@/lib/auth/jwt';
import { prisma } from '@/lib/db/prisma';
import { DashboardLayout } from '@/components/layouts/DashboardLayout';
import { UserManagementClient } from '@/components/admin/UserManagementClient';

export default async function AdminUsersPage() {
    // Verify authentication
    const token = cookies().get('access_token')?.value;

    if (!token) {
        redirect('/login');
    }

    const payload = verifyAccessToken(token);
    if (!payload || payload.role !== 'ADMIN') {
        redirect('/login');
    }

    // Fetch initial user data
    const user = await prisma.user.findUnique({
        where: { id: payload.userId },
        select: { id: true, name: true, email: true, role: true },
    });

    if (!user) {
        redirect('/login');
    }

    // Fetch all users for the list
    const users = await prisma.user.findMany({
        select: {
            id: true,
            name: true,
            email: true,
            role: true,
            created_at: true,
        },
        orderBy: { created_at: 'desc' },
    });

    return (
        <DashboardLayout user={user as any}>
            <div className="p-4 lg:p-8">
                <div className="max-w-7xl mx-auto">
                    <div className="mb-8">
                        <h1 className="text-3xl font-black tracking-tight mb-2">User Management</h1>
                        <p className="text-text-secondary">Create, manage, and assign roles to platform users.</p>
                    </div>

                    <UserManagementClient initialUsers={JSON.parse(JSON.stringify(users))} />
                </div>
            </div>
        </DashboardLayout>
    );
}
