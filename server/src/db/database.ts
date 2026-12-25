import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import initSqlJs, { type Database } from 'sql.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DATA_DIR = fs.existsSync(path.resolve(__dirname, '../../../src'))
  ? path.resolve(__dirname, '../../../data')
  : path.resolve(__dirname, '../../data');
const DB_PATH = path.join(DATA_DIR, 'devops-academy.db');

let dbInstance: Database | null = null;

function ensureDir(dir: string) {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

export function persistDb() {
  if (!dbInstance) return;
  ensureDir(DATA_DIR);
  const data = dbInstance.export();
  fs.writeFileSync(DB_PATH, Buffer.from(data));
}

export async function initDatabase(): Promise<Database> {
  if (dbInstance) return dbInstance;
  ensureDir(DATA_DIR);

  const SQL = await initSqlJs();
  if (fs.existsSync(DB_PATH)) {
    const fileBuffer = fs.readFileSync(DB_PATH);
    dbInstance = new SQL.Database(fileBuffer);
  } else {
    dbInstance = new SQL.Database();
  }

  dbInstance.run(`
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS user_settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL,
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS day_progress (
      day_number INTEGER PRIMARY KEY,
      status TEXT NOT NULL DEFAULT 'NOT STARTED',
      project_completed INTEGER NOT NULL DEFAULT 0,
      mini_project_completed INTEGER NOT NULL DEFAULT 0,
      study_seconds INTEGER NOT NULL DEFAULT 0,
      best_quiz_score INTEGER,
      last_accessed_at TEXT,
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS lesson_progress (
      lesson_id TEXT PRIMARY KEY,
      day_number INTEGER NOT NULL,
      completed INTEGER NOT NULL DEFAULT 0,
      assignment_completed INTEGER NOT NULL DEFAULT 0,
      completed_at TEXT,
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS lab_progress (
      lab_id TEXT NOT NULL,
      checklist_item_id TEXT NOT NULL,
      day_number INTEGER NOT NULL,
      completed INTEGER NOT NULL DEFAULT 0,
      updated_at TEXT NOT NULL DEFAULT (datetime('now')),
      PRIMARY KEY (lab_id, checklist_item_id)
    );

    CREATE TABLE IF NOT EXISTS quiz_attempts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      day_number INTEGER NOT NULL,
      total_score INTEGER NOT NULL,
      mcq_score INTEGER NOT NULL,
      command_score INTEGER NOT NULL,
      self_assessed_score INTEGER NOT NULL,
      passed INTEGER NOT NULL DEFAULT 0,
      weak_topics_json TEXT NOT NULL DEFAULT '[]',
      answers_json TEXT NOT NULL DEFAULT '{}',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS study_sessions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      day_number INTEGER NOT NULL,
      duration_seconds INTEGER NOT NULL,
      session_date TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS notes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      day_number INTEGER NOT NULL,
      lesson_id TEXT,
      title TEXT NOT NULL,
      content TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS bookmarks (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      item_type TEXT NOT NULL,
      item_id TEXT NOT NULL,
      day_number INTEGER,
      title TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      UNIQUE(item_type, item_id)
    );

    CREATE TABLE IF NOT EXISTS interview_attempts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      question_id TEXT NOT NULL,
      day_number INTEGER NOT NULL,
      user_answer TEXT NOT NULL,
      score INTEGER NOT NULL,
      matched_terms_json TEXT NOT NULL DEFAULT '[]',
      missing_terms_json TEXT NOT NULL DEFAULT '[]',
      feedback TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS final_exam_attempts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      total_score INTEGER NOT NULL,
      correct_count INTEGER NOT NULL,
      total_questions INTEGER NOT NULL,
      passed INTEGER NOT NULL DEFAULT 0,
      weak_topics_json TEXT NOT NULL DEFAULT '[]',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);

  // Initialize all 15 day_progress rows if missing
  for (let d = 1; d <= 15; d++) {
    dbInstance.run(
      `INSERT OR IGNORE INTO day_progress (day_number, status) VALUES (?, 'NOT STARTED')`,
      [d]
    );
  }

  dbInstance.run(
    `INSERT OR IGNORE INTO user_settings (key, value) VALUES ('current_day', '1')`
  );
  dbInstance.run(
    `INSERT OR IGNORE INTO user_settings (key, value) VALUES ('theme', 'dark')`
  );
  dbInstance.run(
    `INSERT OR IGNORE INTO user_settings (key, value) VALUES ('daily_goal_minutes', '240')`
  );

  persistDb();
  return dbInstance;
}

export function getDb(): Database {
  if (!dbInstance) {
    throw new Error('Database not initialized. Call initDatabase() first.');
  }
  return dbInstance;
}

export function queryAll<T = Record<string, unknown>>(sql: string, params: unknown[] = []): T[] {
  const db = getDb();
  const stmt = db.prepare(sql);
  stmt.bind(params as any[]);
  const rows: T[] = [];
  while (stmt.step()) {
    rows.push(stmt.getAsObject() as T);
  }
  stmt.free();
  return rows;
}

export function queryOne<T = Record<string, unknown>>(sql: string, params: unknown[] = []): T | null {
  const rows = queryAll<T>(sql, params);
  return rows.length > 0 ? rows[0] : null;
}

export function execute(sql: string, params: unknown[] = [], save = true): void {
  const db = getDb();
  db.run(sql, params as any[]);
  if (save) persistDb();
}
