'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function RegisterPage() {
    const router = useRouter();
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        confirmPassword: '',
        role: 'STUDENT' as 'INSTRUCTOR' | 'STUDENT',
    });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        if (formData.password !== formData.confirmPassword) {
            setError('Passwords do not match');
            return;
        }

        setLoading(true);

        try {
            const res = await fetch('/api/auth/register', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    name: formData.name,
                    email: formData.email,
                    password: formData.password,
                    role: formData.role,
                }),
            });

            const data = await res.json();

            if (!data.success) {
                setError(data.error?.message || 'Registration failed');
                setLoading(false);
                return;
            }

            // Redirect based on role
            const role = data.data.user.role;
            if (role === 'ADMIN') {
                router.push('/admin');
            } else if (role === 'INSTRUCTOR') {
                router.push('/instructor');
            } else {
                router.push('/student');
            }
        } catch (err) {
            setError('An error occurred. Please try again.');
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center p-4 py-12 bg-background-dark">
            <div className="w-full max-w-md">
                <div className="bg-surface-dark rounded-2xl p-8 border border-border-dark shadow-xl">
                    {/* Header */}
                    <div className="mb-8 text-center">
                        <div className="flex items-center justify-center gap-3 mb-6">
                            <div className="size-12">
                                <img src="/images/logo.png" alt="LearnY Logo" className="w-full h-full object-contain rounded-lg" />
                            </div>
                            <h1 className="text-3xl font-black">LearnY</h1>
                        </div>
                        <h2 className="text-3xl font-black tracking-tighter mb-3">Create account</h2>
                        <p className="text-text-secondary">Join our learning community today. It&apos;s free.</p>
                    </div>

                    {/* Error Message */}
                    {error && (
                        <div className="mb-6 p-4 rounded-lg bg-red-500/10 border border-red-500/20 text-red-500 text-sm">
                            {error}
                        </div>
                    )}

                    {/* Form */}
                    <form onSubmit={handleSubmit} className="flex flex-col gap-5">
                        {/* Name Field */}
                        <div className="flex flex-col gap-2">
                            <label className="text-sm font-semibold flex items-center gap-2" htmlFor="name">
                                <span className="material-symbols-outlined text-sm opacity-70">badge</span>
                                Full Name
                            </label>
                            <input
                                className="w-full h-12 px-4 rounded-lg bg-background-dark border border-border-dark placeholder:text-text-secondary focus:ring-2 focus:ring-primary focus:border-primary transition-all outline-none"
                                id="name"
                                placeholder="e.g. Jane Doe"
                                type="text"
                                value={formData.name}
                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                required
                            />
                        </div>

                        {/* Email Field */}
                        <div className="flex flex-col gap-2">
                            <label className="text-sm font-semibold flex items-center gap-2" htmlFor="email">
                                <span className="material-symbols-outlined text-sm opacity-70">mail</span>
                                Email Address
                            </label>
                            <input
                                className="w-full h-12 px-4 rounded-lg bg-background-dark border border-border-dark placeholder:text-text-secondary focus:ring-2 focus:ring-primary focus:border-primary transition-all outline-none"
                                id="email"
                                placeholder="name@example.com"
                                type="email"
                                value={formData.email}
                                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                required
                            />
                        </div>

                        {/* Password Fields Row */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                            <div className="flex flex-col gap-2">
                                <label className="text-sm font-semibold flex items-center gap-2" htmlFor="password">
                                    <span className="material-symbols-outlined text-sm opacity-70">lock</span>
                                    Password
                                </label>
                                <input
                                    className="w-full h-12 px-4 rounded-lg bg-background-dark border border-border-dark placeholder:text-text-secondary focus:ring-2 focus:ring-primary focus:border-primary transition-all outline-none"
                                    id="password"
                                    placeholder="Min. 8 chars"
                                    type="password"
                                    value={formData.password}
                                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                    required
                                    minLength={8}
                                />
                            </div>
                            <div className="flex flex-col gap-2">
                                <label className="text-sm font-semibold flex items-center gap-2" htmlFor="confirm_password">
                                    <span className="material-symbols-outlined text-sm opacity-70">lock_reset</span>
                                    Confirm
                                </label>
                                <input
                                    className="w-full h-12 px-4 rounded-lg bg-background-dark border border-border-dark placeholder:text-text-secondary focus:ring-2 focus:ring-primary focus:border-primary transition-all outline-none"
                                    id="confirm_password"
                                    placeholder="Confirm"
                                    type="password"
                                    value={formData.confirmPassword}
                                    onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                                    required
                                />
                            </div>
                        </div>

                        {/* Role Selection */}
                        <div className="flex flex-col gap-2">
                            <label className="text-sm font-semibold flex items-center gap-2" htmlFor="role">
                                <span className="material-symbols-outlined text-sm opacity-70">person</span>
                                I am a
                            </label>
                            <select
                                className="w-full h-12 px-4 rounded-lg bg-background-dark border border-border-dark focus:ring-2 focus:ring-primary focus:border-primary transition-all outline-none"
                                id="role"
                                value={formData.role}
                                onChange={(e) => setFormData({ ...formData, role: e.target.value as any })}
                            >
                                <option value="STUDENT">Student</option>
                                <option value="INSTRUCTOR">Instructor</option>
                            </select>
                        </div>

                        {/* Submit Button */}
                        <button
                            className="mt-4 flex w-full cursor-pointer items-center justify-center overflow-hidden rounded-lg h-12 bg-primary hover:bg-primary-hover text-white text-base font-bold leading-normal tracking-[0.015em] transition-colors shadow-lg shadow-primary/20 disabled:opacity-50 disabled:cursor-not-allowed"
                            type="submit"
                            disabled={loading}
                        >
                            {loading ? 'Creating Account...' : 'Create Account'}
                        </button>
                    </form>

                    {/* Footer */}
                    <div className="mt-8 text-center">
                        <p className="text-sm text-text-secondary">
                            Already have an account?{' '}
                            <Link className="font-bold text-primary hover:text-primary-hover transition-colors" href="/login">
                                Log in
                            </Link>
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}
