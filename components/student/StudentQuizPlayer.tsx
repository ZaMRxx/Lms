'use client';

import { useState } from 'react';
import { Card } from '@/components/ui/Card';

interface Question {
    id: string;
    question_text: string;
    options: string[];
    points: number;
}

interface Quiz {
    id: string;
    title: string;
    questions: Question[];
}

interface StudentQuizPlayerProps {
    quiz: Quiz;
    courseId: string;
}

export function StudentQuizPlayer({ quiz, courseId }: StudentQuizPlayerProps) {
    const [answers, setAnswers] = useState<Record<string, string>>({});
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [result, setResult] = useState<{ score: number, passed: boolean } | null>(null);

    const handleOptionSelect = (questionId: string, optionIndex: number) => {
        setAnswers({ ...answers, [questionId]: String(optionIndex) });
    };

    const handleSubmit = async () => {
        if (Object.keys(answers).length < quiz.questions.length) {
            if (!confirm('You have unanswered questions. Submit anyway?')) return;
        }

        setIsSubmitting(true);
        try {
            const res = await fetch(`/api/student/quizzes/${quiz.id}/submit`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ answers }),
            });

            if (!res.ok) throw new Error('Failed to submit');
            const data = await res.json();
            setResult(data);
        } catch (error) {
            console.error(error);
            alert('Error submitting quiz');
        } finally {
            setIsSubmitting(false);
        }
    };

    if (result) {
        return (
            <Card className="p-12 text-center max-w-2xl mx-auto border-2 border-primary/20 shadow-2xl bg-surface-dark/50 backdrop-blur-md">
                <div className={`w-20 h-20 mx-auto rounded-full flex items-center justify-center mb-6 ${result.passed ? 'bg-green-500/20 text-green-500' : 'bg-red-500/20 text-red-500'
                    }`}>
                    <span className="material-symbols-outlined text-4xl">
                        {result.passed ? 'verified' : 'error'}
                    </span>
                </div>
                <h2 className="text-3xl font-black mb-2">{result.passed ? 'Congratulations!' : 'Keep Practicing'}</h2>
                <p className="text-text-secondary mb-8">You scored {result.score}% on the {quiz.title}</p>

                <div className="flex gap-4 justify-center">
                    <a
                        href={`/student/courses/${courseId}`}
                        className="px-8 py-3 rounded-xl bg-surface-dark hover:bg-border-dark font-bold border border-border-dark transition-all"
                    >
                        Back to Course
                    </a>
                    {!result.passed && (
                        <button
                            onClick={() => setResult(null)}
                            className="px-8 py-3 rounded-xl bg-primary hover:bg-primary-hover text-white font-bold transition-all"
                        >
                            Retry Quiz
                        </button>
                    )}
                </div>
            </Card>
        );
    }

    return (
        <div className="max-w-3xl mx-auto space-y-8 pb-12">
            <div className="flex justify-between items-center bg-surface-dark p-6 rounded-xl border border-border-dark">
                <div>
                    <h1 className="text-2xl font-black tracking-tight">{quiz.title}</h1>
                    <p className="text-text-secondary text-sm">{quiz.questions.length} Questions</p>
                </div>
                <div className="text-right">
                    <div className="text-[10px] font-black uppercase tracking-widest text-text-secondary mb-1">Status</div>
                    <div className="flex items-center gap-2 text-primary font-bold">
                        <span className="relative flex h-2 w-2">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
                        </span>
                        In Progress
                    </div>
                </div>
            </div>

            <div className="space-y-6">
                {quiz.questions.map((q, i) => (
                    <Card key={q.id} className="p-8 group hover:border-primary/20 transition-all">
                        <div className="flex gap-4 mb-6">
                            <span className="text-primary font-black opacity-40">0{i + 1}</span>
                            <h3 className="text-xl font-bold leading-tight">{q.question_text}</h3>
                        </div>
                        <div className="grid grid-cols-1 gap-3">
                            {q.options.map((opt, oi) => (
                                <button
                                    key={oi}
                                    onClick={() => handleOptionSelect(q.id, oi)}
                                    className={`w-full text-left p-4 rounded-xl border transition-all flex items-center justify-between group/opt ${answers[q.id] === String(oi)
                                            ? 'bg-primary/10 border-primary shadow-lg shadow-primary/5'
                                            : 'bg-surface-darker border-border-dark hover:border-border-dark hover:bg-surface-dark hover:scale-[1.01]'
                                        }`}
                                >
                                    <span className={`font-medium ${answers[q.id] === String(oi) ? 'text-primary' : 'text-text-secondary group-hover/opt:text-white'}`}>
                                        {opt}
                                    </span>
                                    {answers[q.id] === String(oi) && (
                                        <span className="material-symbols-outlined text-primary text-[18px]">check_circle</span>
                                    )}
                                </button>
                            ))}
                        </div>
                    </Card>
                ))}
            </div>

            <div className="flex justify-between items-center pt-8 border-t border-border-dark">
                <a href={`/student/courses/${courseId}`} className="text-text-secondary font-bold hover:text-white transition-colors">Abort Quiz</a>
                <button
                    onClick={handleSubmit}
                    disabled={isSubmitting}
                    className="bg-primary hover:bg-primary-hover disabled:bg-primary/50 text-white font-black px-12 py-4 rounded-xl transition-all shadow-xl shadow-primary/20"
                >
                    {isSubmitting ? 'Grading...' : 'Finish Assessment'}
                </button>
            </div>
        </div>
    );
}
