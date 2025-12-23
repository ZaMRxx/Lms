'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card } from '@/components/ui/Card';

export function CourseCreateForm() {
    const router = useRouter();
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setIsSubmitting(true);
        setError('');

        const formData = new FormData(e.currentTarget);
        const data = Object.fromEntries(formData.entries());

        try {
            const res = await fetch('/api/instructor/courses', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data),
            });

            if (!res.ok) {
                const text = await res.text();
                throw new Error(text || 'Failed to create course');
            }

            const course = await res.json();
            router.push(`/instructor/courses/${course.id}/edit`);
            router.refresh();
        } catch (err: any) {
            setError(err.message);
            setIsSubmitting(false);
        }
    };

    return (
        <Card className="p-8">
            {error && (
                <div className="bg-red-500/10 border border-red-500/20 text-red-500 p-4 rounded-lg text-sm mb-6">
                    {error}
                </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                    <label className="block text-sm font-bold mb-2">Course Title</label>
                    <input
                        name="title"
                        required
                        placeholder="e.g. Introduction to Next.js"
                        className="w-full bg-surface-darker border border-border-dark rounded-lg px-4 py-3 focus:border-primary outline-none transition-colors text-white"
                    />
                    <p className="text-xs text-text-secondary mt-1">What will you teach in this course?</p>
                </div>

                <div>
                    <label className="block text-sm font-bold mb-2">Short Description</label>
                    <textarea
                        name="description"
                        required
                        rows={4}
                        placeholder="Provide a brief overview of the course content and goals..."
                        className="w-full bg-surface-darker border border-border-dark rounded-lg px-4 py-3 focus:border-primary outline-none transition-colors text-white resize-none"
                    ></textarea>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <label className="block text-sm font-bold mb-2">Category</label>
                        <select
                            name="category"
                            className="w-full bg-surface-darker border border-border-dark rounded-lg px-4 py-3 focus:border-primary outline-none transition-colors text-white cursor-pointer"
                        >
                            <option value="Web Development">Web Development</option>
                            <option value="Data Science">Data Science</option>
                            <option value="Business">Business</option>
                            <option value="Design">Design</option>
                            <option value="Marketing">Marketing</option>
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-bold mb-2">Thumbnail URL (Optional)</label>
                        <input
                            name="thumbnail"
                            placeholder="https://example.com/image.jpg"
                            className="w-full bg-surface-darker border border-border-dark rounded-lg px-4 py-3 focus:border-primary outline-none transition-colors text-white"
                        />
                    </div>
                </div>

                <div className="flex justify-end gap-4 pt-4">
                    <button
                        type="button"
                        onClick={() => router.back()}
                        className="px-6 py-2.5 rounded-lg font-bold text-text-secondary hover:text-white transition-colors"
                    >
                        Cancel
                    </button>
                    <button
                        type="submit"
                        disabled={isSubmitting}
                        className="bg-primary hover:bg-primary-hover disabled:bg-primary/50 text-white font-bold px-8 py-2.5 rounded-lg transition-all shadow-lg shadow-primary/20"
                    >
                        {isSubmitting ? 'Creating...' : 'Create Course'}
                    </button>
                </div>
            </form>
        </Card>
    );
}
