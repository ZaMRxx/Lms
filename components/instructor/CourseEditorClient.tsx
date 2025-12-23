'use client';

import { useState } from 'react';
import { Card } from '@/components/ui/Card';
import { LessonEditor } from './LessonEditor';
import { QuizEditor } from './QuizEditor';

interface Lesson {
    id: string;
    title: string;
    content_type: 'VIDEO' | 'TEXT' | 'FILE';
    content_value: string;
    order: number;
    quizzes: Quiz[];
}

interface Quiz {
    id: string;
    title: string;
    time_limit: number | null;
    total_score: number;
    questions?: any[];
}

interface Module {
    id: string;
    title: string;
    order: number;
    lessons: Lesson[];
}

interface Course {
    id: string;
    title: string;
    description: string;
    status: 'DRAFT' | 'PUBLISHED' | 'ARCHIVED';
    modules: Module[];
}

interface CourseEditorClientProps {
    initialCourse: Course;
}

export function CourseEditorClient({ initialCourse }: CourseEditorClientProps) {
    const [course, setCourse] = useState<Course>(initialCourse);
    const [editingLesson, setEditingLesson] = useState<Lesson | null>(null);
    const [editingQuiz, setEditingQuiz] = useState<Quiz | null>(null);
    const [isSaving, setIsSaving] = useState(false);

    // Add Module State
    const [isAddingModule, setIsAddingModule] = useState(false);
    const [newModuleTitle, setNewModuleTitle] = useState('');
    const [isCreatingModule, setIsCreatingModule] = useState(false);

    // Edit Course State
    const [isEditingCourse, setIsEditingCourse] = useState(false);
    const [editCourseTitle, setEditCourseTitle] = useState(course.title);
    const [editCourseDescription, setEditCourseDescription] = useState(course.description);
    const [isUpdatingCourse, setIsUpdatingCourse] = useState(false);

    // Delete Course State
    const [isDeletingCourse, setIsDeletingCourse] = useState(false);

    // Edit Module State
    const [isEditingModule, setIsEditingModule] = useState(false);
    const [editModuleId, setEditModuleId] = useState<string | null>(null);
    const [editModuleTitle, setEditModuleTitle] = useState('');
    const [isUpdatingModule, setIsUpdatingModule] = useState(false);

    // Delete Module State
    // Delete Module State
    const [isDeletingModule, setIsDeletingModule] = useState(false);
    const [deleteModuleId, setDeleteModuleId] = useState<string | null>(null);

    // Edit Lesson State
    const [isEditingLessonTitle, setIsEditingLessonTitle] = useState(false);
    const [editLessonId, setEditLessonId] = useState<string | null>(null);
    const [editLessonTitle, setEditLessonTitle] = useState('');
    const [isUpdatingLesson, setIsUpdatingLesson] = useState(false);

    // Delete Lesson State
    const [isDeletingLesson, setIsDeletingLesson] = useState(false);
    const [deleteLessonId, setDeleteLessonId] = useState<string | null>(null);

    // Add Quiz State
    const [isAddingQuiz, setIsAddingQuiz] = useState(false);
    const [newQuizTitle, setNewQuizTitle] = useState('');
    const [targetLessonIdForQuiz, setTargetLessonIdForQuiz] = useState<string | null>(null);
    const [isCreatingQuiz, setIsCreatingQuiz] = useState(false);

    // Delete Quiz State
    const [isDeletingQuiz, setIsDeletingQuiz] = useState(false);
    const [deleteQuizId, setDeleteQuizId] = useState<string | null>(null);

    const handleUpdateModule = async () => {
        if (!editModuleTitle.trim() || !editModuleId) return;
        setIsUpdatingModule(true);
        try {
            const res = await fetch('/api/instructor/modules', {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ id: editModuleId, title: editModuleTitle }),
            });

            if (!res.ok) throw new Error('Failed to update module');

            const updated = await res.json();
            setCourse({
                ...course,
                modules: course.modules.map(m => m.id === editModuleId ? { ...m, title: updated.title } : m)
            });
            setIsEditingModule(false);
            setEditModuleId(null);
            setEditModuleTitle('');
        } catch (error) {
            console.error(error);
            alert('Error updating module');
        } finally {
            setIsUpdatingModule(false);
        }
    };

    const handleDeleteModule = async (moduleId: string) => {
        if (!confirm('Are you sure you want to delete this module and its content? This action cannot be undone.')) return;
        setIsDeletingModule(true);
        setDeleteModuleId(moduleId);
        try {
            const res = await fetch(`/api/instructor/modules?id=${moduleId}`, {
                method: 'DELETE',
            });

            if (!res.ok) throw new Error('Failed to delete module');

            setCourse({
                ...course,
                modules: course.modules.filter(m => m.id !== moduleId)
            });
        } catch (error) {
            console.error(error);
            alert('Error deleting module');
        } finally {
            setIsDeletingModule(false);
            setDeleteModuleId(null);
        }
    };

    const handleUpdateCourseDetails = async () => {
        if (!editCourseTitle.trim()) return;
        setIsUpdatingCourse(true);
        try {
            const res = await fetch(`/api/instructor/courses/${course.id}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    title: editCourseTitle,
                    description: editCourseDescription
                }),
            });

            if (!res.ok) throw new Error('Failed to update course');

            const updated = await res.json();
            setCourse({ ...course, title: updated.title, description: updated.description });
            setIsEditingCourse(false);
        } catch (error) {
            console.error(error);
            alert('Error updating course details');
        } finally {
            setIsUpdatingCourse(false);
        }
    };

    const handleDeleteCourse = async () => {
        if (!confirm('Are you sure you want to delete this course? This action cannot be undone.')) return;
        setIsDeletingCourse(true);
        try {
            const res = await fetch(`/api/instructor/courses/${course.id}`, {
                method: 'DELETE',
            });

            if (!res.ok) throw new Error('Failed to delete course');

            window.location.href = '/instructor/courses';
        } catch (error) {
            console.error(error);
            alert('Error deleting course');
            setIsDeletingCourse(false);
        }
    };

    const handleCreateModule = async () => {
        if (!newModuleTitle.trim()) return;
        setIsCreatingModule(true);
        try {
            const res = await fetch('/api/instructor/modules', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ title: newModuleTitle, course_id: course.id, order: course.modules.length }),
            });
            if (!res.ok) throw new Error('Failed to create module');
            const newModule = await res.json();
            setCourse({ ...course, modules: [...course.modules, { ...newModule, lessons: [] }] });
            setIsAddingModule(false);
            setNewModuleTitle('');
        } catch (error) { console.error(error); alert('Error adding module'); }
        finally { setIsCreatingModule(false); }
    };

    // Add Lesson State
    const [isAddingLesson, setIsAddingLesson] = useState(false);
    const [newLessonTitle, setNewLessonTitle] = useState('');
    const [targetModuleId, setTargetModuleId] = useState<string | null>(null);
    const [isCreatingLesson, setIsCreatingLesson] = useState(false);

    const handleCreateLesson = async () => {
        if (!newLessonTitle.trim() || !targetModuleId) return;
        setIsCreatingLesson(true);
        try {
            const res = await fetch('/api/instructor/lessons', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    title: newLessonTitle,
                    module_id: targetModuleId,
                    content_type: 'TEXT',
                    content_value: '',
                    order: course.modules.find(m => m.id === targetModuleId)?.lessons.length || 0
                }),
            });
            if (!res.ok) throw new Error('Failed to create lesson');
            const newLesson = await res.json();
            setCourse({
                ...course,
                modules: course.modules.map(m => m.id === targetModuleId ? { ...m, lessons: [...m.lessons, { ...newLesson, quizzes: [] }] } : m)
            });
            setIsAddingLesson(false);
            setNewLessonTitle('');
            setTargetModuleId(null);
        } catch (error) { console.error(error); alert('Error adding lesson'); }
        finally { setIsCreatingLesson(false); }
    };

    const addLesson = async (moduleId: string) => {
        const title = prompt('Enter lesson title:');
        if (!title) return;
        try {
            const res = await fetch('/api/instructor/lessons', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    title,
                    module_id: moduleId,
                    content_type: 'TEXT',
                    content_value: '',
                    order: course.modules.find(m => m.id === moduleId)?.lessons.length || 0
                }),
            });
            if (!res.ok) throw new Error('Failed to create lesson');
            const newLesson = await res.json();
            setCourse({
                ...course,
                modules: course.modules.map(m => m.id === moduleId ? { ...m, lessons: [...m.lessons, { ...newLesson, quizzes: [] }] } : m)
            });
        } catch (error) { console.error(error); alert('Error adding lesson'); }
    };

    const handleUpdateLessonTitle = async () => {
        if (!editLessonTitle.trim() || !editLessonId) return;
        setIsUpdatingLesson(true);
        try {
            const res = await fetch('/api/instructor/lessons', {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ id: editLessonId, title: editLessonTitle }),
            });

            if (!res.ok) throw new Error('Failed to update lesson');

            const updated = await res.json();
            setCourse({
                ...course,
                modules: course.modules.map(m => ({
                    ...m,
                    lessons: m.lessons.map(l => l.id === editLessonId ? { ...l, title: updated.title } : l)
                }))
            });
            setIsEditingLessonTitle(false);
            setEditLessonId(null);
            setEditLessonTitle('');
        } catch (error) {
            console.error(error);
            alert('Error updating lesson');
        } finally {
            setIsUpdatingLesson(false);
        }
    };

    const handleDeleteLesson = async (lessonId: string) => {
        if (!confirm('Are you sure you want to delete this lesson? This action cannot be undone.')) return;
        setIsDeletingLesson(true);
        setDeleteLessonId(lessonId);
        try {
            const res = await fetch(`/api/instructor/lessons?id=${lessonId}`, {
                method: 'DELETE',
            });

            if (!res.ok) throw new Error('Failed to delete lesson');

            setCourse({
                ...course,
                modules: course.modules.map(m => ({
                    ...m,
                    lessons: m.lessons.filter(l => l.id !== lessonId)
                }))
            });
        } catch (error) {
            console.error(error);
            alert('Error deleting lesson');
        } finally {
            setIsDeletingLesson(false);
            setDeleteLessonId(null);
        }
    };

    const handleCreateQuiz = async () => {
        if (!newQuizTitle.trim() || !targetLessonIdForQuiz) return;
        setIsCreatingQuiz(true);
        try {
            const res = await fetch('/api/instructor/quizzes', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ title: newQuizTitle, lesson_id: targetLessonIdForQuiz }),
            });
            if (!res.ok) throw new Error('Failed to create quiz');
            const newQuiz = await res.json();
            setCourse({
                ...course,
                modules: course.modules.map(m => ({
                    ...m,
                    lessons: m.lessons.map(l => l.id === targetLessonIdForQuiz ? { ...l, quizzes: [...(l.quizzes || []), newQuiz] } : l)
                }))
            });
            setIsAddingQuiz(false);
            setNewQuizTitle('');
            setTargetLessonIdForQuiz(null);
        } catch (error) { console.error(error); alert('Error adding quiz'); }
        finally { setIsCreatingQuiz(false); }
    };

    const handleDeleteQuiz = async (quizId: string, lessonId: string) => {
        if (!confirm('Are you sure you want to delete this quiz?')) return;
        setIsDeletingQuiz(true);
        setDeleteQuizId(quizId);
        try {
            const res = await fetch(`/api/instructor/quizzes?id=${quizId}`, {
                method: 'DELETE',
            });

            if (!res.ok) throw new Error('Failed to delete quiz');

            setCourse({
                ...course,
                modules: course.modules.map(m => ({
                    ...m,
                    lessons: m.lessons.map(l => l.id === lessonId ? { ...l, quizzes: l.quizzes.filter(q => q.id !== quizId) } : l)
                }))
            });
        } catch (error) {
            console.error(error);
            alert('Error deleting quiz');
        } finally {
            setIsDeletingQuiz(false);
            setDeleteQuizId(null);
        }
    };

    const updateCourseStatus = async (status: 'DRAFT' | 'PUBLISHED') => {
        setIsSaving(true);
        try {
            const res = await fetch(`/api/instructor/courses/${course.id}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ status }),
            });
            if (!res.ok) throw new Error('Failed to update status');
            const updated = await res.json();
            setCourse({ ...course, status: updated.status });
        } catch (error) { console.error(error); alert('Error updating course status'); }
        finally { setIsSaving(false); }
    };

    return (
        <div className="flex-1 overflow-y-auto p-4 lg:p-8">
            <div className="max-w-5xl mx-auto flex flex-col gap-8">
                {/* Editor Header */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-surface-dark p-6 rounded-xl border border-border-dark shadow-xl">
                    <div>
                        <div className="flex items-center gap-3 mb-1">
                            <h1 className="text-2xl font-black tracking-tight">{course.title}</h1>
                            <span className={`px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-widest ${course.status === 'PUBLISHED' ? 'bg-green-500/10 text-green-500' : 'bg-amber-500/10 text-amber-500'
                                }`}>
                                {course.status}
                            </span>
                        </div>
                        <p className="text-text-secondary text-sm">{course.description ? course.description.slice(0, 100) + (course.description.length > 100 ? '...' : '') : 'No description provided'}</p>
                    </div>
                    <div className="flex gap-2">
                        <button
                            onClick={() => setIsEditingCourse(true)}
                            className="p-2 rounded-lg bg-surface-darker hover:bg-border-dark border border-border-dark text-text-secondary transition-colors"
                            title="Edit Course Details"
                        >
                            <span className="material-symbols-outlined">edit</span>
                        </button>
                        <button
                            onClick={handleDeleteCourse}
                            disabled={isDeletingCourse}
                            className="p-2 rounded-lg bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 text-red-500 transition-colors"
                            title="Delete Course"
                        >
                            <span className="material-symbols-outlined">delete</span>
                        </button>
                        <button
                            onClick={() => updateCourseStatus(course.status === 'PUBLISHED' ? 'DRAFT' : 'PUBLISHED')}
                            disabled={isSaving}
                            className={`px-6 py-2 rounded-lg font-bold text-sm transition-colors shadow-lg ${course.status === 'PUBLISHED' ? 'bg-amber-500/10 text-amber-500 hover:bg-amber-500/20' : 'bg-primary hover:bg-primary-hover text-white'
                                }`}
                        >
                            {isSaving ? 'Processing...' : course.status === 'PUBLISHED' ? 'Unpublish' : 'Publish Course'}
                        </button>
                    </div>
                </div>

                {/* Curriculum */}
                <div className="flex flex-col gap-4">
                    <div className="flex items-center justify-between">
                        <h2 className="text-xl font-bold">Curriculum Builder</h2>
                        <button
                            onClick={() => setIsAddingModule(true)}
                            className="bg-primary/10 hover:bg-primary/20 text-primary border border-primary/20 px-4 py-2 rounded-lg font-bold text-sm transition-all flex items-center gap-2"
                        >
                            <span className="material-symbols-outlined text-[18px]">add</span>
                            Add Module
                        </button>
                    </div>

                    <div className="flex flex-col gap-6">
                        {course.modules.map((module) => (
                            <Card key={module.id} className="overflow-hidden">
                                <div className="bg-surface-darker/50 p-4 border-b border-border-dark flex justify-between items-center group/module">
                                    <h3 className="font-bold flex items-center gap-2">
                                        <span className="text-primary text-[10px] uppercase font-black opacity-50">Module</span>
                                        {module.title}
                                    </h3>
                                    <div className="flex gap-2 opacity-0 group-hover/module:opacity-100 transition-opacity">
                                        <button
                                            onClick={() => {
                                                setEditModuleId(module.id);
                                                setEditModuleTitle(module.title);
                                                setIsEditingModule(true);
                                            }}
                                            className="p-1 rounded hover:bg-surface-dark text-text-secondary hover:text-white transition-colors"
                                            title="Edit Module"
                                        >
                                            <span className="material-symbols-outlined text-[18px]">edit</span>
                                        </button>
                                        <button
                                            onClick={() => handleDeleteModule(module.id)}
                                            disabled={isDeletingModule && deleteModuleId === module.id}
                                            className="p-1 rounded hover:bg-red-500/10 text-text-secondary hover:text-red-500 transition-colors"
                                            title="Delete Module"
                                        >
                                            <span className="material-symbols-outlined text-[18px]">{isDeletingModule && deleteModuleId === module.id ? 'autorenew' : 'delete'}</span>
                                        </button>
                                    </div>
                                </div>
                                <div className="p-4 space-y-4">
                                    {module.lessons.map(lesson => (
                                        <div key={lesson.id} className="space-y-2">
                                            <div className="flex items-center justify-between p-3 rounded-lg bg-surface-darker border border-border-dark group">
                                                <div className="flex items-center gap-3 cursor-pointer flex-1" onClick={() => setEditingLesson(lesson)}>
                                                    <span className="material-symbols-outlined text-text-secondary text-[20px]">
                                                        {lesson.content_type === 'VIDEO' ? 'movie' : 'description'}
                                                    </span>
                                                    <span className="text-sm font-medium">{lesson.title}</span>
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    <button
                                                        onClick={() => {
                                                            setTargetLessonIdForQuiz(lesson.id);
                                                            setIsAddingQuiz(true);
                                                        }}
                                                        className="text-[10px] font-black uppercase text-amber-500 hover:text-amber-400 opacity-0 group-hover:opacity-100 transition-opacity"
                                                    >
                                                        + Add Quiz
                                                    </button>
                                                    <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                                        <button
                                                            onClick={() => {
                                                                setEditLessonId(lesson.id);
                                                                setEditLessonTitle(lesson.title);
                                                                setIsEditingLessonTitle(true);
                                                            }}
                                                            className="p-1 text-text-secondary hover:text-white"
                                                            title="Rename Lesson"
                                                        >
                                                            <span className="material-symbols-outlined text-[18px]">edit</span>
                                                        </button>
                                                        <button
                                                            onClick={() => handleDeleteLesson(lesson.id)}
                                                            disabled={isDeletingLesson && deleteLessonId === lesson.id}
                                                            className="p-1 text-text-secondary hover:text-red-500"
                                                            title="Delete Lesson"
                                                        >
                                                            <span className="material-symbols-outlined text-[18px]">{isDeletingLesson && deleteLessonId === lesson.id ? 'autorenew' : 'delete'}</span>
                                                        </button>
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Quizzes under lesson */}
                                            {lesson.quizzes?.map(quiz => (
                                                <div key={quiz.id} className="ml-8 flex items-center justify-between p-2 rounded-lg bg-amber-500/5 border border-amber-500/10 cursor-pointer hover:border-amber-500/30 transition-all group/quiz" onClick={() => setEditingQuiz(quiz)}>
                                                    <div className="flex items-center gap-2">
                                                        <span className="material-symbols-outlined text-amber-500 text-[18px]">assignment</span>
                                                        <span className="text-xs font-bold text-amber-500/80">{quiz.title}</span>
                                                    </div>
                                                    <button
                                                        onClick={(e) => { e.stopPropagation(); handleDeleteQuiz(quiz.id, lesson.id); }}
                                                        disabled={isDeletingQuiz && deleteQuizId === quiz.id}
                                                        className="p-1 text-text-secondary hover:text-red-500 opacity-0 group-hover/quiz:opacity-100 transition-opacity"
                                                        title="Delete Quiz"
                                                    >
                                                        <span className="material-symbols-outlined text-[16px]">{isDeletingQuiz && deleteQuizId === quiz.id ? 'autorenew' : 'delete'}</span>
                                                    </button>
                                                </div>
                                            ))}
                                        </div>
                                    ))}
                                    <button
                                        onClick={() => {
                                            setTargetModuleId(module.id);
                                            setIsAddingLesson(true);
                                        }}
                                        className="w-full py-2 rounded-lg border-2 border-dashed border-border-dark text-[10px] font-black uppercase text-text-secondary hover:text-primary hover:border-primary/50 transition-all"
                                    >
                                        + Add Lesson
                                    </button>
                                </div>
                            </Card>
                        ))}
                    </div>
                </div>

                {editingLesson && (
                    <LessonEditor
                        lesson={editingLesson}
                        onClose={() => setEditingLesson(null)}
                        onSave={(updated) => setCourse({
                            ...course,
                            modules: course.modules.map(m => ({
                                ...m,
                                lessons: m.lessons.map(l => l.id === updated.id ? { ...l, ...updated } : l)
                            }))
                        })}
                    />
                )}

                {editingQuiz && (
                    <QuizEditor
                        quiz={editingQuiz}
                        initialQuestions={editingQuiz.questions || []}
                        onClose={() => setEditingQuiz(null)}
                    />
                )}
            </div>

            {/* Add Module Modal */}
            {isAddingModule && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setIsAddingModule(false)}></div>
                    <Card className="relative w-full max-w-md p-6 bg-surface-dark border-border-dark shadow-2xl">
                        <h3 className="text-xl font-bold mb-4">Add New Module</h3>
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-bold mb-2">Module Title</label>
                                <input
                                    autoFocus
                                    value={newModuleTitle}
                                    onChange={(e) => setNewModuleTitle(e.target.value)}
                                    placeholder="e.g. Introduction to React"
                                    className="w-full bg-surface-darker border border-border-dark rounded-lg px-4 py-3 focus:border-primary outline-none transition-colors text-white"
                                    onKeyDown={(e) => e.key === 'Enter' && handleCreateModule()}
                                />
                            </div>
                            <div className="flex justify-end gap-3 pt-2">
                                <button
                                    onClick={() => setIsAddingModule(false)}
                                    className="px-4 py-2 rounded-lg font-bold text-text-secondary hover:text-white transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={handleCreateModule}
                                    disabled={isCreatingModule || !newModuleTitle.trim()}
                                    className="bg-primary hover:bg-primary-hover disabled:bg-primary/50 disabled:cursor-not-allowed text-white font-bold px-6 py-2 rounded-lg transition-all"
                                >
                                    {isCreatingModule ? 'Creating...' : 'Create Module'}
                                </button>
                            </div>
                        </div>
                    </Card>
                </div>
            )}

            {/* Edit Course Modal */}
            {isEditingCourse && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setIsEditingCourse(false)}></div>
                    <Card className="relative w-full max-w-lg p-6 bg-surface-dark border-border-dark shadow-2xl">
                        <h3 className="text-xl font-bold mb-4">Edit Course Details</h3>
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-bold mb-2">Course Title</label>
                                <input
                                    value={editCourseTitle}
                                    onChange={(e) => setEditCourseTitle(e.target.value)}
                                    placeholder="Enter course title"
                                    className="w-full bg-surface-darker border border-border-dark rounded-lg px-4 py-3 focus:border-primary outline-none transition-colors text-white"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-bold mb-2">Description</label>
                                <textarea
                                    value={editCourseDescription}
                                    onChange={(e) => setEditCourseDescription(e.target.value)}
                                    placeholder="Enter course description"
                                    rows={4}
                                    className="w-full bg-surface-darker border border-border-dark rounded-lg px-4 py-3 focus:border-primary outline-none transition-colors text-white resize-none"
                                />
                            </div>
                            <div className="flex justify-end gap-3 pt-2">
                                <button
                                    onClick={() => setIsEditingCourse(false)}
                                    className="px-4 py-2 rounded-lg font-bold text-text-secondary hover:text-white transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={handleUpdateCourseDetails}
                                    disabled={isUpdatingCourse || !editCourseTitle.trim()}
                                    className="bg-primary hover:bg-primary-hover disabled:bg-primary/50 disabled:cursor-not-allowed text-white font-bold px-6 py-2 rounded-lg transition-all"
                                >
                                    {isUpdatingCourse ? 'Saving...' : 'Save Changes'}
                                </button>
                            </div>
                        </div>
                    </Card>
                </div>
            )}

            {/* Add Lesson Modal */}
            {isAddingLesson && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setIsAddingLesson(false)}></div>
                    <Card className="relative w-full max-w-md p-6 bg-surface-dark border-border-dark shadow-2xl">
                        <h3 className="text-xl font-bold mb-4">Add New Lesson</h3>
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-bold mb-2">Lesson Title</label>
                                <input
                                    autoFocus
                                    value={newLessonTitle}
                                    onChange={(e) => setNewLessonTitle(e.target.value)}
                                    placeholder="e.g. React Components"
                                    className="w-full bg-surface-darker border border-border-dark rounded-lg px-4 py-3 focus:border-primary outline-none transition-colors text-white"
                                    onKeyDown={(e) => e.key === 'Enter' && handleCreateLesson()}
                                />
                            </div>
                            <div className="flex justify-end gap-3 pt-2">
                                <button
                                    onClick={() => setIsAddingLesson(false)}
                                    className="px-4 py-2 rounded-lg font-bold text-text-secondary hover:text-white transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={handleCreateLesson}
                                    disabled={isCreatingLesson || !newLessonTitle.trim()}
                                    className="bg-primary hover:bg-primary-hover disabled:bg-primary/50 disabled:cursor-not-allowed text-white font-bold px-6 py-2 rounded-lg transition-all"
                                >
                                    {isCreatingLesson ? 'Creating...' : 'Create Lesson'}
                                </button>
                            </div>
                        </div>
                    </Card>
                </div>
            )}

            {/* Edit Module Modal */}
            {isEditingModule && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setIsEditingModule(false)}></div>
                    <Card className="relative w-full max-w-md p-6 bg-surface-dark border-border-dark shadow-2xl">
                        <h3 className="text-xl font-bold mb-4">Edit Module</h3>
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-bold mb-2">Module Title</label>
                                <input
                                    autoFocus
                                    value={editModuleTitle}
                                    onChange={(e) => setEditModuleTitle(e.target.value)}
                                    placeholder="Enter module title"
                                    className="w-full bg-surface-darker border border-border-dark rounded-lg px-4 py-3 focus:border-primary outline-none transition-colors text-white"
                                    onKeyDown={(e) => e.key === 'Enter' && handleUpdateModule()}
                                />
                            </div>
                            <div className="flex justify-end gap-3 pt-2">
                                <button
                                    onClick={() => setIsEditingModule(false)}
                                    className="px-4 py-2 rounded-lg font-bold text-text-secondary hover:text-white transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={handleUpdateModule}
                                    disabled={isUpdatingModule || !editModuleTitle.trim()}
                                    className="bg-primary hover:bg-primary-hover disabled:bg-primary/50 disabled:cursor-not-allowed text-white font-bold px-6 py-2 rounded-lg transition-all"
                                >
                                    {isUpdatingModule ? 'Saving...' : 'Save Module'}
                                </button>
                            </div>
                        </div>
                    </Card>
                </div>
            )}

            {/* Add Quiz Modal */}
            {isAddingQuiz && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setIsAddingQuiz(false)}></div>
                    <Card className="relative w-full max-w-md p-6 bg-surface-dark border-border-dark shadow-2xl">
                        <h3 className="text-xl font-bold mb-4">Add New Quiz</h3>
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-bold mb-2">Quiz Title</label>
                                <input
                                    autoFocus
                                    value={newQuizTitle}
                                    onChange={(e) => setNewQuizTitle(e.target.value)}
                                    placeholder="e.g. Unit 1 Quiz"
                                    className="w-full bg-surface-darker border border-border-dark rounded-lg px-4 py-3 focus:border-primary outline-none transition-colors text-white"
                                    onKeyDown={(e) => e.key === 'Enter' && handleCreateQuiz()}
                                />
                            </div>
                            <div className="flex justify-end gap-3 pt-2">
                                <button
                                    onClick={() => setIsAddingQuiz(false)}
                                    className="px-4 py-2 rounded-lg font-bold text-text-secondary hover:text-white transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={handleCreateQuiz}
                                    disabled={isCreatingQuiz || !newQuizTitle.trim()}
                                    className="bg-primary hover:bg-primary-hover disabled:bg-primary/50 disabled:cursor-not-allowed text-white font-bold px-6 py-2 rounded-lg transition-all"
                                >
                                    {isCreatingQuiz ? 'Creating...' : 'Create Quiz'}
                                </button>
                            </div>
                        </div>
                    </Card>
                </div>
            )}

            {/* Edit Lesson Title Modal */}
            {isEditingLessonTitle && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setIsEditingLessonTitle(false)}></div>
                    <Card className="relative w-full max-w-md p-6 bg-surface-dark border-border-dark shadow-2xl">
                        <h3 className="text-xl font-bold mb-4">Edit Lesson Title</h3>
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-bold mb-2">Lesson Title</label>
                                <input
                                    autoFocus
                                    value={editLessonTitle}
                                    onChange={(e) => setEditLessonTitle(e.target.value)}
                                    placeholder="Enter lesson title"
                                    className="w-full bg-surface-darker border border-border-dark rounded-lg px-4 py-3 focus:border-primary outline-none transition-colors text-white"
                                    onKeyDown={(e) => e.key === 'Enter' && handleUpdateLessonTitle()}
                                />
                            </div>
                            <div className="flex justify-end gap-3 pt-2">
                                <button
                                    onClick={() => setIsEditingLessonTitle(false)}
                                    className="px-4 py-2 rounded-lg font-bold text-text-secondary hover:text-white transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={handleUpdateLessonTitle}
                                    disabled={isUpdatingLesson || !editLessonTitle.trim()}
                                    className="bg-primary hover:bg-primary-hover disabled:bg-primary/50 disabled:cursor-not-allowed text-white font-bold px-6 py-2 rounded-lg transition-all"
                                >
                                    {isUpdatingLesson ? 'Saving...' : 'Save Title'}
                                </button>
                            </div>
                        </div>
                    </Card>
                </div>
            )}
        </div>
    );
}
