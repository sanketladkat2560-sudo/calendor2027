import { FESTIVALS_2027 } from './data/festivals2027';

// =========================================================================
// API Adapter Layer (Auto-detects PC SQLite Backend vs Standalone Android APK)
// - On Android APK / Capacitor phone app: works 100% OFFLINE in phone storage!
// - On PC browser (http://localhost:5173): connects to Node.js + SQLite!
// =========================================================================
function detectIsNativeApp() {
  try {
    return (
      window.location.protocol === 'capacitor:' ||
      window.location.protocol === 'file:' ||
      Boolean(window.Capacitor?.isNativePlatform?.()) ||
      (window.location.hostname === 'localhost' && !window.location.port)
    );
  } catch {
    return false;
  }
}

export const USE_BACKEND = !detectIsNativeApp();

const STORAGE_KEYS = {
  events: 'shubh_cal_2027_events',
  settings: 'shubh_cal_2027_settings',
};

const DEFAULT_SETTINGS = {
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

function loadLocalEvents() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.events);
    if (!raw) {
      localStorage.setItem(STORAGE_KEYS.events, JSON.stringify([]));
      return [];
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    // Clean up any legacy demo events (evt-sample-*) from earlier builds
    const cleaned = parsed.filter((e) => !String(e?.id || '').startsWith('evt-sample-'));
    if (cleaned.length !== parsed.length) {
      localStorage.setItem(STORAGE_KEYS.events, JSON.stringify(cleaned));
    }
    return cleaned;
  } catch {
    return [];
  }
}

function saveLocalEvents(events) {
  localStorage.setItem(STORAGE_KEYS.events, JSON.stringify(events));
}

export async function fetchFestivals({ month, religion, q } = {}) {
  if (USE_BACKEND) {
    const params = new URLSearchParams();
    if (month) params.set('month', month);
    if (religion && religion !== 'all') params.set('religion', religion);
    if (q) params.set('q', q);
    const res = await fetch(`/api/festivals?${params.toString()}`);
    if (!res.ok) throw new Error('Failed to load festivals');
    return res.json();
  }

  let data = [...FESTIVALS_2027];
  if (month) {
    const prefix = `2027-${String(month).padStart(2, '0')}`;
    data = data.filter((f) => f.date.startsWith(prefix));
  }
  if (religion && religion !== 'all') {
    data = data.filter((f) => f.religion === religion);
  }
  if (q && q.trim()) {
    const query = q.trim().toLowerCase();
    data = data.filter(
      (f) =>
        f.title_en.toLowerCase().includes(query) ||
        f.title_hi.toLowerCase().includes(query) ||
        f.title_mr.toLowerCase().includes(query) ||
        f.desc_en.toLowerCase().includes(query)
    );
  }
  return data;
}

export async function fetchEvents() {
  if (USE_BACKEND) {
    const res = await fetch('/api/events');
    if (!res.ok) throw new Error('Failed to load events');
    return res.json();
  }
  return loadLocalEvents();
}

export async function createEvent(payload) {
  if (USE_BACKEND) {
    const res = await fetch('/api/events', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error('Failed to create event');
    return res.json();
  }

  const events = loadLocalEvents();
  const newEvent = {
    id: `evt-${Date.now()}`,
    title: payload.title.trim(),
    category: payload.category || 'business',
    date: payload.date,
    time: payload.time || '',
    notes: payload.notes || '',
    reminder_minutes:
      typeof payload.reminder_minutes === 'number' ? payload.reminder_minutes : 15,
    repeat: payload.repeat || 'none',
    is_completed: false,
    reminder_sent: false,
    created_at: new Date().toISOString(),
  };
  events.push(newEvent);
  saveLocalEvents(events);
  return newEvent;
}

export async function updateEvent(id, payload) {
  if (USE_BACKEND) {
    const res = await fetch(`/api/events/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error('Failed to update event');
    return res.json();
  }

  const events = loadLocalEvents();
  const idx = events.findIndex((e) => String(e.id) === String(id));
  if (idx === -1) throw new Error('Event not found');
  events[idx] = { ...events[idx], ...payload };
  saveLocalEvents(events);
  return events[idx];
}

export async function deleteEvent(id) {
  if (USE_BACKEND) {
    const res = await fetch(`/api/events/${id}`, { method: 'DELETE' });
    if (!res.ok) throw new Error('Failed to delete event');
    return res.json();
  }

  const events = loadLocalEvents().filter((e) => String(e.id) !== String(id));
  saveLocalEvents(events);
  return { deleted: true, id };
}

export async function loadSettings() {
  if (USE_BACKEND) {
    const res = await fetch('/api/settings');
    if (!res.ok) throw new Error('Failed to load settings');
    const data = await res.json();
    return { ...DEFAULT_SETTINGS, ...data };
  }
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.settings);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw);
    return {
      ...DEFAULT_SETTINGS,
      ...parsed,
      enabledReligions: {
        ...DEFAULT_SETTINGS.enabledReligions,
        ...(parsed.enabledReligions || {}),
      },
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

let settingsQueue = Promise.resolve();

export async function saveSettings(settings) {
  if (USE_BACKEND) {
    settingsQueue = settingsQueue
      .catch(() => {})
      .then(() =>
        fetch('/api/settings', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(settings),
        })
      );
    await settingsQueue;
    return settings;
  }
  localStorage.setItem(STORAGE_KEYS.settings, JSON.stringify(settings));
  return settings;
}
