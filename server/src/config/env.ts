import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import { z } from 'zod';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const serverRoot = path.resolve(__dirname, '../..');

dotenv.config({ path: path.join(serverRoot, '.env') });

const envSchema = z.object({
  PORT: z.coerce.number().int().min(1).max(65535).default(4000),
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  DATABASE_URL: z.string().min(1, 'DATABASE_URL must be configured'),
  CLIENT_ORIGIN: z.string().min(1).default('http://localhost:5173'),
  SESSION_COOKIE_NAME: z.string().min(1).default('calendra_sid'),
  CSRF_COOKIE_NAME: z.string().min(1).default('calendra_csrf'),
  SESSION_TTL_DAYS: z.coerce.number().int().min(1).max(90).default(7),
  RESET_TOKEN_TTL_MINUTES: z.coerce.number().int().min(5).max(120).default(15),
  EMAIL_VERIFY_TTL_HOURS: z.coerce.number().int().min(1).max(168).default(24),
  BCRYPT_ROUNDS: z.coerce.number().int().min(10).max(14).default(12),
  SMTP_HOST: z.string().optional().default(''),
  SMTP_PORT: z.coerce.number().int().optional().default(587),
  SMTP_USER: z.string().optional().default(''),
  SMTP_PASS: z.string().optional().default(''),
  SMTP_FROM: z.string().optional().default('CALENDRA Atelier <no-reply@calendra.local>'),
  APP_URL: z.string().url().default('http://localhost:5173'),
});

const parsed = envSchema.safeParse(process.env);
if (!parsed.success) {
  console.error('Invalid server environment configuration:', parsed.error.flatten().fieldErrors);
  process.exit(1);
}

const rawDbPath = parsed.data.DATABASE_URL.replace(/^file:/, '');
export const resolvedDatabasePath = path.isAbsolute(rawDbPath)
  ? rawDbPath
  : path.resolve(serverRoot, rawDbPath);

export const env = {
  ...parsed.data,
  ALLOWED_ORIGINS: parsed.data.CLIENT_ORIGIN.split(',')
    .map((o) => o.trim())
    .filter(Boolean),
};
