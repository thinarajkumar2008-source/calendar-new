import { getDb } from '../db/connection.js';

const WINDOW_MS = 15 * 60 * 1000;
const LOCKOUT_MS = 15 * 60 * 1000;
const MAX_FAILED_ATTEMPTS = 5;

interface AttemptRow {
  attempt_key: string;
  failed_count: number;
  first_failed_at: string;
  locked_until: string | null;
}

function makeAccountKey(email: string): string {
  return `account:${email.trim().toLowerCase()}`;
}

export function getLoginLockStatus(email: string): {
  locked: boolean;
  retryAfterSeconds: number;
} {
  const db = getDb();
  const key = makeAccountKey(email);
  const row = db
    .prepare(
      'SELECT attempt_key, failed_count, first_failed_at, locked_until FROM login_attempts WHERE attempt_key = ? LIMIT 1'
    )
    .get(key) as AttemptRow | undefined;

  if (!row || !row.locked_until) {
    return { locked: false, retryAfterSeconds: 0 };
  }

  const lockedUntilMs = new Date(row.locked_until).getTime();
  const nowMs = Date.now();
  if (lockedUntilMs > nowMs) {
    return {
      locked: true,
      retryAfterSeconds: Math.max(1, Math.ceil((lockedUntilMs - nowMs) / 1000)),
    };
  }

  // Expired lockout resets cleanly
  db.prepare('DELETE FROM login_attempts WHERE attempt_key = ?').run(key);
  return { locked: false, retryAfterSeconds: 0 };
}

export function recordFailedLoginAttempt(email: string): {
  locked: boolean;
  retryAfterSeconds: number;
} {
  const db = getDb();
  const key = makeAccountKey(email);
  const nowMs = Date.now();
  const nowIso = new Date(nowMs).toISOString();

  const existing = db
    .prepare(
      'SELECT attempt_key, failed_count, first_failed_at, locked_until FROM login_attempts WHERE attempt_key = ? LIMIT 1'
    )
    .get(key) as AttemptRow | undefined;

  if (!existing || nowMs - new Date(existing.first_failed_at).getTime() > WINDOW_MS) {
    db.prepare(
      `
      INSERT INTO login_attempts (attempt_key, failed_count, first_failed_at, locked_until)
      VALUES (?, 1, ?, NULL)
      ON CONFLICT(attempt_key) DO UPDATE SET
        failed_count = 1,
        first_failed_at = excluded.first_failed_at,
        locked_until = NULL
      `
    ).run(key, nowIso);
    return { locked: false, retryAfterSeconds: 0 };
  }

  const nextCount = existing.failed_count + 1;
  const shouldLock = nextCount >= MAX_FAILED_ATTEMPTS;
  const lockedUntilIso = shouldLock ? new Date(nowMs + LOCKOUT_MS).toISOString() : null;

  db.prepare(
    'UPDATE login_attempts SET failed_count = ?, locked_until = ? WHERE attempt_key = ?'
  ).run(nextCount, lockedUntilIso, key);

  return {
    locked: shouldLock,
    retryAfterSeconds: shouldLock ? Math.ceil(LOCKOUT_MS / 1000) : 0,
  };
}

export function clearFailedLoginAttempts(email: string): void {
  const db = getDb();
  db.prepare('DELETE FROM login_attempts WHERE attempt_key = ?').run(makeAccountKey(email));
}
