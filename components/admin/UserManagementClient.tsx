'use client';

import { useState } from 'react';
import { Card } from '@/components/ui/Card';

interface User {
    id: string;
    name: string;
    email: string;
    role: 'ADMIN' | 'INSTRUCTOR' | 'STUDENT';
    created_at: string;
}

interface UserManagementClientProps {
    initialUsers: User[];
}

export function UserManagementClient({ initialUsers }: UserManagementClientProps) {
    const [users, setUsers] = useState<User[]>(initialUsers);
    const [searchTerm, setSearchTerm] = useState('');
    const [roleFilter, setRoleFilter] = useState('ALL');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState('');

    const filteredUsers = users.filter((user) => {
        const matchesSearch = user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            user.email.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesRole = roleFilter === 'ALL' || user.role === roleFilter;
        return matchesSearch && matchesRole;
    });

    const handleCreateUser = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setIsSubmitting(true);
        setError('');

        const formData = new FormData(e.currentTarget);
        const userData = Object.fromEntries(formData.entries());

        try {
            const res = await fetch('/api/admin/users', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(userData),
            });

            if (!res.ok) {
                const text = await res.text();
                throw new Error(text || 'Failed to create user');
            }

            const newUser = await res.json();
            setUsers([newUser, ...users]);
            setIsModalOpen(false);
            (e.target as HTMLFormElement).reset();
        } catch (err: any) {
            setError(err.message);
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="space-y-6">
            {/* Filters & Actions */}
            <div className="flex flex-col md:flex-row gap-4 justify-between items-start md:items-center">
                <div className="flex flex-col md:flex-row gap-4 w-full md:w-auto">
                    <div className="relative">
                        <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary text-[20px]">
                            search
                        </span>
                        <input
                            type="text"
                            placeholder="Search name or email..."
                            className="bg-surface-darker border border-border-dark rounded-lg pl-10 pr-4 py-2 w-full md:w-64 focus:border-primary outline-none transition-colors"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                    <select
                        className="bg-surface-darker border border-border-dark rounded-lg px-4 py-2 focus:border-primary outline-none transition-colors"
                        value={roleFilter}
                        onChange={(e) => setRoleFilter(e.target.value)}
                    >
                        <option value="ALL">All Roles</option>
                        <option value="ADMIN">Admin</option>
                        <option value="INSTRUCTOR">Instructor</option>
                        <option value="STUDENT">Student</option>
                    </select>
                </div>
                <button
                    onClick={() => setIsModalOpen(true)}
                    className="bg-primary hover:bg-primary-hover text-white px-4 py-2 rounded-lg font-medium transition-colors flex items-center gap-2"
                >
                    <span className="material-symbols-outlined text-[20px]">person_add</span>
                    Create User
                </button>
            </div>

            {/* Users Table */}
            <Card className="overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-surface-darker/50 border-b border-border-dark">
                                <th className="p-4 font-bold text-sm">User</th>
                                <th className="p-4 font-bold text-sm">Role</th>
                                <th className="p-4 font-bold text-sm">Joined Date</th>
                                <th className="p-4 font-bold text-sm text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredUsers.map((user) => (
                                <tr key={user.id} className="border-b border-border-dark hover:bg-surface-darker/30 transition-colors">
                                    <td className="p-4">
                                        <div>
                                            <p className="font-bold">{user.name}</p>
                                            <p className="text-xs text-text-secondary">{user.email}</p>
                                        </div>
                                    </td>
                                    <td className="p-4">
                                        <span className={`px-2 py-0.5 rounded text-[11px] font-black tracking-wider ${user.role === 'ADMIN' ? 'bg-red-500/10 text-red-500' :
                                                user.role === 'INSTRUCTOR' ? 'bg-purple-500/10 text-purple-500' :
                                                    'bg-blue-500/10 text-blue-500'
                                            }`}>
                                            {user.role}
                                        </span>
                                    </td>
                                    <td className="p-4 text-sm text-text-secondary">
                                        {new Date(user.created_at).toLocaleDateString()}
                                    </td>
                                    <td className="p-4 text-right">
                                        <button className="text-text-secondary hover:text-white mr-3">
                                            <span className="material-symbols-outlined text-[18px]">edit</span>
                                        </button>
                                        <button className="text-text-secondary hover:text-red-500">
                                            <span className="material-symbols-outlined text-[18px]">delete</span>
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </Card>

            {/* Create User Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setIsModalOpen(false)}></div>
                    <Card className="relative w-full max-w-md p-6 bg-surface-dark border-border-dark shadow-2xl">
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="text-xl font-bold">Create New User</h3>
                            <button onClick={() => setIsModalOpen(false)} className="text-text-secondary hover:text-white">
                                <span className="material-symbols-outlined">close</span>
                            </button>
                        </div>

                        {error && (
                            <div className="bg-red-500/10 border border-red-500/20 text-red-500 p-3 rounded-lg text-sm mb-4">
                                {error}
                            </div>
                        )}

                        <form onSubmit={handleCreateUser} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium mb-1">Full Name</label>
                                <input name="name" required className="w-full bg-surface-darker border border-border-dark rounded-lg px-4 py-2 focus:border-primary outline-none transition-colors" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium mb-1">Email Address</label>
                                <input name="email" type="email" required className="w-full bg-surface-darker border border-border-dark rounded-lg px-4 py-2 focus:border-primary outline-none transition-colors" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium mb-1">Default Password</label>
                                <input name="password" type="password" required className="w-full bg-surface-darker border border-border-dark rounded-lg px-4 py-2 focus:border-primary outline-none transition-colors" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium mb-1">Role</label>
                                <select name="role" required className="w-full bg-surface-darker border border-border-dark rounded-lg px-4 py-2 focus:border-primary outline-none transition-colors">
                                    <option value="STUDENT">Student</option>
                                    <option value="INSTRUCTOR">Instructor</option>
                                    <option value="ADMIN">Admin</option>
                                </select>
                            </div>
                            <button
                                type="submit"
                                disabled={isSubmitting}
                                className="w-full bg-primary hover:bg-primary-hover disabled:bg-primary/50 text-white font-bold py-2 rounded-lg transition-all mt-4"
                            >
                                {isSubmitting ? 'Creating...' : 'Create User'}
                            </button>
                        </form>
                    </Card>
                </div>
            )}
        </div>
    );
}
