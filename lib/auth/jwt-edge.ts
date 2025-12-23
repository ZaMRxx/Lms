import { SignJWT, jwtVerify } from 'jose';

const ACCESS_TOKEN_SECRET = new TextEncoder().encode(
    process.env.JWT_ACCESS_SECRET || 'access-secret-key'
);
const REFRESH_TOKEN_SECRET = new TextEncoder().encode(
    process.env.JWT_REFRESH_SECRET || 'refresh-secret-key'
);

const ACCESS_TOKEN_EXPIRY = '15m';
const REFRESH_TOKEN_EXPIRY = '7d';

export interface TokenPayload {
    userId: string;
    email: string;
    role: string;
}

export async function generateAccessToken(payload: TokenPayload): Promise<string> {
    return await new SignJWT(payload as any)
        .setProtectedHeader({ alg: 'HS256' })
        .setExpirationTime(ACCESS_TOKEN_EXPIRY)
        .setIssuedAt()
        .sign(ACCESS_TOKEN_SECRET);
}

export async function generateRefreshToken(payload: TokenPayload): Promise<string> {
    return await new SignJWT(payload as any)
        .setProtectedHeader({ alg: 'HS256' })
        .setExpirationTime(REFRESH_TOKEN_EXPIRY)
        .setIssuedAt()
        .sign(REFRESH_TOKEN_SECRET);
}

export async function verifyAccessToken(token: string): Promise<TokenPayload | null> {
    try {
        const { payload } = await jwtVerify(token, ACCESS_TOKEN_SECRET);
        return payload as any as TokenPayload;
    } catch (error: any) {
        console.error('JWT verification failed:', error.message);
        return null;
    }
}

export async function verifyRefreshToken(token: string): Promise<TokenPayload | null> {
    try {
        const { payload } = await jwtVerify(token, REFRESH_TOKEN_SECRET);
        return payload as any as TokenPayload;
    } catch (error: any) {
        console.error('JWT verification failed:', error.message);
        return null;
    }
}
