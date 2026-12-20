import type { NextFunction, Request, Response } from 'express';
import { env } from '../config/env.js';
import { getDb } from '../db/connection.js';
import { SafeUser, toSafeUser, UserRow } from '../types/auth.js';
import { hashToken } from '../utils/crypto.js';
import { clearSessionCookie } from '../utils/sessionCookie.js';

declare global {
  namespace Express {
    interface Request {
      user?: SafeUser;
      sessionId?: string;
    }
  }
}

interface SessionUserJoinRow extends UserRow {
  session_id: string;
  session_expires_at: string;
}

export function requireAuth(req: Request, res: Response, next: NextFunction): void {
  const rawToken = req.cookies?.[env.SESSION_COOKIE_NAME] as string | undefined;
  if (!rawToken || typeof rawToken !== 'string') {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }

  const tokenHash = hashToken(rawToken);
  const db = getDb();

  const row = db
    .prepare(
      `
      SELECT
        u.id, u.full_name, u.email, u.password_hash, u.created_at, u.updated_at, u.email_verified,
        s.id AS session_id, s.expires_at AS session_expires_at
      FROM sessions s
      INNER JOIN users u ON u.id = s.user_id
      WHERE s.token_hash = ?
      LIMIT 1
      `
    )
    .get(tokenHash) as SessionUserJoinRow | undefined;

  if (!row) {
    clearSessionCookie(res, req);
    res.status(401).json({ error: 'Invalid or expired session.' });
    return;
  }

  if (new Date(row.session_expires_at).getTime() <= Date.now()) {
    db.prepare('DELETE FROM sessions WHERE id = ?').run(row.session_id);
    clearSessionCookie(res, req);
    res.status(401).json({ error: 'Session expired. Please sign in again.' });
    return;
  }

  req.user = toSafeUser(row);
  req.sessionId = row.session_id;
  next();
}
