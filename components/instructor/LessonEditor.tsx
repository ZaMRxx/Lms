'use client';

import { useState } from 'react';
import { Card } from '@/components/ui/Card';

interface Lesson {
    id: string;
    title: string;
    content_type: 'VIDEO' | 'TEXT' | 'FILE';
    content_value: string;
}

interface LessonEditorProps {
    lesson: Lesson;
    onSave: (updatedLesson: Lesson) => void;
    onClose: () => void;
}

export function LessonEditor({ lesson, onSave, onClose }: LessonEditorProps) {
    const [title, setTitle] = useState(lesson.title);
    const [contentType, setContentType] = useState(lesson.content_type);
    const [contentValue, setContentValue] = useState(lesson.content_value);
    const [isSaving, setIsSaving] = useState(false);

    const handleSave = async () => {
        setIsSaving(true);
        try {
            const res = await fetch('/api/instructor/lessons', {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    id: lesson.id,
                    title,
                    content_type: contentType,
                    content_value: contentValue,
                }),
            });

            if (!res.ok) {
                const errorText = await res.text();
                throw new Error(errorText || 'Failed to save lesson');
            }

            const updated = await res.json();
            onSave(updated);
            onClose();
        } catch (error: any) {
            console.error(error);
            alert(`Error saving lesson: ${error.message}`);
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose}></div>
            <Card className="relative w-full max-w-2xl p-8 bg-surface-dark border-border-dark shadow-2xl overflow-y-auto max-h-[90vh]">
                <div className="flex justify-between items-center mb-6">
                    <h3 className="text-xl font-bold">Edit Lesson</h3>
                    <button onClick={onClose} className="text-text-secondary hover:text-white">
                        <span className="material-symbols-outlined">close</span>
                    </button>
                </div>

                <div className="space-y-6">
                    <div>
                        <label className="block text-sm font-bold mb-2">Lesson Title</label>
                        <input
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            className="w-full bg-surface-darker border border-border-dark rounded-lg px-4 py-3 focus:border-primary outline-none transition-colors text-white"
                        />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label className="block text-sm font-bold mb-2">Content Type</label>
                            <select
                                value={contentType}
                                onChange={(e) => setContentType(e.target.value as any)}
                                className="w-full bg-surface-darker border border-border-dark rounded-lg px-4 py-3 focus:border-primary outline-none transition-colors text-white"
                            >
                                <option value="VIDEO">Video (YouTube/Vimeo Link)</option>
                                <option value="TEXT">Article / Text Content</option>
                                <option value="FILE">Downloadable File URL</option>
                            </select>
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-bold mb-2">
                            {contentType === 'VIDEO' ? 'Video URL' : contentType === 'FILE' ? 'File URL' : 'Lesson Content'}
                        </label>
                        {contentType === 'TEXT' ? (
                            <textarea
                                value={contentValue}
                                onChange={(e) => setContentValue(e.target.value)}
                                rows={10}
                                className="w-full bg-surface-darker border border-border-dark rounded-lg px-4 py-3 focus:border-primary outline-none transition-colors text-white resize-none font-mono text-sm"
                                placeholder="Enter lesson content here (Markdown supported)..."
                            ></textarea>
                        ) : (
                            <input
                                value={contentValue}
                                onChange={(e) => setContentValue(e.target.value)}
                                className="w-full bg-surface-darker border border-border-dark rounded-lg px-4 py-3 focus:border-primary outline-none transition-colors text-white"
                                placeholder={contentType === 'VIDEO' ? 'https://youtube.com/watch?v=...' : 'https://example.com/handout.pdf'}
                            />
                        )}
                    </div>

                    <div className="flex justify-end gap-4 pt-4 border-t border-border-dark">
                        <button
                            onClick={onClose}
                            className="px-6 py-2 rounded-lg font-bold text-text-secondary hover:text-white transition-colors"
                        >
                            Cancel
                        </button>
                        <button
                            onClick={handleSave}
                            disabled={isSaving}
                            className="bg-primary hover:bg-primary-hover disabled:bg-primary/50 text-white font-bold px-8 py-2 rounded-lg transition-all"
                        >
                            {isSaving ? 'Saving...' : 'Save Lesson'}
                        </button>
                    </div>
                </div>
            </Card>
        </div>
    );
}
