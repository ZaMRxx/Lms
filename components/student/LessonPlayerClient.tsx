'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card } from '@/components/ui/Card';

interface LessonPlayerClientProps {
    courseId: string;
    lesson: any;
    isCompleted: boolean;
    prevLessonId?: string;
    nextLessonId?: string;
}

export function LessonPlayerClient({
    courseId,
    lesson,
    isCompleted,
    prevLessonId,
    nextLessonId
}: LessonPlayerClientProps) {
    const router = useRouter();
    const [completed, setCompleted] = useState(isCompleted);
    const [isUpdating, setIsUpdating] = useState(false);

    const handleComplete = async () => {
        if (completed) return;
        setIsUpdating(true);
        try {
            const res = await fetch('/api/student/progress', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ course_id: courseId, lesson_id: lesson.id }),
            });

            if (!res.ok) throw new Error('Progress update failed');
            setCompleted(true);
            router.refresh();
        } catch (error) {
            console.error(error);
            alert('Failed to update progress');
        } finally {
            setIsUpdating(false);
        }
    };

    return (
        <div className="flex-1 flex flex-col overflow-hidden">
            {/* Player Header */}
            <div className="bg-surface-dark border-b border-border-dark p-4 flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <button
                        onClick={() => router.push(`/student/courses/${courseId}`)}
                        className="text-text-secondary hover:text-white transition-colors"
                    >
                        <span className="material-symbols-outlined">arrow_back</span>
                    </button>
                    <div>
                        <h1 className="font-bold text-lg">{lesson.title}</h1>
                        <p className="text-xs text-text-secondary">Module: {lesson.module.title}</p>
                    </div>
                </div>
                <div className="flex items-center gap-3">
                    <button
                        onClick={handleComplete}
                        disabled={completed || isUpdating}
                        className={`flex items-center gap-2 px-4 py-2 rounded-lg font-bold text-sm transition-all ${completed
                                ? 'bg-green-500/10 text-green-500 border border-green-500/20'
                                : 'bg-primary hover:bg-primary-hover text-white shadow-lg shadow-primary/20'
                            }`}
                    >
                        <span className="material-symbols-outlined text-[18px]">
                            {completed ? 'check_circle' : 'done'}
                        </span>
                        <span>{completed ? 'Completed' : 'Mark as Done'}</span>
                    </button>
                </div>
            </div>

            {/* Content Area */}
            <div className="flex-1 overflow-y-auto bg-background-dark/50">
                <div className="max-w-4xl mx-auto p-4 lg:p-12">
                    <Card className="overflow-hidden shadow-2xl border-none">
                        {lesson.content_type === 'VIDEO' ? (
                            <div className="aspect-video bg-black flex items-center justify-center">
                                {/* Simple iframe for YouTube/Vimeo */}
                                <iframe
                                    src={lesson.content_value.includes('youtube.com/watch?v=')
                                        ? lesson.content_value.replace('watch?v=', 'embed/')
                                        : lesson.content_value}
                                    className="w-full h-full"
                                    allowFullScreen
                                ></iframe>
                            </div>
                        ) : lesson.content_type === 'TEXT' ? (
                            <div className="p-8 lg:p-12 prose prose-invert max-w-none">
                                <div className="text-white whitespace-pre-wrap leading-relaxed">
                                    {lesson.content_value}
                                </div>
                            </div>
                        ) : (
                            <div className="p-12 text-center">
                                <span className="material-symbols-outlined text-6xl text-primary opacity-20 mb-4 font-light">download</span>
                                <h3 className="text-xl font-bold mb-4">Resource File</h3>
                                <a
                                    href={lesson.content_value}
                                    target="_blank"
                                    className="inline-flex items-center gap-3 bg-primary hover:bg-primary-hover text-white px-8 py-3 rounded-xl font-bold transition-all shadow-xl shadow-primary/20"
                                >
                                    Download Materials
                                    <span className="material-symbols-outlined">open_in_new</span>
                                </a>
                            </div>
                        )}
                    </Card>

                    {/* Navigation */}
                    <div className="flex justify-between items-center mt-8">
                        {prevLessonId ? (
                            <button
                                onClick={() => router.push(`/student/courses/${courseId}/lessons/${prevLessonId}`)}
                                className="flex items-center gap-2 text-text-secondary hover:text-white transition-colors"
                            >
                                <span className="material-symbols-outlined">chevron_left</span>
                                <span>Previous Lesson</span>
                            </button>
                        ) : <div></div>}

                        {nextLessonId ? (
                            <button
                                onClick={() => router.push(`/student/courses/${courseId}/lessons/${nextLessonId}`)}
                                className="flex items-center gap-2 bg-surface-dark border border-border-dark px-6 py-2.5 rounded-lg font-bold hover:border-primary/50 transition-all group"
                            >
                                <span className="group-hover:text-primary transition-colors">Next Lesson</span>
                                <span className="material-symbols-outlined group-hover:text-primary transition-colors">chevron_right</span>
                            </button>
                        ) : (
                            <button
                                onClick={() => router.push(`/student/courses/${courseId}`)}
                                className="flex items-center gap-2 bg-surface-dark border border-border-dark px-6 py-2.5 rounded-lg font-bold hover:border-primary/50 transition-all"
                            >
                                <span>Finish Course</span>
                                <span className="material-symbols-outlined">emoji_events</span>
                            </button>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
