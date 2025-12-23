'use client';

import { useState } from 'react';
import Link from 'next/link';
import { loginAction } from './actions';

export default function LoginPage() {
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        const formData = new FormData(e.currentTarget);

        try {
            const result = await loginAction(formData);

            if (!result.success) {
                setError(result.error || 'Login failed');
                setLoading(false);
                return;
            }

            if (result.success && result.redirectUrl) {
                console.log('Login successful, redirecting to:', result.redirectUrl);
                window.location.href = result.redirectUrl;
            }
        } catch (error: any) {
            console.error('Login error:', error);
            setError('An error occurred. Please try again.');
            setLoading(false);
        }
    };

    return (
        <div className="relative flex min-h-screen w-full flex-col lg:flex-row">
            {/* Left Side: Branding Panel */}
            <div className="hidden lg:flex relative flex-1 w-full bg-surface-dark items-center justify-center overflow-hidden">
                <div className="absolute inset-0 z-0 h-full w-full bg-cover bg-center opacity-60 mix-blend-overlay" style={{ backgroundImage: "url('https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=1200')" }}></div>
                <div className="absolute inset-0 bg-gradient-to-t from-background-dark/90 via-background-dark/50 to-transparent z-10"></div>

                <div className="relative z-20 flex flex-col items-start justify-end h-full w-full p-16 pb-24 max-w-2xl">
                    <div className="mb-8">
                        <div className="size-16 mb-6">
                            <img src="/images/logo.png" alt="LearnY Logo" className="w-full h-full object-contain rounded-xl" />
                        </div>
                        <h1 className="text-5xl font-black leading-tight tracking-[-0.033em] text-white mb-4">
                            Master your <br />future today.
                        </h1>
                        <p className="text-xl text-text-secondary leading-relaxed max-w-md">
                            Join thousands of students and instructors on the world&apos;s most intuitive learning management platform.
                        </p>
                    </div>


                </div>
            </div>

            {/* Right Side: Login Form */}
            <div className="flex flex-1 flex-col justify-center px-4 py-12 sm:px-6 lg:px-20 xl:px-24 bg-background-light dark:bg-background-dark">
                <div className="mx-auto w-full max-w-sm lg:w-[420px]">
                    {/* Mobile Branding */}
                    <div className="lg:hidden flex items-center gap-3 mb-10">
                        <div className="size-10">
                            <img src="/images/logo.png" alt="LearnY Logo" className="w-full h-full object-contain" />
                        </div>
                        <span className="text-xl font-black tracking-tight">LearnY</span>
                    </div>

                    {/* Header */}
                    <div className="flex flex-col gap-2 mb-10">
                        <h2 className="text-3xl md:text-4xl font-black leading-tight tracking-[-0.033em]">
                            Welcome back
                        </h2>
                        <p className="text-text-secondary text-base font-normal">
                            Please enter your details to sign in.
                        </p>
                    </div>

                    {/* Error Message */}
                    {error && (
                        <div className="mb-6 p-4 rounded-lg bg-red-500/10 border border-red-500/20 text-red-500 text-sm">
                            {error}
                        </div>
                    )}

                    {/* Form */}
                    <form onSubmit={handleSubmit} className="flex flex-col gap-5">
                        {/* Email Field */}
                        <div className="flex flex-col gap-2">
                            <label className="text-sm font-medium leading-normal" htmlFor="email">
                                Email Address
                            </label>
                            <input
                                className="form-input flex w-full resize-none overflow-hidden rounded-lg focus:outline-0 focus:ring-2 focus:ring-primary/50 border border-border-dark bg-surface-dark h-14 placeholder:text-text-secondary p-[15px] text-base font-normal leading-normal transition-all duration-200"
                                id="email"
                                name="email"
                                placeholder="name@company.com"
                                type="email"
                                required
                            />
                        </div>

                        {/* Password Field */}
                        <div className="flex flex-col gap-2">
                            <label className="text-sm font-medium leading-normal" htmlFor="password">
                                Password
                            </label>
                            <input
                                className="form-input flex w-full resize-none overflow-hidden rounded-lg focus:outline-0 focus:ring-2 focus:ring-primary/50 border border-border-dark bg-surface-dark h-14 placeholder:text-text-secondary p-[15px] text-base font-normal leading-normal transition-all duration-200"
                                id="password"
                                name="password"
                                placeholder="Enter your password"
                                type="password"
                                required
                            />
                        </div>

                        {/* Remember Me & Forgot Password */}
                        <div className="flex items-center justify-between">
                            <div className="flex items-center">
                                <input
                                    className="h-4 w-4 rounded border-border-dark bg-surface-dark text-primary focus:ring-primary/50 focus:ring-offset-0"
                                    id="remember-me"
                                    name="remember-me"
                                    type="checkbox"
                                />
                                <label className="ml-2 block text-sm text-text-secondary" htmlFor="remember-me">
                                    Remember me
                                </label>
                            </div>
                            <div className="text-sm">
                                <Link className="font-medium text-primary hover:text-primary-hover transition-colors" href="#">
                                    Forgot password?
                                </Link>
                            </div>
                        </div>

                        {/* Submit Button */}
                        <button
                            className="flex w-full cursor-pointer items-center justify-center overflow-hidden rounded-lg h-12 px-5 bg-primary hover:bg-primary-hover text-white text-base font-bold leading-normal tracking-[0.015em] transition-all duration-200 shadow-lg shadow-primary/20 disabled:opacity-50 disabled:cursor-not-allowed"
                            type="submit"
                            disabled={loading}
                        >
                            <span className="truncate">{loading ? 'Signing in...' : 'Sign In'}</span>
                        </button>
                    </form>

                    {/* Registration Link */}
                    <div className="mt-8 text-center">
                        <p className="text-sm text-text-secondary">
                            Don&apos;t have an account?{' '}
                            <Link className="font-semibold text-primary hover:text-primary-hover transition-colors" href="/register">
                                Sign up for free
                            </Link>
                        </p>
                    </div>


                </div>
            </div>
        </div>
    );
}
