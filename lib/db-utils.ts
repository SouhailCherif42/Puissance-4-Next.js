import { getPool } from './database';
import type { Pool } from 'mysql2/promise';
import { RowDataPacket, ResultSetHeader } from 'mysql2/promise';

export interface User extends RowDataPacket {
  id: string;
  email: string;
  passwordHash: string;
  firstName: string | null;
  lastName: string | null;
  username: string | null;
  isEmailVerified: boolean;
  verifyToken: string | null;
  verifyTokenExpiresAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export type UserUpdate = {
  isEmailVerified?: boolean;
  verifyToken?: string | null;
  verifyTokenExpiresAt?: Date | null;
};

// Safely get pool, return null if database is unavailable (e.g., during build)
async function getSafePool() {
  try {
    return await getPool();
  } catch (error) {
    if (process.env.NODE_ENV !== 'production' && typeof window === 'undefined') {
      // During build, queries aren't actually executed
      return null;
    }
    throw error;
  }
}

export async function findUserByEmail(email: string): Promise<User | null> {
  const pool = await getSafePool();
  if (!pool) return null; // Build time

  const [rows] = await (pool as any).query(
    'SELECT * FROM users WHERE email = ? LIMIT 1',
    [email]
  );
  return rows.length > 0 ? (rows[0] as User) : null;
}

export async function findUserByVerifyToken(token: string): Promise<User | null> {
  const pool = await getSafePool();
  if (!pool) return null; // Build time

  const [rows] = await (pool as any).query(
    'SELECT * FROM users WHERE verifyToken = ? LIMIT 1',
    [token]
  );
  return rows.length > 0 ? (rows[0] as User) : null;
}

export async function createUser(userData: {
  email: string;
  passwordHash: string;
  firstName?: string | null;
  lastName?: string | null;
  username?: string | null;
  verifyToken: string;
  verifyTokenExpiresAt: Date;
}): Promise<User> {
  const pool = await getSafePool();
  if (!pool) throw new Error('Database not available');

  const [result] = await (pool as any).query(
    `INSERT INTO users (id, email, passwordHash, firstName, lastName, username, verifyToken, verifyTokenExpiresAt, isEmailVerified, createdAt, updatedAt)
     VALUES (UUID(), ?, ?, ?, ?, ?, ?, ?, false, NOW(), NOW())`,
    [
      userData.email,
      userData.passwordHash,
      userData.firstName || null,
      userData.lastName || null,
      userData.username || null,
      userData.verifyToken,
      userData.verifyTokenExpiresAt,
    ]
  );

  const user = await findUserByEmail(userData.email);
  if (!user) throw new Error('Failed to create user');
  return user;
}

export async function updateUser(userId: string, updates: UserUpdate): Promise<User> {
  const pool = await getSafePool();
  if (!pool) throw new Error('Database not available');

  const fields: string[] = [];
  const values: any[] = [];

  if (updates.isEmailVerified !== undefined) {
    fields.push('isEmailVerified = ?');
    values.push(updates.isEmailVerified);
  }
  if (updates.verifyToken !== undefined) {
    fields.push('verifyToken = ?');
    values.push(updates.verifyToken);
  }
  if (updates.verifyTokenExpiresAt !== undefined) {
    fields.push('verifyTokenExpiresAt = ?');
    values.push(updates.verifyTokenExpiresAt);
  }

  fields.push('updatedAt = NOW()');
  values.push(userId);

  await (pool as any).query(
    `UPDATE users SET ${fields.join(', ')} WHERE id = ?`,
    values
  );

  const [rows] = await (pool as any).query('SELECT * FROM users WHERE id = ? LIMIT 1', [userId]);
  if (rows.length === 0) throw new Error('User not found');
  return rows[0] as User;
}

