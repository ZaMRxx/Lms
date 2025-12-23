'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card } from '@/components/ui/Card';

interface Course {
    id: string;
    title: string;
    description: string;
    thumbnail: string | null;
    instructor: { name: string };
    _count: { modules: number };
}

interface CatalogClientProps {
    initialCourses: Course[];
    enrolledCourseIds: string[];
}

export function CatalogClient({ initialCourses, enrolledCourseIds }: CatalogClientProps) {
    const router = useRouter();
    const [enrolledIds, setEnrolledIds] = useState<Set<string>>(new Set(enrolledCourseIds));
    const [isEnrolling, setIsEnrolling] = useState<string | null>(null);

    const handleEnroll = async (courseId: string) => {
        setIsEnrolling(courseId);
        try {
            const res = await fetch('/api/student/catalog', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ course_id: courseId }),
            });

            if (!res.ok) throw new Error('Enrollment failed');

            setEnrolledIds(new Set([...Array.from(enrolledIds), courseId]));
            router.refresh();
        } catch (error) {
            console.error(error);
            alert('Failed to enroll in course');
        } finally {
            setIsEnrolling(null);
        }
    };

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {initialCourses.map((course) => (
                <Card key={course.id} className="flex flex-col h-full group" hover>
                    <div className="aspect-video w-full bg-surface-darker relative overflow-hidden rounded-t-xl">
                        {course.thumbnail ? (
                            <img src={course.thumbnail} alt={course.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                        ) : (
                            <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-primary/20 to-indigo-500/20">
                                <span className="material-symbols-outlined text-4xl text-primary/40">school</span>
                            </div>
                        )}
                        <div className="absolute top-4 left-4">
                            <span className="bg-black/40 backdrop-blur-md text-white text-[10px] font-black uppercase tracking-widest px-2 py-1 rounded">
                                {course._count.modules} Modules
                            </span>
                        </div>
                    </div>

                    <div className="p-6 flex-1 flex flex-col">
                        <div className="mb-4">
                            <h3 className="text-xl font-bold mb-2 group-hover:text-primary transition-colors line-clamp-2">{course.title}</h3>
                            <p className="text-text-secondary text-sm line-clamp-2">{course.description}</p>
                        </div>

                        <div className="flex items-center gap-2 mb-6 text-sm text-text-secondary">
                            <div className="w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center font-bold text-[10px] text-primary">
                                {course.instructor.name.charAt(0)}
                            </div>
                            <span className="font-medium">{course.instructor.name}</span>
                        </div>

                        <div className="mt-auto pt-4 border-t border-border-dark flex items-center justify-between">
                            <div className="text-primary font-black text-lg">FREE</div>
                            {enrolledIds.has(course.id) ? (
                                <button
                                    onClick={() => router.push(`/student/courses/${course.id}`)}
                                    className="bg-surface-darker hover:bg-border-dark text-white font-bold px-4 py-2 rounded-lg text-sm transition-all flex items-center gap-2"
                                >
                                    <span>Go to Course</span>
                                    <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
                                </button>
                            ) : (
                                <button
                                    onClick={() => handleEnroll(course.id)}
                                    disabled={isEnrolling === course.id}
                                    className="bg-primary hover:bg-primary-hover text-white font-bold px-6 py-2 rounded-lg text-sm transition-all shadow-lg shadow-primary/20 disabled:opacity-50"
                                >
                                    {isEnrolling === course.id ? 'Enrolling...' : 'Enroll Now'}
                                </button>
                            )}
                        </div>
                    </div>
                </Card>
            ))}
        </div>
    );
}
