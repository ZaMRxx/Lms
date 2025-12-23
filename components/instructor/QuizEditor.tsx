'use client';

import { useState } from 'react';
import { Card } from '@/components/ui/Card';

interface Question {
    id: string;
    question_text: string;
    points: number;
    options: string[]; // Json array
    correct_answer: string; // index as string
}

interface Quiz {
    id: string;
    title: string;
    time_limit: number | null;
    total_score: number;
}

interface QuizEditorProps {
    quiz: Quiz;
    initialQuestions: Question[];
    onClose: () => void;
}

export function QuizEditor({ quiz, initialQuestions, onClose }: QuizEditorProps) {
    const [questions, setQuestions] = useState<Question[]>(initialQuestions);
    const [title, setTitle] = useState(quiz.title);
    const [timeLimit, setTimeLimit] = useState(quiz.time_limit || 30);

    // Question Editor State
    const [isEditingQuestion, setIsEditingQuestion] = useState(false);
    const [editingQuestionId, setEditingQuestionId] = useState<string | null>(null);
    const [questionText, setQuestionText] = useState('');
    const [questionPoints, setQuestionPoints] = useState(10);
    const [questionOptions, setQuestionOptions] = useState<string[]>(['', '', '', '']); // Start with 4 empty options
    const [correctOptionIndex, setCorrectOptionIndex] = useState(0);
    const [isSavingQuestion, setIsSavingQuestion] = useState(false);

    // Filter out empty options before saving
    const getCleanOptions = () => questionOptions.filter(opt => opt.trim() !== '');

    const resetQuestionForm = () => {
        setQuestionText('');
        setQuestionPoints(10);
        setQuestionOptions(['', '', '', '']);
        setCorrectOptionIndex(0);
        setEditingQuestionId(null);
        setIsEditingQuestion(false);
    };

    const openAddQuestion = () => {
        resetQuestionForm();
        setIsEditingQuestion(true);
    };

    const openEditQuestion = (q: Question) => {
        setQuestionText(q.question_text);
        setQuestionPoints(q.points);
        setQuestionOptions([...(q.options || [])]); // Copy options
        setCorrectOptionIndex(parseInt(q.correct_answer) || 0);
        setEditingQuestionId(q.id);
        setIsEditingQuestion(true);
    };

    const saveQuestion = async () => {
        if (!questionText.trim()) {
            alert('Please enter question text');
            return;
        }

        const validOptions = questionOptions.filter(o => o.trim().length > 0);
        if (validOptions.length < 2) {
            alert('Please provide at least 2 valid options');
            return;
        }

        if (correctOptionIndex >= validOptions.length) {
            setCorrectOptionIndex(0); // Reset if out of bounds due to removals
        }

        setIsSavingQuestion(true);
        try {
            const payload = {
                quiz_id: quiz.id,
                question_text: questionText,
                type: 'MCQ',
                options: validOptions,
                correct_answer: correctOptionIndex.toString(),
                points: questionPoints,
                order: questions.length
            };

            let res;
            if (editingQuestionId) {
                // Update existing
                res = await fetch('/api/instructor/quizzes/questions', {
                    method: 'PATCH',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ ...payload, id: editingQuestionId }),
                });
            } else {
                // Create new
                res = await fetch('/api/instructor/quizzes/questions', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(payload),
                });
            }

            if (!res.ok) throw new Error('Failed to save question');
            const savedQuestion = await res.json();

            if (editingQuestionId) {
                setQuestions(questions.map(q => q.id === editingQuestionId ? savedQuestion : q));
            } else {
                setQuestions([...questions, savedQuestion]);
            }

            resetQuestionForm();
        } catch (error) {
            console.error(error);
            alert('Error saving question');
        } finally {
            setIsSavingQuestion(false);
        }
    };

    const deleteQuestion = async (id: string) => {
        if (!confirm('Delete this question?')) return;
        try {
            const res = await fetch(`/api/instructor/quizzes/questions?id=${id}`, { method: 'DELETE' });
            if (!res.ok) throw new Error('Failed to delete question');
            setQuestions(questions.filter(q => q.id !== id));
        } catch (error) {
            console.error(error);
            alert('Error deleting question');
        }
    };

    const updateOption = (index: number, value: string) => {
        const newOptions = [...questionOptions];
        newOptions[index] = value;
        setQuestionOptions(newOptions);
    };

    const addOption = () => {
        setQuestionOptions([...questionOptions, '']);
    };

    const removeOption = (index: number) => {
        if (questionOptions.length <= 2) return; // Maintain min 2 options
        const newOptions = questionOptions.filter((_, i) => i !== index);
        setQuestionOptions(newOptions);
        if (correctOptionIndex === index) setCorrectOptionIndex(0);
        else if (correctOptionIndex > index) setCorrectOptionIndex(correctOptionIndex - 1);
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose}></div>
            <Card className="relative w-full max-w-5xl p-0 bg-surface-dark border-border-dark shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
                {/* Header */}
                <div className="p-6 border-b border-border-dark bg-surface-darker flex justify-between items-center">
                    <div>
                        <h3 className="text-2xl font-bold">Quiz Editor</h3>
                        <p className="text-text-secondary text-sm">{quiz.title}</p>
                    </div>
                    <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-full transition-colors">
                        <span className="material-symbols-outlined">close</span>
                    </button>
                </div>

                <div className="flex-1 overflow-hidden flex flex-col md:flex-row">
                    {/* Left Sidebar: Settings & Question List */}
                    <div className="w-full md:w-1/3 border-r border-border-dark flex flex-col bg-surface-dark overflow-hidden">
                        <div className="p-4 border-b border-border-dark space-y-4">
                            <div>
                                <label className="block text-xs font-bold uppercase text-text-secondary mb-1">Time Limit (mins)</label>
                                <input
                                    type="number"
                                    value={timeLimit}
                                    onChange={(e) => setTimeLimit(parseInt(e.target.value))}
                                    className="w-full bg-surface-darker border border-border-dark rounded p-2 text-sm focus:border-primary outline-none text-white"
                                />
                            </div>
                            <button
                                onClick={openAddQuestion}
                                className="w-full py-2 bg-primary hover:bg-primary-hover text-white rounded-lg font-bold text-sm transition-colors flex items-center justify-center gap-2"
                            >
                                <span className="material-symbols-outlined text-[18px]">add_circle</span>
                                Add Question
                            </button>
                        </div>

                        <div className="flex-1 overflow-y-auto p-2 space-y-2">
                            {questions.length === 0 && (
                                <div className="text-center p-8 text-text-secondary text-sm">
                                    No questions yet. Add one to get started!
                                </div>
                            )}
                            {questions.map((q, i) => (
                                <div
                                    key={q.id}
                                    onClick={() => openEditQuestion(q)}
                                    className={`p-3 rounded-lg border cursor-pointer transition-all hover:bg-surface-darker group ${editingQuestionId === q.id ? 'bg-surface-darker border-primary' : 'bg-transparent border-border-dark'}`}
                                >
                                    <div className="flex justify-between items-start mb-1">
                                        <span className="text-xs font-black text-primary">Q{i + 1}</span>
                                        <div className="flex gap-2">
                                            <span className="text-xs font-bold text-text-secondary">{q.points}pts</span>
                                            <button
                                                onClick={(e) => { e.stopPropagation(); deleteQuestion(q.id); }}
                                                className="text-text-secondary hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                                            >
                                                <span className="material-symbols-outlined text-[16px]">delete</span>
                                            </button>
                                        </div>
                                    </div>
                                    <p className="text-sm line-clamp-2 text-white/90">{q.question_text}</p>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Right Panel: Editor Area */}
                    <div className="flex-1 overflow-y-auto bg-surface-darker/50 p-6">
                        {isEditingQuestion ? (
                            <div className="max-w-2xl mx-auto space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-300">
                                <div className="flex justify-between items-center">
                                    <h4 className="text-xl font-bold">{editingQuestionId ? 'Edit Question' : 'New Question'}</h4>
                                    <div className="flex items-center gap-2">
                                        <span className="text-sm font-bold text-text-secondary">Points:</span>
                                        <input
                                            type="number"
                                            value={questionPoints}
                                            onChange={(e) => setQuestionPoints(parseInt(e.target.value))}
                                            className="w-20 bg-surface-dark border border-border-dark rounded p-2 text-sm focus:border-primary outline-none text-white font-bold text-center"
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-sm font-bold mb-2">Question Text</label>
                                    <textarea
                                        value={questionText}
                                        onChange={(e) => setQuestionText(e.target.value)}
                                        placeholder="Type your question here..."
                                        rows={3}
                                        className="w-full bg-surface-dark border border-border-dark rounded-xl p-4 text-base focus:border-primary outline-none transition-colors text-white resize-none shadow-sm"
                                    />
                                </div>

                                <div className="space-y-3">
                                    <label className="block text-sm font-bold">Answer Options</label>
                                    <p className="text-xs text-text-secondary mb-2">Select the radio button to mark the correct answer.</p>

                                    {questionOptions.map((opt, i) => (
                                        <div key={i} className="flex items-center gap-3 group">
                                            <input
                                                type="radio"
                                                name="correctAnswer"
                                                checked={correctOptionIndex === i}
                                                onChange={() => setCorrectOptionIndex(i)}
                                                className="w-5 h-5 accent-primary cursor-pointer"
                                            />
                                            <div className="flex-1">
                                                <input
                                                    value={opt}
                                                    onChange={(e) => updateOption(i, e.target.value)}
                                                    placeholder={`Option ${i + 1}`}
                                                    className={`w-full bg-surface-dark border rounded-lg px-4 py-3 text-sm focus:border-primary outline-none transition-colors text-white ${correctOptionIndex === i ? 'border-primary/50' : 'border-border-dark'}`}
                                                />
                                            </div>
                                            <button
                                                onClick={() => removeOption(i)}
                                                disabled={questionOptions.length <= 2}
                                                className="p-2 text-text-secondary hover:text-red-500 disabled:opacity-20 disabled:hover:text-text-secondary transition-colors"
                                            >
                                                <span className="material-symbols-outlined text-[20px]">delete</span>
                                            </button>
                                        </div>
                                    ))}

                                    <button
                                        onClick={addOption}
                                        className="mt-2 text-sm font-bold text-primary hover:text-primary-hover flex items-center gap-1"
                                    >
                                        <span className="material-symbols-outlined text-[18px]">add</span>
                                        Add Another Option
                                    </button>
                                </div>

                                <div className="pt-8 flex justify-end gap-3 border-t border-border-dark">
                                    <button
                                        onClick={resetQuestionForm}
                                        className="px-6 py-2 rounded-lg font-bold text-text-secondary hover:text-white transition-colors"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        onClick={saveQuestion}
                                        disabled={isSavingQuestion}
                                        className="bg-primary hover:bg-primary-hover text-white font-bold px-8 py-2 rounded-lg transition-all shadow-lg shadow-primary/20 disabled:opacity-50"
                                    >
                                        {isSavingQuestion ? 'Saving...' : 'Save Question'}
                                    </button>
                                </div>
                            </div>
                        ) : (
                            <div className="h-full flex flex-col items-center justify-center text-text-secondary opacity-50 select-none">
                                <span className="material-symbols-outlined text-6xl mb-4">edit_note</span>
                                <p className="text-lg font-medium">Select a question to edit or create a new one</p>
                            </div>
                        )}
                    </div>
                </div>
            </Card>
        </div>
    );
}
