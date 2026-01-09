import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import jwt from 'jsonwebtoken';
import { findUserByEmail } from '@/lib/db-utils'; // Importer une fonction pour récupérer les infos utilisateur

const JWT_SECRET = process.env.JWT_SECRET || 'dev_secret_change_me';

export async function GET() {
    try {
        const cookieStore = await cookies();
        const token = cookieStore.get('token')?.value;

        if (!token) {
            return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
        }

        // On décode le token pour récupérer l'ID (sub) et l'email
        const decoded = jwt.verify(token, JWT_SECRET) as { sub: string, email: string };

        // Récupérer les informations utilisateur depuis la base de données
        const user = await findUserByEmail(decoded.email);

        if (!user) {
            return NextResponse.json({ error: 'User not found' }, { status: 404 });
        }

        return NextResponse.json({
            user: {
                id: user.id,
                email: user.email,
                username: user.username,
                firstName: user.firstName,
                lastName: user.lastName,
                isEmailVerified: user.isEmailVerified,
                createdAt: user.createdAt,
                updatedAt: user.updatedAt
            }
        });
    } catch (err) {
        return NextResponse.json({ error: 'Invalid token' }, { status: 401 });
    }
}