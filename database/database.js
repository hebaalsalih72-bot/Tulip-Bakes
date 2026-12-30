import { DatabaseSync } from 'node:sqlite';
import { mkdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { seed } from './seed.js';
import { addOriginalMenu } from './menu.js';

export function transaction(db, work) {
  db.exec('BEGIN IMMEDIATE');
  try {
    const result = work();
    db.exec('COMMIT');
    return result;
  } catch (error) {
    db.exec('ROLLBACK');
    throw error;
  }
}

export function openDatabase(dir = process.env.DATA_DIR || './data') {
  mkdirSync(dir, { recursive: true, mode: 0o700 });
  const db = new DatabaseSync(resolve(dir, 'tulip.sqlite'));
  db.exec('PRAGMA foreign_keys = ON; PRAGMA busy_timeout = 5000; PRAGMA journal_mode = WAL;');
  transaction(db, () => {
    db.exec(readFileSync(new URL('./schema.sql', import.meta.url), 'utf8'));
    if (!db.prepare('PRAGMA user_version').get().user_version) {
      seed(db);
      db.exec('PRAGMA user_version = 1');
    }
    if (db.prepare('PRAGMA user_version').get().user_version === 1) addOriginalMenu(db);
  });
  return db;
}

export function catalog(db, includePrivate = false) {
  return db.prepare(`SELECT p.*, c.name AS category FROM products p
    JOIN categories c ON c.id=p.category_id WHERE p.published=1 OR ?=1
    ORDER BY p.published DESC,p.id`).all(Number(includePrivate));
}
export const categories = (db, includePrivate = false) => db.prepare(`SELECT * FROM categories WHERE ?=1 OR
  id IN (SELECT category_id FROM products WHERE published=1) ORDER BY id`).all(Number(includePrivate));
export const gallery = db => db.prepare('SELECT * FROM gallery_images ORDER BY id').all();
