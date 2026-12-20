import { env } from '../config/env.js';
import { getDb } from '../db/connection.js';
import { generateId, generateOpaqueToken, hashToken } from './crypto.js';
import { sendEmailVerificationEmail } from './mailer.js';

export async function issueAndSendEmailVerification(
  userId: string,
  fullName: string,
  targetEmail: string
): Promise<void> {
  const db = getDb();
  const nowIso = new Date().toISOString();
  const rawToken = generateOpaqueToken();
  const tokenHash = hashToken(rawToken);
  const tokenId = generateId();
  const expiresAt = new Date(
    Date.now() + env.EMAIL_VERIFY_TTL_HOURS * 60 * 60 * 1000
  ).toISOString();

  db.exec('BEGIN;');
  try {
    db.prepare('DELETE FROM email_verification_tokens WHERE expires_at <= ?').run(nowIso);
    db.prepare(
      'UPDATE email_verification_tokens SET used_at = ? WHERE user_id = ? AND used_at IS NULL'
    ).run(nowIso, userId);
    db.prepare(
      `
      INSERT INTO email_verification_tokens (id, token_hash, user_id, target_email, expires_at)
      VALUES (?, ?, ?, ?, ?)
      `
    ).run(tokenId, tokenHash, userId, targetEmail, expiresAt);
    db.exec('COMMIT;');
  } catch (err) {
    db.exec('ROLLBACK;');
    throw err;
  }

  const verifyUrl = `${env.APP_URL}/?verifyToken=${encodeURIComponent(rawToken)}`;
  await sendEmailVerificationEmail(targetEmail, fullName, verifyUrl);
}
