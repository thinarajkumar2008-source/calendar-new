import nodemailer from 'nodemailer';
import { env } from '../config/env.js';

function createSmtpTransport() {
  return nodemailer.createTransport({
    host: env.SMTP_HOST,
    port: env.SMTP_PORT,
    secure: env.SMTP_PORT === 465,
    auth:
      env.SMTP_USER && env.SMTP_PASS
        ? { user: env.SMTP_USER, pass: env.SMTP_PASS }
        : undefined,
  });
}

export async function sendPasswordResetEmail(
  toEmail: string,
  fullName: string,
  resetUrl: string
): Promise<void> {
  if (!env.SMTP_HOST) {
    if (env.NODE_ENV === 'development') {
      console.info(
        `[CALENDRA Mailer Dev] Password reset link for ${toEmail}: ${resetUrl}`
      );
    }
    return;
  }

  const transporter = createSmtpTransport();
  await transporter.sendMail({
    from: env.SMTP_FROM,
    to: toEmail,
    subject: 'Reset your CALENDRA password',
    text: `Hi ${fullName},\n\nUse this link within ${env.RESET_TOKEN_TTL_MINUTES} minutes to reset your CALENDRA password:\n${resetUrl}\n\nIf you did not request this, you can safely ignore this email.`,
    html: `<p>Hi ${fullName},</p><p>Use the link below within ${env.RESET_TOKEN_TTL_MINUTES} minutes to reset your CALENDRA password:</p><p><a href="${resetUrl}">${resetUrl}</a></p><p>If you did not request this, you can safely ignore this email.</p>`,
  });
}

export async function sendEmailVerificationEmail(
  toEmail: string,
  fullName: string,
  verifyUrl: string
): Promise<void> {
  if (!env.SMTP_HOST) {
    if (env.NODE_ENV === 'development') {
      console.info(
        `[CALENDRA Mailer Dev] Email verification link for ${toEmail}: ${verifyUrl}`
      );
    }
    return;
  }

  const transporter = createSmtpTransport();
  await transporter.sendMail({
    from: env.SMTP_FROM,
    to: toEmail,
    subject: 'Verify your CALENDRA email address',
    text: `Hi ${fullName},\n\nPlease verify your CALENDRA email address within ${env.EMAIL_VERIFY_TTL_HOURS} hours:\n${verifyUrl}\n\nIf you did not update or register this email, you can safely ignore this message.`,
    html: `<p>Hi ${fullName},</p><p>Please verify your CALENDRA email address within ${env.EMAIL_VERIFY_TTL_HOURS} hours:</p><p><a href="${verifyUrl}">${verifyUrl}</a></p><p>If you did not update or register this email, you can safely ignore this message.</p>`,
  });
}
