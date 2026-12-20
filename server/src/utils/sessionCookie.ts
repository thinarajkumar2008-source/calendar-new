import type { Request, Response } from 'express';
import { env } from '../config/env.js';
import { getDb } from '../db/connection.js';
import { generateId, generateOpaqueToken, hashToken } from './crypto.js';

export function issueSessionCookie(
  req: Request,
  res: Response,
  userId: string,
  rememberMe = true
): void {
  const db = getDb();
  const rawToken = generateOpaqueToken();
  const tokenHash = hashToken(rawToken);
  const sessionId = generateId();
  const nowIso = new Date().toISOString();
  const ttlMs = rememberMe
    ? env.SESSION_TTL_DAYS * 24 * 60 * 60 * 1000
    : 24 * 60 * 60 * 1000;
  const expiresAt = new Date(Date.now() + ttlMs).toISOString();
  const userAgent =
    typeof req.headers['user-agent'] === 'string'
      ? req.headers['user-agent'].slice(0, 255)
      : null;

  db.prepare('DELETE FROM sessions WHERE expires_at <= ?').run(nowIso);
  db.prepare(
    `INSERT INTO sessions (id, token_hash, user_id, user_agent, expires_at) VALUES (?, ?, ?, ?, ?)`
  ).run(sessionId, tokenHash, userId, userAgent, expiresAt);

  res.cookie(env.SESSION_COOKIE_NAME, rawToken, {
    httpOnly: true,
    sameSite: 'lax',
    secure: env.NODE_ENV === 'production' || req.secure,
    ...(rememberMe ? { maxAge: ttlMs } : {}),
    path: '/',
  });
}

export function clearSessionCookie(res: Response, req?: Request): void {
  res.clearCookie(env.SESSION_COOKIE_NAME, {
    httpOnly: true,
    sameSite: 'lax',
    secure: env.NODE_ENV === 'production' || Boolean(req?.secure),
    path: '/',
  });
}
