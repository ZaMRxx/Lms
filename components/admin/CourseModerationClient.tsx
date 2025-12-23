'use client';

import { useState } from 'react';
import { Card } from '@/components/ui/Card';

interface Course {
    id: string;
    title: string;
    status: 'DRAFT' | 'PUBLISHED' | 'ARCHIVED';
    instructor: { name: string };
    _count: { modules: number };
    created_at: string;
}

interface CourseModerationClientProps {
    initialCourses: Course[];
}

export function CourseModerationClient({ initialCourses }: CourseModerationClientProps) {
    const [courses, setCourses] = useState<Course[]>(initialCourses);
    const [statusFilter, setStatusFilter] = useState('ALL');

    const filteredCourses = courses.filter((course) => {
        return statusFilter === 'ALL' || course.status === statusFilter;
    });

    const updateStatus = async (id: string, newStatus: string) => {
        try {
            const res = await fetch(`/api/admin/courses?id=${id}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ status: newStatus }),
            });

            if (!res.ok) throw new Error('Failed to update status');

            setCourses(courses.map(c => c.id === id ? { ...c, status: newStatus as any } : c));
        } catch (error) {
            console.error(error);
            alert('Failed to update status');
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex gap-4">
                <select
                    className="bg-surface-darker border border-border-dark rounded-lg px-4 py-2 focus:border-primary outline-none transition-colors"
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                >
                    <option value="ALL">All Status</option>
                    <option value="DRAFT">Draft (Pending Review)</option>
                    <option value="PUBLISHED">Published</option>
                    <option value="ARCHIVED">Archived</option>
                </select>
            </div>

            <Card className="overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-surface-darker/50 border-b border-border-dark">
                                <th className="p-4 font-bold text-sm">Course</th>
                                <th className="p-4 font-bold text-sm">Instructor</th>
                                <th className="p-4 font-bold text-sm">Modules</th>
                                <th className="p-4 font-bold text-sm">Status</th>
                                <th className="p-4 font-bold text-sm text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredCourses.map((course) => (
                                <tr key={course.id} className="border-b border-border-dark hover:bg-surface-darker/30 transition-colors">
                                    <td className="p-4">
                                        <div className="font-bold">{course.title}</div>
                                        <div className="text-xs text-text-secondary">ID: {course.id.slice(0, 8)}...</div>
                                    </td>
                                    <td className="p-4 text-sm">{course.instructor.name}</td>
                                    <td className="p-4 text-sm">{course._count.modules}</td>
                                    <td className="p-4">
                                        <span className={`px-2 py-0.5 rounded text-[11px] font-black tracking-wider ${course.status === 'PUBLISHED' ? 'bg-green-500/10 text-green-500' :
                                                course.status === 'DRAFT' ? 'bg-amber-500/10 text-amber-500' :
                                                    'bg-slate-500/10 text-slate-500'
                                            }`}>
                                            {course.status}
                                        </span>
                                    </td>
                                    <td className="p-4 text-right">
                                        {course.status !== 'PUBLISHED' && (
                                            <button
                                                onClick={() => updateStatus(course.id, 'PUBLISHED')}
                                                className="text-primary hover:text-primary-hover text-xs font-bold mr-3"
                                            >
                                                APPROVE
                                            </button>
                                        )}
                                        {course.status !== 'ARCHIVED' && (
                                            <button
                                                onClick={() => updateStatus(course.id, 'ARCHIVED')}
                                                className="text-red-500 hover:text-red-600 text-xs font-bold"
                                            >
                                                ARCHIVE
                                            </button>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                    {filteredCourses.length === 0 && (
                        <div className="p-12 text-center text-text-secondary">
                            No courses found matching this criteria.
                        </div>
                    )}
                </div>
            </Card>
        </div>
    );
}
