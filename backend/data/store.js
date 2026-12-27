// =========================================================================
// Data Store Layer (Step 7: Connected to Real SQLite Database — calendar.db)
// Exact same function signatures as Step 6 so server.js stays clean!
// =========================================================================
import { db } from './db.js';

function mapFestivalRow(row) {
  if (!row) return null;
  return {
    ...row,
    is_lunar_approx: Boolean(row.is_lunar_approx),
  };
}

function mapEventRow(row) {
  if (!row) return null;
  return {
    ...row,
    is_completed: Boolean(row.is_completed),
    reminder_sent: Boolean(row.reminder_sent),
  };
}

export function getStorageMode() {
  return 'sqlite (calendar.db)';
}

export function getFestivals({ month, religion, q } = {}) {
  const conditions = [];
  const params = [];

  if (month) {
    conditions.push('date LIKE ?');
    params.push(`2027-${String(month).padStart(2, '0')}-%`);
  }
  if (religion && religion !== 'all') {
    conditions.push('religion = ?');
    params.push(religion);
  }
  if (q && String(q).trim()) {
    const like = `%${String(q).trim().toLowerCase()}%`;
    conditions.push(
      '(LOWER(title_en) LIKE ? OR LOWER(title_hi) LIKE ? OR LOWER(title_mr) LIKE ? OR LOWER(desc_en) LIKE ?)'
    );
    params.push(like, like, like, like);
  }

  const where = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  const sql = `SELECT * FROM festivals ${where} ORDER BY date ASC, id ASC`;
  return db.prepare(sql).all(...params).map(mapFestivalRow);
}

export function getFestivalById(id) {
  const row = db.prepare('SELECT * FROM festivals WHERE id = ?').get(Number(id));
  return mapFestivalRow(row);
}

export function getEvents({ month, category } = {}) {
  const conditions = [];
  const params = [];

  if (month) {
    conditions.push('date LIKE ?');
    params.push(`2027-${String(month).padStart(2, '0')}-%`);
  }
  if (category && category !== 'all') {
    conditions.push('category = ?');
    params.push(category);
  }

  const where = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  const sql = `SELECT * FROM events ${where} ORDER BY date ASC, time ASC, created_at ASC`;
  return db.prepare(sql).all(...params).map(mapEventRow);
}

export function getEventById(id) {
  const row = db.prepare('SELECT * FROM events WHERE id = ?').get(String(id));
  return mapEventRow(row);
}

export function createEvent(payload) {
  const id = `evt-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
  const category = payload.category === 'personal' ? 'personal' : 'business';
  const time = payload.time || '';
  const notes = payload.notes ? String(payload.notes).trim() : '';
  const reminderMinutes =
    typeof payload.reminder_minutes === 'number' ? payload.reminder_minutes : 15;
  const repeat = ['none', 'monthly', 'yearly'].includes(payload.repeat)
    ? payload.repeat
    : 'none';
  const createdAt = new Date().toISOString();

  db.prepare(`
    INSERT INTO events (
      id, title, category, date, time, notes,
      reminder_minutes, repeat, is_completed, reminder_sent, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0, 0, ?)
  `).run(
    id,
    payload.title.trim(),
    category,
    payload.date,
    time,
    notes,
    reminderMinutes,
    repeat,
    createdAt
  );

  return getEventById(id);
}

export function updateEvent(id, payload) {
  const existing = getEventById(id);
  if (!existing) return null;

  const next = {
    title:
      payload.title !== undefined ? String(payload.title).trim() : existing.title,
    category:
      payload.category !== undefined
        ? payload.category === 'personal'
          ? 'personal'
          : 'business'
        : existing.category,
    date: payload.date !== undefined ? payload.date : existing.date,
    time: payload.time !== undefined ? payload.time || '' : existing.time,
    notes:
      payload.notes !== undefined ? String(payload.notes).trim() : existing.notes,
    reminder_minutes:
      payload.reminder_minutes !== undefined
        ? Number(payload.reminder_minutes)
        : existing.reminder_minutes,
    repeat:
      payload.repeat !== undefined
        ? ['none', 'monthly', 'yearly'].includes(payload.repeat)
          ? payload.repeat
          : 'none'
        : existing.repeat,
    is_completed:
      payload.is_completed !== undefined
        ? payload.is_completed
          ? 1
          : 0
        : existing.is_completed
        ? 1
        : 0,
    reminder_sent:
      payload.reminder_sent !== undefined
        ? payload.reminder_sent
          ? 1
          : 0
        : existing.reminder_sent
        ? 1
        : 0,
  };

  db.prepare(`
    UPDATE events
    SET title = ?, category = ?, date = ?, time = ?, notes = ?,
        reminder_minutes = ?, repeat = ?, is_completed = ?, reminder_sent = ?
    WHERE id = ?
  `).run(
    next.title,
    next.category,
    next.date,
    next.time,
    next.notes,
    next.reminder_minutes,
    next.repeat,
    next.is_completed,
    next.reminder_sent,
    String(id)
  );

  return getEventById(id);
}

export function deleteEvent(id) {
  const result = db.prepare('DELETE FROM events WHERE id = ?').run(String(id));
  return result.changes > 0;
}

export function getSettings() {
  const rows = db.prepare('SELECT key, value FROM settings').all();
  const out = {
    language: 'en',
    theme: 'light',
    soundEnabled: true,
    enabledReligions: {
      hindu: true,
      muslim: true,
      christian: true,
      sikh: true,
      jain: true,
      buddhist: true,
      national: true,
      panchang: true,
    },
  };

  for (const row of rows) {
    if (row.key === 'initialized') continue;
    try {
      out[row.key] = JSON.parse(row.value);
    } catch {
      out[row.key] = row.value;
    }
  }
  return out;
}

export function saveSettings(next) {
  const upsert = db.prepare('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)');
  if (next.language && ['en', 'hi', 'mr'].includes(next.language)) {
    upsert.run('language', JSON.stringify(next.language));
  }
  if (next.theme && ['light', 'dark'].includes(next.theme)) {
    upsert.run('theme', JSON.stringify(next.theme));
  }
  if (next.soundEnabled !== undefined) {
    upsert.run('soundEnabled', JSON.stringify(Boolean(next.soundEnabled)));
  }
  if (next.enabledReligions && typeof next.enabledReligions === 'object') {
    const current = getSettings().enabledReligions;
    upsert.run(
      'enabledReligions',
      JSON.stringify({ ...current, ...next.enabledReligions })
    );
  }
  return getSettings();
}
