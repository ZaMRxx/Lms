'use client';

import { useState } from 'react';
import { Card } from '@/components/ui/Card';
import { useRouter } from 'next/navigation';

interface User {
    id: string;
    name: string;
    email: string;
    avatar?: string | null;
    role: string;
}

export function SettingsClient({ user }: { user: User }) {
    const router = useRouter();
    const [name, setName] = useState(user.name);
    const [email, setEmail] = useState(user.email);
    const [avatarFile, setAvatarFile] = useState<File | null>(null);
    const [avatarPreview, setAvatarPreview] = useState<string | null>(user.avatar || null);
    const [isSaving, setIsSaving] = useState(false);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setAvatarFile(file);
            const reader = new FileReader();
            reader.onloadend = () => {
                setAvatarPreview(reader.result as string);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSaving(true);

        const formData = new FormData();
        formData.append('name', name);
        formData.append('email', email);
        if (avatarFile) {
            formData.append('avatar', avatarFile);
        } else if (user.avatar && !avatarPreview) {
            // User had an avatar but removed it in preview
            formData.append('delete_avatar', 'true');
        }

        try {
            const res = await fetch('/api/user/profile', {
                method: 'PATCH',
                body: formData,
            });

            if (!res.ok) throw new Error('Failed to update profile');

            alert('Profile updated successfully!');
            router.refresh();
        } catch (error) {
            console.error(error);
            alert('Error updating profile');
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <Card className="max-w-2xl mx-auto p-8 bg-surface-dark border-border-dark shadow-2xl">
            <h1 className="text-2xl font-bold mb-8">Account Settings</h1>

            <form onSubmit={handleSubmit} className="space-y-8">
                {/* Avatar Section */}
                <div className="flex items-center gap-6">
                    <div className="relative group cursor-pointer">
                        <div className="w-24 h-24 rounded-full overflow-hidden border-2 border-border-dark bg-surface-darker">
                            {avatarPreview ? (
                                <img src={avatarPreview} alt="Avatar" className="w-full h-full object-cover" />
                            ) : (
                                <div className="w-full h-full flex items-center justify-center text-text-secondary">
                                    <span className="material-symbols-outlined text-4xl">person</span>
                                </div>
                            )}
                        </div>
                        <label className="absolute inset-0 flex items-center justify-center bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity rounded-full cursor-pointer">
                            <span className="material-symbols-outlined text-white">edit</span>
                            <input type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
                        </label>
                    </div>
                    <div>
                        <h3 className="font-bold">Profile Photo</h3>
                        <p className="text-sm text-text-secondary mb-2">Click the image to upload a new photo.</p>
                        {avatarPreview && (
                            <button
                                type="button"
                                onClick={() => {
                                    setAvatarFile(null);
                                    setAvatarPreview(null);
                                }}
                                className="text-xs text-red-500 hover:text-red-400 font-bold flex items-center gap-1"
                            >
                                <span className="material-symbols-outlined text-[16px]">delete</span>
                                Remove Photo
                            </button>
                        )}
                    </div>
                </div>

                {/* Form Fields */}
                <div className="space-y-4">
                    <div>
                        <label className="block text-sm font-bold mb-2">Full Name</label>
                        <input
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            className="w-full bg-surface-darker border border-border-dark rounded-lg px-4 py-3 focus:border-primary outline-none transition-colors text-white"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-bold mb-2">Email Address</label>
                        <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="w-full bg-surface-darker border border-border-dark rounded-lg px-4 py-3 focus:border-primary outline-none transition-colors text-white"
                        />
                    </div>
                </div>

                <div className="pt-6 border-t border-border-dark flex justify-end">
                    <button
                        type="submit"
                        disabled={isSaving}
                        className="bg-primary hover:bg-primary-hover disabled:bg-primary/50 text-white font-bold px-8 py-3 rounded-lg transition-all shadow-lg shadow-primary/20"
                    >
                        {isSaving ? 'Saving...' : 'Save Changes'}
                    </button>
                </div>
            </form>
        </Card>
    );
}
