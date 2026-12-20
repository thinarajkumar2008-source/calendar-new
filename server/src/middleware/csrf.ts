import crypto from 'node:crypto';
import type { NextFunction, Request, Response } from 'express';
import { env } from '../config/env.js';

const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);

function getCookieOptions() {
  return {
    httpOnly: false, // Readable by same-origin client code for double-submit CSRF header
    sameSite: 'lax' as const,
    secure: env.NODE_ENV === 'production',
    path: '/',
  };
}

export function issueCsrfCookie(req: Request, res: Response): string {
  const existing = req.cookies?.[env.CSRF_COOKIE_NAME];
  if (typeof existing === 'string' && /^[a-f0-9]{64}$/i.test(existing)) {
    res.cookie(env.CSRF_COOKIE_NAME, existing, {
      ...getCookieOptions(),
      secure: env.NODE_ENV === 'production' || req.secure,
    });
    return existing;
  }

  const token = crypto.randomBytes(32).toString('hex');
  res.cookie(env.CSRF_COOKIE_NAME, token, {
    ...getCookieOptions(),
    secure: env.NODE_ENV === 'production' || req.secure,
  });
  return token;
}

export function rotateCsrfCookie(req: Request, res: Response): string {
  const token = crypto.randomBytes(32).toString('hex');
  res.cookie(env.CSRF_COOKIE_NAME, token, {
    ...getCookieOptions(),
    secure: env.NODE_ENV === 'production' || req.secure,
  });
  return token;
}

function tokensMatch(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) {
    return false;
  }
  return crypto.timingSafeEqual(bufA, bufB);
}

function isOriginAllowed(originHeader: string, hostHeader?: string): boolean {
  if (env.ALLOWED_ORIGINS.includes(originHeader)) {
    return true;
  }
  if (!hostHeader) {
    return false;
  }
  try {
    const parsed = new URL(originHeader);
    return parsed.host === hostHeader;
  } catch {
    return false;
  }
}

/**
 * Enforces double-submit cookie + Origin verification for cookie-authenticated
 * state-changing API requests (POST, PUT, PATCH, DELETE).
 */
export function requireCsrf(req: Request, res: Response, next: NextFunction): void {
  if (SAFE_METHODS.has(req.method.toUpperCase())) {
    next();
    return;
  }

  const origin = req.get('origin');
  const host = req.get('host');
  if (origin && !isOriginAllowed(origin, host)) {
    res.status(403).json({ error: 'Cross-site request blocked by CSRF origin policy.' });
    return;
  }

  if (!origin) {
    const referer = req.get('referer');
    if (referer) {
      try {
        const refererOrigin = new URL(referer).origin;
        if (!isOriginAllowed(refererOrigin, host)) {
          res.status(403).json({ error: 'Cross-site request blocked by CSRF referer policy.' });
          return;
        }
      } catch {
        res.status(403).json({ error: 'Invalid referer header.' });
        return;
      }
    }
  }

  const cookieToken = req.cookies?.[env.CSRF_COOKIE_NAME];
  const headerToken = req.get('x-csrf-token');

  if (
    typeof cookieToken !== 'string' ||
    typeof headerToken !== 'string' ||
    cookieToken.length < 32 ||
    !tokensMatch(cookieToken, headerToken)
  ) {
    res.status(403).json({ error: 'Invalid or missing CSRF token.' });
    return;
  }

  next();
}
