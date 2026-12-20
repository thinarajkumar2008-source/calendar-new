import { Router } from 'express';
import { z } from 'zod';
import { env } from '../config/env.js';
import { getDb } from '../db/connection.js';
import { HttpError } from '../middleware/errorHandler.js';
import { issueCsrfCookie, rotateCsrfCookie } from '../middleware/csrf.js';
import {
  authRateLimiter,
  loginRateLimiter,
  sensitiveAuthRateLimiter,
} from '../middleware/rateLimit.js';
import { requireAuth } from '../middleware/requireAuth.js';
import { toSafeUser, UserRow } from '../types/auth.js';
import {
  clearFailedLoginAttempts,
  getLoginLockStatus,
  recordFailedLoginAttempt,
} from '../utils/bruteForce.js';
import {
  DUMMY_PASSWORD_HASH,
  generateId,
  generateOpaqueToken,
  hashPassword,
  hashToken,
  verifyPassword,
} from '../utils/crypto.js';
import { sendPasswordResetEmail } from '../utils/mailer.js';
import { clearSessionCookie, issueSessionCookie } from '../utils/sessionCookie.js';
import { issueAndSendEmailVerification } from '../utils/verification.js';

export const authRouter = Router();

// GET /api/auth/csrf
authRouter.get('/csrf', (req, res) => {
  const csrfToken = issueCsrfCookie(req, res);
  res.json({ csrfToken });
});

const registerSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, 'Full name must be at least 2 characters.')
    .max(80, 'Full name must be 80 characters or fewer.'),
  email: z.string().trim().email('Please enter a valid email address.').toLowerCase(),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters long.')
    .max(128, 'Password must be 128 characters or fewer.')
    .regex(/[A-Za-z]/, 'Password must contain at least one letter.')
    .regex(/[0-9]/, 'Password must contain at least one number.'),
});

const loginSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address.').toLowerCase(),
  password: z.string().min(1, 'Password is required.').max(128),
  rememberMe: z.boolean().optional().default(true),
});

const forgotPasswordSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address.').toLowerCase(),
});

const resetPasswordSchema = z.object({
  token: z.string().trim().min(32, 'Invalid reset token.'),
  newPassword: z
    .string()
    .min(8, 'Password must be at least 8 characters long.')
    .max(128, 'Password must be 128 characters or fewer.')
    .regex(/[A-Za-z]/, 'Password must contain at least one letter.')
    .regex(/[0-9]/, 'Password must contain at least one number.'),
});

const verifyEmailSchema = z.object({
  token: z.string().trim().min(32, 'Invalid verification token.'),
});

// POST /api/auth/register
authRouter.post('/register', authRateLimiter, async (req, res, next) => {
  try {
    const { fullName, email, password } = registerSchema.parse(req.body);
    const db = getDb();

    const existing = db
      .prepare('SELECT id FROM users WHERE email = ? LIMIT 1')
      .get(email) as { id: string } | undefined;

    if (existing) {
      throw new HttpError(409, 'An account with this email address already exists.');
    }

    const id = generateId();
    const passwordHash = await hashPassword(password);
    const now = new Date().toISOString();

    try {
      db.prepare(
        `
        INSERT INTO users (id, full_name, email, password_hash, created_at, updated_at, email_verified)
        VALUES (?, ?, ?, ?, ?, ?, 0)
        `
      ).run(id, fullName, email, passwordHash, now, now);
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
      if (msg.includes('UNIQUE')) {
        throw new HttpError(409, 'An account with this email address already exists.');
      }
      throw err;
    }

    const createdUser = db
      .prepare(
        'SELECT id, full_name, email, password_hash, created_at, updated_at, email_verified FROM users WHERE id = ? LIMIT 1'
      )
      .get(id) as UserRow | undefined;

    if (!createdUser) {
      throw new HttpError(500, 'Failed to load created user.');
    }

    await issueAndSendEmailVerification(
      createdUser.id,
      createdUser.full_name,
      createdUser.email
    );

    issueSessionCookie(req, res, createdUser.id);
    rotateCsrfCookie(req, res);
    res.status(201).json({
      user: toSafeUser(createdUser),
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/auth/login
authRouter.post('/login', loginRateLimiter, async (req, res, next) => {
  try {
    const { email, password, rememberMe } = loginSchema.parse(req.body);
    const db = getDb();

    const lockStatus = getLoginLockStatus(email);
    if (lockStatus.locked) {
      res.setHeader('Retry-After', String(lockStatus.retryAfterSeconds));
      throw new HttpError(
        429,
        'Too many failed login attempts. Please wait a few minutes before trying again.'
      );
    }

    const user = db
      .prepare(
        'SELECT id, full_name, email, password_hash, created_at, updated_at, email_verified FROM users WHERE email = ? LIMIT 1'
      )
      .get(email) as UserRow | undefined;

    const passwordHashToCheck = user ? user.password_hash : DUMMY_PASSWORD_HASH;
    const valid = await verifyPassword(password, passwordHashToCheck);

    if (!user || !valid) {
      const nextLock = recordFailedLoginAttempt(email);
      if (nextLock.locked) {
        res.setHeader('Retry-After', String(nextLock.retryAfterSeconds));
        throw new HttpError(
          429,
          'Too many failed login attempts. Please wait a few minutes before trying again.'
        );
      }
      throw new HttpError(401, 'Invalid email or password.');
    }

    clearFailedLoginAttempts(email);
    issueSessionCookie(req, res, user.id, rememberMe);
    rotateCsrfCookie(req, res);
    res.json({ user: toSafeUser(user) });
  } catch (err) {
    next(err);
  }
});

// POST /api/auth/logout
authRouter.post('/logout', (req, res) => {
  const rawToken = req.cookies?.[env.SESSION_COOKIE_NAME] as string | undefined;
  if (rawToken && typeof rawToken === 'string') {
    const db = getDb();
    db.prepare('DELETE FROM sessions WHERE token_hash = ?').run(hashToken(rawToken));
  }
  clearSessionCookie(res, req);
  rotateCsrfCookie(req, res);
  res.json({ message: 'Signed out cleanly.' });
});

// GET /api/auth/me
authRouter.get('/me', requireAuth, (req, res) => {
  issueCsrfCookie(req, res);
  res.json({ user: req.user });
});

// POST /api/auth/forgot-password
authRouter.post(
  '/forgot-password',
  sensitiveAuthRateLimiter,
  async (req, res, next) => {
    try {
      const { email } = forgotPasswordSchema.parse(req.body);
      const db = getDb();

      const user = db
        .prepare('SELECT id, full_name, email FROM users WHERE email = ? LIMIT 1')
        .get(email) as Pick<UserRow, 'id' | 'full_name' | 'email'> | undefined;

      if (user) {
        const nowIso = new Date().toISOString();
        db.prepare('DELETE FROM password_reset_tokens WHERE expires_at <= ?').run(nowIso);
        db.prepare(
          'UPDATE password_reset_tokens SET used_at = ? WHERE user_id = ? AND used_at IS NULL'
        ).run(nowIso, user.id);

        const rawToken = generateOpaqueToken();
        const tokenHash = hashToken(rawToken);
        const tokenId = generateId();
        const expiresAt = new Date(
          Date.now() + env.RESET_TOKEN_TTL_MINUTES * 60 * 1000
        ).toISOString();

        db.prepare(
          'INSERT INTO password_reset_tokens (id, token_hash, user_id, expires_at) VALUES (?, ?, ?, ?)'
        ).run(tokenId, tokenHash, user.id, expiresAt);

        const resetUrl = `${env.APP_URL}/?resetToken=${encodeURIComponent(rawToken)}`;
        await sendPasswordResetEmail(user.email, user.full_name, resetUrl);
      }

      // Generic message prevents account enumeration
      res.json({
        message:
          'If an account exists for that email address, password reset instructions have been sent.',
      });
    } catch (err) {
      next(err);
    }
  }
);

// POST /api/auth/reset-password
authRouter.post(
  '/reset-password',
  sensitiveAuthRateLimiter,
  async (req, res, next) => {
    try {
      const { token, newPassword } = resetPasswordSchema.parse(req.body);
      const db = getDb();
      const tokenHash = hashToken(token);

      const resetRow = db
        .prepare(
          `
          SELECT id, user_id, expires_at, used_at
          FROM password_reset_tokens
          WHERE token_hash = ?
          LIMIT 1
          `
        )
        .get(tokenHash) as
        | { id: string; user_id: string; expires_at: string; used_at: string | null }
        | undefined;

      if (
        !resetRow ||
        resetRow.used_at !== null ||
        new Date(resetRow.expires_at).getTime() <= Date.now()
      ) {
        throw new HttpError(400, 'Reset token is invalid or has expired.');
      }

      const newHash = await hashPassword(newPassword);
      const now = new Date().toISOString();
      const targetUser = db
        .prepare('SELECT email FROM users WHERE id = ? LIMIT 1')
        .get(resetRow.user_id) as { email: string } | undefined;

      db.exec('BEGIN;');
      try {
        db.prepare('UPDATE users SET password_hash = ?, updated_at = ? WHERE id = ?').run(
          newHash,
          now,
          resetRow.user_id
        );
        db.prepare(
          'UPDATE password_reset_tokens SET used_at = COALESCE(used_at, ?) WHERE user_id = ?'
        ).run(now, resetRow.user_id);
        // Revoke all active sessions on password reset
        db.prepare('DELETE FROM sessions WHERE user_id = ?').run(resetRow.user_id);
        db.exec('COMMIT;');
      } catch (err) {
        db.exec('ROLLBACK;');
        throw err;
      }

      if (targetUser) {
        clearFailedLoginAttempts(targetUser.email);
      }

      clearSessionCookie(res, req);
      rotateCsrfCookie(req, res);
      res.json({ message: 'Password reset successful. Please sign in with your new password.' });
    } catch (err) {
      next(err);
    }
  }
);

// POST /api/auth/verify-email
authRouter.post('/verify-email', authRateLimiter, (req, res, next) => {
  try {
    const { token } = verifyEmailSchema.parse(req.body);
    const db = getDb();
    const tokenHash = hashToken(token);

    const verifyRow = db
      .prepare(
        `
        SELECT id, user_id, target_email, expires_at, used_at
        FROM email_verification_tokens
        WHERE token_hash = ?
        LIMIT 1
        `
      )
      .get(tokenHash) as
      | {
          id: string;
          user_id: string;
          target_email: string;
          expires_at: string;
          used_at: string | null;
        }
      | undefined;

    if (
      !verifyRow ||
      verifyRow.used_at !== null ||
      new Date(verifyRow.expires_at).getTime() <= Date.now()
    ) {
      throw new HttpError(400, 'Verification token is invalid or has expired.');
    }

    const userRow = db
      .prepare('SELECT id, email FROM users WHERE id = ? LIMIT 1')
      .get(verifyRow.user_id) as { id: string; email: string } | undefined;

    if (!userRow || userRow.email !== verifyRow.target_email) {
      throw new HttpError(
        400,
        'Verification link no longer matches your current email address.'
      );
    }

    const now = new Date().toISOString();
    db.exec('BEGIN;');
    try {
      db.prepare('UPDATE users SET email_verified = 1, updated_at = ? WHERE id = ?').run(
        now,
        verifyRow.user_id
      );
      db.prepare(
        'UPDATE email_verification_tokens SET used_at = COALESCE(used_at, ?) WHERE user_id = ?'
      ).run(now, verifyRow.user_id);
      db.exec('COMMIT;');
    } catch (err) {
      db.exec('ROLLBACK;');
      throw err;
    }

    res.json({
      message: 'Your email address has been verified.',
      emailVerified: true,
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/auth/resend-verification
authRouter.post(
  '/resend-verification',
  requireAuth,
  sensitiveAuthRateLimiter,
  async (req, res, next) => {
    try {
      const currentUser = req.user!;
      if (currentUser.emailVerified) {
        res.json({ message: 'Your email address is already verified.' });
        return;
      }

      await issueAndSendEmailVerification(
        currentUser.id,
        currentUser.fullName,
        currentUser.email
      );

      res.json({
        message: 'Verification instructions have been sent to your email address.',
      });
    } catch (err) {
      next(err);
    }
  }
);
