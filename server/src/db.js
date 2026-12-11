import { DatabaseSync } from 'node:sqlite';
import { existsSync, mkdirSync, readFileSync, rmSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const serverDir = join(dirname(fileURLToPath(import.meta.url)), '..');
const sqlDir = join(serverDir, 'db');

export const dbPath = process.env.DB_PATH || join(serverDir, 'data', 'hotellid.db');

// Run in this order on an empty database.
const SQL_FILES = ['schema.sql', 'lisaveerud.sql', 'seed.sql'];

export function deleteDatabase(path = dbPath) {
  for (const file of [path, `${path}-wal`, `${path}-shm`, `${path}-journal`]) {
    rmSync(file, { force: true });
  }
}

export function createDatabase(path = dbPath) {
  mkdirSync(dirname(path), { recursive: true });
  const db = new DatabaseSync(path);
  try {
    for (const file of SQL_FILES) {
      db.exec(readFileSync(join(sqlDir, file), 'utf8'));
    }
  } catch (err) {
    db.close();
    deleteDatabase(path);
    throw err;
  }
  return db;
}

// Opens the database, building it from the SQL files the first time.
export function openDatabase(path = dbPath) {
  if (!existsSync(path)) {
    console.log(`Creating database at ${path}`);
    return createDatabase(path);
  }
  const db = new DatabaseSync(path);
  db.exec('PRAGMA foreign_keys = ON;');
  return db;
}
