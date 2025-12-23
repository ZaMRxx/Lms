import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db/prisma';
import { verifyAccessToken } from '@/lib/auth/jwt';
import { cookies } from 'next/headers';

async function getUser() {
    const token = cookies().get('access_token')?.value;
    if (!token) return null;
    return verifyAccessToken(token);
}

export async function POST(request: Request) {
    const user = await getUser();
    if (!user) return new NextResponse('Unauthorized', { status: 401 });

    try {
        const { lesson_id } = await request.json();

        if (!lesson_id) return new NextResponse('Missing Lesson ID', { status: 400 });

        const progress = await prisma.progress.upsert({
            where: {
                user_id_lesson_id: {
                    user_id: user.userId,
                    lesson_id: lesson_id
                }
            },
            update: { completed_at: new Date() },
            create: {
                user_id: user.userId,
                lesson_id: lesson_id,
                completed_at: new Date()
            }
        });

        // Calculate and update course progress percentage logic here (optional but recommended)

        return NextResponse.json(progress);
    } catch (error) {
        console.error('Error updating progress:', error);
        return new NextResponse('Internal Server Error', { status: 500 });
    }
}
