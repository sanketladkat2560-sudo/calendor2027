// =========================================================================
// SQLite Database Connection & Auto-Seeding (Node.js built-in node:sqlite)
// Creates backend/data/calendar.db automatically with 3 tables:
//   1. festivals  (2027 multi-religion festivals, EN / HI / MR)
//   2. events     (User's Business & Personal events + reminders)
//   3. settings   (Language, theme, sound & marker preferences)
// =========================================================================
import { DatabaseSync } from 'node:sqlite';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { FESTIVALS_2027, SAMPLE_EVENTS } from './festivalsSeed.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const DB_PATH = process.env.DB_PATH || path.join(__dirname, 'calendar.db');

export const db = new DatabaseSync(DB_PATH);

// Create tables if they do not exist yet
db.exec(`
  PRAGMA journal_mode = WAL;

  CREATE TABLE IF NOT EXISTS festivals (
    id INTEGER PRIMARY KEY,
    date TEXT NOT NULL,
    religion TEXT NOT NULL,
    holiday_type TEXT NOT NULL,
    icon TEXT,
    is_lunar_approx INTEGER NOT NULL DEFAULT 0,
    title_en TEXT NOT NULL,
    title_hi TEXT NOT NULL,
    title_mr TEXT NOT NULL,
    desc_en TEXT NOT NULL,
    desc_hi TEXT NOT NULL,
    desc_mr TEXT NOT NULL
  );

  CREATE INDEX IF NOT EXISTS idx_festivals_date ON festivals(date);
  CREATE INDEX IF NOT EXISTS idx_festivals_religion ON festivals(religion);

  CREATE TABLE IF NOT EXISTS events (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    category TEXT NOT NULL DEFAULT 'business',
    date TEXT NOT NULL,
    time TEXT NOT NULL DEFAULT '',
    notes TEXT NOT NULL DEFAULT '',
    reminder_minutes INTEGER NOT NULL DEFAULT 15,
    repeat TEXT NOT NULL DEFAULT 'none',
    is_completed INTEGER NOT NULL DEFAULT 0,
    reminder_sent INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL
  );

  CREATE INDEX IF NOT EXISTS idx_events_date ON events(date);

  CREATE TABLE IF NOT EXISTS settings (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL
  );
`);

// Seed festivals once if table is empty
const festCount = db.prepare('SELECT COUNT(*) AS count FROM festivals').get().count;
if (festCount === 0) {
  const insertFest = db.prepare(`
    INSERT INTO festivals (
      id, date, religion, holiday_type, icon, is_lunar_approx,
      title_en, title_hi, title_mr, desc_en, desc_hi, desc_mr
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  db.exec('BEGIN');
  try {
    for (const f of FESTIVALS_2027) {
      insertFest.run(
        f.id,
        f.date,
        f.religion,
        f.holiday_type,
        f.icon || '',
        f.is_lunar_approx ? 1 : 0,
        f.title_en,
        f.title_hi,
        f.title_mr,
        f.desc_en,
        f.desc_hi,
        f.desc_mr
      );
    }
    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
}

// Seed starter sample events & default settings only on very first DB setup
const seededFlag = db.prepare("SELECT value FROM settings WHERE key = 'initialized'").get();
if (!seededFlag) {
  const insertEvent = db.prepare(`
    INSERT OR IGNORE INTO events (
      id, title, category, date, time, notes,
      reminder_minutes, repeat, is_completed, reminder_sent, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const upsertSetting = db.prepare(`
    INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)
  `);

  db.exec('BEGIN');
  try {
    for (const e of SAMPLE_EVENTS) {
      insertEvent.run(
        e.id,
        e.title,
        e.category,
        e.date,
        e.time || '',
        e.notes || '',
        typeof e.reminder_minutes === 'number' ? e.reminder_minutes : 15,
        e.repeat || 'none',
        e.is_completed ? 1 : 0,
        e.reminder_sent ? 1 : 0,
        new Date().toISOString()
      );
    }

    upsertSetting.run('language', JSON.stringify('en'));
    upsertSetting.run('theme', JSON.stringify('light'));
    upsertSetting.run('soundEnabled', JSON.stringify(true));
    upsertSetting.run(
      'enabledReligions',
      JSON.stringify({
        hindu: true,
        muslim: true,
        christian: true,
        sikh: true,
        jain: true,
        buddhist: true,
        national: true,
        panchang: true,
      })
    );
    upsertSetting.run('initialized', JSON.stringify(true));
    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
}
