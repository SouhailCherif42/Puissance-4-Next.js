import { NextResponse } from 'next/server';
import { findUserByVerifyToken, updateUser } from '../../../../lib/db-utils';

export const dynamic = 'force-dynamic';
export const revalidate = 0;
export const fetchCache = 'force-no-store';

export async function GET(req: Request) {
  try {
    const url = new URL(req.url);
    const token = url.searchParams.get('token');
    if (!token) return NextResponse.json({ error: 'Missing token' }, { status: 400 });

    const user = await findUserByVerifyToken(token);
    if (!user) return NextResponse.json({ error: 'Invalid token' }, { status: 404 });

    if (user.verifyTokenExpiresAt && user.verifyTokenExpiresAt < new Date()) {
      return NextResponse.json({ error: 'Token expired' }, { status: 410 });
    }

    await updateUser(user.id, {
      isEmailVerified: true,
      verifyToken: null,
      verifyTokenExpiresAt: null,
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

