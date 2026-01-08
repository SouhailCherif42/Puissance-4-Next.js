import { NextResponse } from 'next/server';
import { randomUUID } from 'crypto';
import { sendVerificationEmail } from '../../../../lib/mailer';
import { findUserByEmail, updateUser } from '../../../../lib/db-utils';

export const dynamic = 'force-dynamic';
export const revalidate = 0;
export const fetchCache = 'force-no-store';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { email } = body;
    if (!email) return NextResponse.json({ error: 'Email required' }, { status: 400 });

    const user = await findUserByEmail(email);

    // For security, respond 200 even if user not found to avoid email enumeration
    if (!user) return NextResponse.json({ ok: true });

    // Generate token and expiry
    const token = randomUUID();
    const expiresAt = new Date(Date.now() + (Number(process.env.VERIFICATION_TOKEN_EXPIRY_HOURS || 24) * 60 * 60 * 1000));

    await updateUser(user.id, {
      verifyToken: token,
      verifyTokenExpiresAt: expiresAt,
    });

    const verifyLink = `${process.env.NEXT_PUBLIC_URL || 'http://localhost:3000'}/api/auth/verify?token=${token}`;

    // send email async
    sendVerificationEmail(user.email, user.firstName || null, verifyLink).catch((err) => console.error(err));

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

