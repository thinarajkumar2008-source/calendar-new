import { Router } from 'express';
import { z } from 'zod';
import { getDb } from '../db/connection.js';
import { HttpError } from '../middleware/errorHandler.js';
import { requireAuth } from '../middleware/requireAuth.js';
import { toSafeUser, UserRow } from '../types/auth.js';
import { hashPassword, verifyPassword } from '../utils/crypto.js';
import { issueAndSendEmailVerification } from '../utils/verification.js';

export const profileRouter = Router();

profileRouter.use(requireAuth);

const updateProfileSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, 'Full name must be at least 2 characters.')
    .max(80, 'Full name must be 80 characters or fewer.'),
  email: z.string().trim().email('Please enter a valid email address.').toLowerCase(),
});

const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required.'),
  newPassword: z
    .string()
    .min(8, 'New password must be at least 8 characters long.')
    .max(128, 'New password must be 128 characters or fewer.')
    .regex(/[A-Za-z]/, 'Password must contain at least one letter.')
    .regex(/[0-9]/, 'Password must contain at least one number.'),
});

// GET /api/profile
profileRouter.get('/', (req, res) => {
  res.json({ user: req.user });
});

// GET /api/profile/sessions (strictly scoped to authenticated user)
profileRouter.get('/sessions', (req, res) => {
  const userId = req.user!.id;
  const db = getDb();
  const nowIso = new Date().toISOString();
  const rows = db
    .prepare(
      `
      SELECT id, user_agent, expires_at, created_at
      FROM sessions
      WHERE user_id = ? AND expires_at > ?
      ORDER BY created_at DESC
      `
    )
    .all(userId, nowIso) as {
    id: string;
    user_agent: string | null;
    expires_at: string;
    created_at: string;
  }[];

  res.json({
    sessions: rows.map((row) => ({
      id: row.id,
      userAgent: row.user_agent,
      expiresAt: row.expires_at,
      createdAt: row.created_at,
      isCurrent: row.id === req.sessionId,
    })),
  });
});

// DELETE /api/profile/sessions/:sessionId (enforces strict session ownership)
profileRouter.delete('/sessions/:sessionId', (req, res, next) => {
  try {
    const userId = req.user!.id;
    const { sessionId } = req.params;
    const db = getDb();

    const target = db
      .prepare('SELECT id, user_id FROM sessions WHERE id = ? LIMIT 1')
      .get(sessionId) as { id: string; user_id: string } | undefined;

    if (!target) {
      throw new HttpError(404, 'Session not found.');
    }

    if (target.user_id !== userId) {
      throw new HttpError(403, "Forbidden: cannot access or modify another user's session.");
    }

    db.prepare('DELETE FROM sessions WHERE id = ? AND user_id = ?').run(sessionId, userId);
    res.json({ message: 'Session revoked.' });
  } catch (err) {
    next(err);
  }
});

// PATCH /api/profile
profileRouter.patch('/', async (req, res, next) => {
  try {
    const userId = req.user!.id;
    const { fullName, email } = updateProfileSchema.parse(req.body);
    const db = getDb();

    const conflict = db
      .prepare('SELECT id FROM users WHERE email = ? AND id != ? LIMIT 1')
      .get(email, userId) as { id: string } | undefined;

    if (conflict) {
      throw new HttpError(409, 'Another account already uses this email address.');
    }

    const now = new Date().toISOString();
    const emailChanged = email !== req.user!.email;

    db.prepare(
      `
      UPDATE users
      SET full_name = ?, email = ?, updated_at = ?, email_verified = CASE WHEN ? THEN 0 ELSE email_verified END
      WHERE id = ?
      `
    ).run(fullName, email, now, emailChanged ? 1 : 0, userId);

    const updated = db
      .prepare(
        'SELECT id, full_name, email, password_hash, created_at, updated_at, email_verified FROM users WHERE id = ? LIMIT 1'
      )
      .get(userId) as unknown as UserRow | undefined;

    if (!updated) {
      throw new HttpError(404, 'Account not found.');
    }

    if (emailChanged) {
      await issueAndSendEmailVerification(updated.id, updated.full_name, updated.email);
    }

    res.json({
      user: toSafeUser(updated),
      emailVerificationSent: emailChanged,
      message: emailChanged
        ? 'Email updated. Please check your new inbox to verify this email address.'
        : 'Your account profile details have been updated.',
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/profile/change-password
profileRouter.post('/change-password', async (req, res, next) => {
  try {
    const userId = req.user!.id;
    const { currentPassword, newPassword } = changePasswordSchema.parse(req.body);
    if (currentPassword === newPassword) {
      throw new HttpError(400, 'New password must be different from your current password.');
    }
    const db = getDb();

    const userRow = db
      .prepare('SELECT id, password_hash FROM users WHERE id = ? LIMIT 1')
      .get(userId) as { id: string; password_hash: string } | undefined;

    if (!userRow) {
      throw new HttpError(404, 'Account not found.');
    }

    const matches = await verifyPassword(currentPassword, userRow.password_hash);
    if (!matches) {
      throw new HttpError(401, 'Current password is incorrect.');
    }

    const nextHash = await hashPassword(newPassword);
    const now = new Date().toISOString();

    db.prepare('UPDATE users SET password_hash = ?, updated_at = ? WHERE id = ?').run(
      nextHash,
      now,
      userId
    );

    // Revoke all other sessions while preserving the current one
    if (req.sessionId) {
      db.prepare('DELETE FROM sessions WHERE user_id = ? AND id != ?').run(
        userId,
        req.sessionId
      );
    }

    res.json({ message: 'Password updated successfully.' });
  } catch (err) {
    next(err);
  }
});

// POST /api/profile/logout-all
profileRouter.post('/logout-all', (req, res) => {
  const userId = req.user!.id;
  const db = getDb();
  if (req.sessionId) {
    db.prepare('DELETE FROM sessions WHERE user_id = ? AND id != ?').run(
      userId,
      req.sessionId
    );
  }
  res.json({ message: 'Signed out from all other devices.' });
});
