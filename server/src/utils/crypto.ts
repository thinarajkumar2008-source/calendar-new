import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import { env } from '../config/env.js';

export function generateId(): string {
  return crypto.randomUUID();
}

export async function hashPassword(plainPassword: string): Promise<string> {
  return bcrypt.hash(plainPassword, env.BCRYPT_ROUNDS);
}

export async function verifyPassword(
  plainPassword: string,
  passwordHash: string
): Promise<boolean> {
  return bcrypt.compare(plainPassword, passwordHash);
}

// Constant-cost hash evaluated when an email does not match any user to eliminate timing enumeration
export const DUMMY_PASSWORD_HASH = bcrypt.hashSync(
  'calendra-dummy-timing-guard',
  env.BCRYPT_ROUNDS
);

export function generateOpaqueToken(): string {
  return crypto.randomBytes(32).toString('hex');
}

export function hashToken(rawToken: string): string {
  return crypto.createHash('sha256').update(rawToken).digest('hex');
}
