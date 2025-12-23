'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card } from '@/components/ui/Card';

interface CourseListClientProps {
    initialCourses: any[];
}

export function CourseListClient({ initialCourses }: CourseListClientProps) {
    const [courses, setCourses] = useState(initialCourses);
    const [deletingId, setDeletingId] = useState<string | null>(null);
    const router = useRouter();

    const handleDelete = async (id: string) => {
        if (!confirm('Are you sure you want to delete this course? This action cannot be undone.')) return;

        setDeletingId(id);
        try {
            const res = await fetch(`/api/instructor/courses/${id}`, {
                method: 'DELETE',
            });

            if (res.ok) {
                setCourses(courses.filter(c => c.id !== id));
                router.refresh();
            } else {
                alert('Failed to delete course');
            }
        } catch (error) {
            console.error('Delete error:', error);
            alert('An error occurred while deleting the course');
        } finally {
            setDeletingId(null);
        }
    };

    if (courses.length === 0) {
        return (
            <Card className="col-span-full p-12 text-center border-2 border-dashed border-border-dark flex flex-col items-center gap-4">
                <span className="material-symbols-outlined text-6xl opacity-10">book</span>
                <p className="text-text-secondary text-lg">You haven&apos;t created any courses yet.</p>
                <a href="/instructor/courses/new" className="text-primary font-bold hover:underline">Create your first course</a>
            </Card>
        );
    }

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {courses.map((course) => (
                <Card key={course.id} className="p-6 flex flex-col gap-4 group relative" hover>
                    <div className="flex justify-between items-start">
                        <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                                <h3 className="text-xl font-bold group-hover:text-primary transition-colors line-clamp-1">{course.title}</h3>
                                <span className={`text-[10px] font-black uppercase tracking-widest px-1.5 py-0.5 rounded ${course.status === 'PUBLISHED' ? 'bg-green-500/10 text-green-500' : 'bg-amber-500/10 text-amber-500'
                                    }`}>
                                    {course.status}
                                </span>
                            </div>
                            <p className="text-sm text-text-secondary line-clamp-2 min-h-[2.5rem]">{course.description}</p>
                        </div>
                    </div>

                    <div className="flex items-center gap-6 text-xs text-text-secondary border-t border-border-dark pt-4">
                        <span className="flex items-center gap-1.5">
                            <span className="material-symbols-outlined text-[16px]">inventory_2</span>
                            {course._count.modules} Modules
                        </span>
                        <span className="flex items-center gap-1.5">
                            <span className="material-symbols-outlined text-[16px]">group</span>
                            {course._count.enrollments} Students
                        </span>
                    </div>

                    <div className="flex gap-2">
                        <a
                            href={`/instructor/courses/${course.id}/edit`}
                            className="flex-1 text-center py-2.5 rounded-lg bg-surface-darker hover:bg-border-dark transition-all text-sm font-bold border border-border-dark"
                        >
                            Edit
                        </a>
                        <button
                            onClick={() => handleDelete(course.id)}
                            disabled={deletingId === course.id}
                            className="px-4 py-2.5 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-500 transition-all text-sm font-bold border border-red-500/20 flex items-center justify-center disabled:opacity-50"
                        >
                            <span className="material-symbols-outlined text-[18px]">
                                {deletingId === course.id ? 'sync' : 'delete'}
                            </span>
                        </button>
                    </div>
                </Card>
            ))}
        </div>
    );
}
