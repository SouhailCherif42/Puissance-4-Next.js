import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { randomUUID } from 'crypto';
import { sendVerificationEmail } from '../../../../lib/mailer';
import { findUserByEmail, createUser } from '../../../../lib/db-utils';

export const dynamic = 'force-dynamic';
export const revalidate = 0;
export const fetchCache = 'force-no-store';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { email, password, firstName, lastName, username } = body;
    if (!email || !password) {
      return NextResponse.json({ error: 'Email and password are required' }, { status: 400 });
    }

    const existing = await findUserByEmail(email);
    if (existing) {
      return NextResponse.json({ error: 'Email already in use' }, { status: 409 });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const token = randomUUID();
    const expiresAt = new Date(Date.now() + 1000 * 60 * 60 * 24); // 24h

    const user = await createUser({
      email,
      passwordHash,
      firstName,
      lastName,
      username,
      verifyToken: token,
      verifyTokenExpiresAt: expiresAt,
    });


    const verifyLink = `${process.env.NEXT_PUBLIC_URL || 'http://localhost:3000'}/api/auth/verify?token=${token}`;

    // send email (async)
    sendVerificationEmail(email, firstName || null, verifyLink).catch((err) => console.error(err));

    return NextResponse.json({ ok: true, userId: user.id }, { status: 201 });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

