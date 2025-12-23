import Link from 'next/link';

interface SidebarProps {
    role: 'ADMIN' | 'INSTRUCTOR' | 'STUDENT';
    currentPath: string;
}

export function Sidebar({ role, currentPath }: SidebarProps) {
    const adminLinks = [
        { href: '/admin', icon: 'dashboard', label: 'Dashboard' },
        { href: '/admin/users', icon: 'group', label: 'Users' },
        { href: '/admin/courses', icon: 'school', label: 'Courses' },
        { href: '/admin/analytics', icon: 'bar_chart', label: 'Analytics' },
    ];

    const instructorLinks = [
        { href: '/instructor', icon: 'dashboard', label: 'Dashboard' },
        { href: '/instructor/courses', icon: 'book', label: 'My Courses' },
        { href: '/instructor/students', icon: 'group', label: 'Students' },
        { href: '/instructor/submissions', icon: 'assignment_turned_in', label: 'Submissions' },
    ];

    const studentLinks = [
        { href: '/student', icon: 'dashboard', label: 'Dashboard' },
        { href: '/student/catalog', icon: 'explore', label: 'Catalog' },
        { href: '/student/courses', icon: 'school', label: 'My Learning' },
        { href: '/student/grades', icon: 'grade', label: 'Grades' },
    ];

    const links = role === 'ADMIN' ? adminLinks : role === 'INSTRUCTOR' ? instructorLinks : studentLinks;

    return (
        <aside className="hidden md:flex w-64 flex-col bg-background-dark border-r border-border-dark h-full">
            {/* Logo */}
            <div className="flex h-20 items-center px-6 border-b border-border-dark">
                <div className="flex items-center gap-3">
                    <div className="size-10">
                        <img src="/images/logo.png" alt="LearnY Logo" className="w-full h-full object-contain rounded-lg" />
                    </div>
                    <div className="flex flex-col justify-center">
                        <span className="text-2xl font-black tracking-tight leading-none bg-gradient-to-r from-white to-text-secondary bg-clip-text text-transparent">LearnY</span>
                        <span className="text-[10px] font-bold text-primary tracking-wider uppercase">Ignite Potential</span>
                    </div>
                </div>
            </div>

            {/* Navigation */}
            <nav className="flex-1 flex flex-col gap-2 p-4 overflow-y-auto">
                <p className="px-3 py-2 text-xs font-semibold uppercase tracking-wider text-text-secondary">Menu</p>
                {links.map((link) => (
                    <Link
                        key={link.href}
                        href={link.href}
                        className={`sidebar-link flex items-center gap-3 px-3 py-3 rounded-lg text-text-secondary transition-colors group ${currentPath === link.href ? 'active' : ''
                            }`}
                    >
                        <span className="material-symbols-outlined text-[24px]">{link.icon}</span>
                        <span className="text-sm font-medium">{link.label}</span>
                    </Link>
                ))}

                <div className="mt-6 flex flex-col gap-1">
                    <p className="px-3 py-2 text-xs font-semibold uppercase tracking-wider text-text-secondary">System</p>
                    <Link
                        href="/settings"
                        className="sidebar-link flex items-center gap-3 px-3 py-3 rounded-lg text-text-secondary transition-colors group"
                    >
                        <span className="material-symbols-outlined text-[24px]">settings</span>
                        <span className="text-sm font-medium">Settings</span>
                    </Link>
                </div>
            </nav>

            {/* Logout Button */}
            <div className="p-4 border-t border-border-dark">
                <form action="/api/auth/logout" method="POST">
                    <button
                        type="submit"
                        className="flex w-full items-center justify-center gap-2 rounded-lg bg-surface-dark px-4 py-2 text-text-secondary hover:text-white hover:bg-surface-darker transition-all"
                    >
                        <span className="material-symbols-outlined">logout</span>
                        <span className="text-sm font-bold">Log Out</span>
                    </button>
                </form>
            </div>
        </aside>
    );
}
