'use client';

import { usePathname } from 'next/navigation';
import { Sidebar } from './Sidebar';
import { Header } from './Header';

interface DashboardLayoutProps {
    children: React.ReactNode;
    user: {
        name: string;
        email: string;
        role: 'ADMIN' | 'INSTRUCTOR' | 'STUDENT';
    };
}

export function DashboardLayout({ children, user }: DashboardLayoutProps) {
    const pathname = usePathname();

    return (
        <div className="flex h-screen w-full overflow-hidden bg-background-dark">
            <Sidebar role={user.role} currentPath={pathname} />

            <main className="flex-1 flex flex-col h-full overflow-hidden relative">
                <Header user={user} />

                <div className="flex-1 overflow-y-auto bg-background-dark scroll-smooth scrollbar-custom">
                    {children}
                </div>
            </main>
        </div>
    );
}
