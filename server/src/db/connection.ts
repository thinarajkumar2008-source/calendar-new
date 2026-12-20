import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { resolvedDatabasePath } from '../config/env.js';

let dbInstance: DatabaseSync | null = null;

/**
 * Returns a singleton parameterized SQLite connection with WAL mode and strict foreign keys.
 */
export function getDb(): DatabaseSync {
  if (dbInstance) return dbInstance;

  const parentDir = path.dirname(resolvedDatabasePath);
  if (!fs.existsSync(parentDir)) {
    fs.mkdirSync(parentDir, { recursive: true });
  }

  const db = new DatabaseSync(resolvedDatabasePath);
  db.exec('PRAGMA foreign_keys = ON;');
  db.exec('PRAGMA journal_mode = WAL;');
  db.exec('PRAGMA busy_timeout = 5000;');

  dbInstance = db;
  return dbInstance;
}

export function checkDbHealth(): boolean {
  try {
    const db = getDb();
    const row = db.prepare('SELECT 1 AS ok').get() as { ok?: number } | undefined;
    return row?.ok === 1;
  } catch {
    return false;
  }
}

export function closeDb(): void {
  if (dbInstance) {
    dbInstance.close();
    dbInstance = null;
  }
}
