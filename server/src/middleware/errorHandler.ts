import type { NextFunction, Request, Response } from 'express';
import { ZodError } from 'zod';

export class HttpError extends Error {
  statusCode: number;

  constructor(statusCode: number, message: string) {
    super(message);
    this.statusCode = statusCode;
  }
}

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  if (err instanceof ZodError) {
    res.status(400).json({
      error: 'Validation failed.',
      details: err.issues.map((issue) => ({
        field: issue.path.join('.'),
        message: issue.message,
      })),
    });
    return;
  }

  if (err instanceof HttpError) {
    res.status(err.statusCode).json({ error: err.message });
    return;
  }

  if (
    err instanceof SyntaxError &&
    typeof (err as { status?: number }).status === 'number' &&
    (err as { status?: number }).status === 400
  ) {
    res.status(400).json({ error: 'Malformed JSON request body.' });
    return;
  }

  const message = err instanceof Error ? err.message : 'Internal server error.';
  if (message.includes('CORS')) {
    res.status(403).json({ error: 'Cross-origin request blocked by CORS policy.' });
    return;
  }

  console.error('[CALENDRA Server Error]', err);
  res.status(500).json({ error: 'An unexpected server error occurred.' });
}
