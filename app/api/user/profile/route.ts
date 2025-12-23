import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db/prisma';
import { verifyAccessToken } from '@/lib/auth/jwt';
import { cookies } from 'next/headers';
import fs from 'fs';
import path from 'path';
import { randomUUID } from 'crypto';

async function getUser() {
    const token = cookies().get('access_token')?.value;
    if (!token) return null;
    return verifyAccessToken(token);
}

export async function PATCH(request: Request) {
    const user = await getUser();
    if (!user) return new NextResponse('Unauthorized', { status: 401 });

    try {
        const formData = await request.formData();
        const name = formData.get('name') as string;
        const email = formData.get('email') as string;
        const avatarFile = formData.get('avatar') as File | null;
        const deleteAvatar = formData.get('delete_avatar') === 'true';

        let avatarUrl: string | null | undefined = undefined;

        // Handle File Upload
        if (avatarFile && avatarFile.size > 0) {
            const buffer = Buffer.from(await avatarFile.arrayBuffer());
            const ext = avatarFile.name.split('.').pop();
            const filename = `${randomUUID()}.${ext}`;
            const uploadDir = path.join(process.cwd(), 'public', 'uploads', 'avatars');

            if (!fs.existsSync(uploadDir)) {
                fs.mkdirSync(uploadDir, { recursive: true });
            }

            const filePath = path.join(uploadDir, filename);
            fs.writeFileSync(filePath, buffer);
            avatarUrl = `/uploads/avatars/${filename}`;
        } else if (deleteAvatar) {
            avatarUrl = null;
        }

        const updatedUser = await prisma.user.update({
            where: { id: user.userId },
            data: {
                ...(name && { name }),
                ...(email && { email }),
                ...(avatarUrl !== undefined && { avatar: avatarUrl }),
            },
        });

        // Omit password from response
        const { password_hash, ...safeUser } = updatedUser;

        return NextResponse.json(safeUser);
    } catch (error: any) {
        console.error('Error updating profile:', error);
        return new NextResponse(error.message || 'Internal Server Error', { status: 500 });
    }
}
