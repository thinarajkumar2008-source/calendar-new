import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import { env } from './config/env.js';
import { checkDbHealth } from './db/connection.js';
import { runMigrations } from './db/migrate.js';
import { requireCsrf } from './middleware/csrf.js';
import { errorHandler } from './middleware/errorHandler.js';
import { authRouter } from './routes/auth.routes.js';
import { profileRouter } from './routes/profile.routes.js';

export function createApp() {
  // Ensure schema is migrated idempotently on startup (never drops existing data)
  runMigrations();

  const app = express();

  app.use(helmet());
  app.use(
    cors({
      origin(origin, callback) {
        // Allow same-origin / non-browser tools (no Origin) and explicit allowlisted origins
        if (!origin || env.ALLOWED_ORIGINS.includes(origin)) {
          callback(null, true);
          return;
        }
        callback(new Error(`Origin ${origin} not allowed by CORS`));
      },
      credentials: true,
      methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'X-CSRF-Token'],
    })
  );

  app.use(express.json({ limit: '100kb' }));
  app.use(cookieParser());

  app.get('/api/health', (_req, res) => {
    const dbOk = checkDbHealth();
    if (!dbOk) {
      res.status(503).json({ status: 'degraded', database: 'unreachable' });
      return;
    }
    res.json({ status: 'ok', database: 'connected' });
  });

  app.use('/api/auth', requireCsrf, authRouter);
  app.use('/api/profile', requireCsrf, profileRouter);

  app.use((_req, res) => {
    res.status(404).json({ error: 'API route not found.' });
  });

  app.use(errorHandler);
  return app;
}

const isEntrypoint =
  process.argv[1]?.endsWith('index.ts') || process.argv[1]?.endsWith('index.js');

if (isEntrypoint) {
  const app = createApp();
  app.listen(env.PORT, () => {
    console.log(`CALENDRA auth server listening on http://localhost:${env.PORT}`);
  });
}
