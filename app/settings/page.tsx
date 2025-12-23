import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { verifyAccessToken } from '@/lib/auth/jwt';
import { prisma } from '@/lib/db/prisma';
import { DashboardLayout } from '@/components/layouts/DashboardLayout';
import { SettingsClient } from '@/components/user/SettingsClient';

export default async function SettingsPage() {
    const token = cookies().get('access_token')?.value;

    if (!token) {
        redirect('/login');
    }

    const payload = verifyAccessToken(token);
    if (!payload) {
        redirect('/login');
    }

    const user = await prisma.user.findUnique({
        where: { id: payload.userId },
        select: { id: true, name: true, email: true, role: true, avatar: true },
    });

    if (!user) {
        redirect('/login');
    }

    return (
        <DashboardLayout user={user as any}>
            <div className="p-8">
                <SettingsClient user={user} />
            </div>
        </DashboardLayout>
    );
}
