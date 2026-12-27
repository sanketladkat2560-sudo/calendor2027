// =========================================================================
// Shubh Calendar 2027 — Backend Server (Node.js + Express)
// Runs on http://localhost:5000
// =========================================================================
import cors from 'cors';
import express from 'express';
import {
  createEvent,
  deleteEvent,
  getEventById,
  getEvents,
  getFestivalById,
  getFestivals,
  getSettings,
  getStorageMode,
  saveSettings,
  updateEvent,
} from './data/store.js';
import { buildIcsFile } from './utils/icsGenerator.js';

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Validation helper for YYYY-MM-DD dates in 2027
function isValidDate(dateStr) {
  return typeof dateStr === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(dateStr);
}

// 1. Health Check
app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    app: 'Shubh Calendar 2027 API',
    storage: getStorageMode(),
    timestamp: new Date().toISOString(),
  });
});

// 2. Festivals Routes
app.get('/api/festivals', (req, res) => {
  const { month, religion, q } = req.query;
  const list = getFestivals({
    month: month ? Number(month) : undefined,
    religion: religion ? String(religion) : undefined,
    q: q ? String(q) : undefined,
  });
  res.json(list);
});

app.get('/api/festivals/:id', (req, res) => {
  const festival = getFestivalById(req.params.id);
  if (!festival) {
    return res.status(404).json({ error: 'Festival not found' });
  }
  return res.json(festival);
});

// 3. Events CRUD Routes (Business & Personal)
app.get('/api/events', (req, res) => {
  const { month, category } = req.query;
  const list = getEvents({
    month: month ? Number(month) : undefined,
    category: category ? String(category) : undefined,
  });
  res.json(list);
});

app.post('/api/events', (req, res) => {
  const { title, date } = req.body || {};
  if (!title || !String(title).trim()) {
    return res.status(400).json({ error: 'Event title is required.' });
  }
  if (!isValidDate(date)) {
    return res.status(400).json({ error: 'Valid date (YYYY-MM-DD) is required.' });
  }
  const created = createEvent(req.body);
  return res.status(201).json(created);
});

app.put('/api/events/:id', (req, res) => {
  if (req.body?.date !== undefined && !isValidDate(req.body.date)) {
    return res.status(400).json({ error: 'Invalid date format (use YYYY-MM-DD).' });
  }
  const updated = updateEvent(req.params.id, req.body || {});
  if (!updated) {
    return res.status(404).json({ error: 'Event not found' });
  }
  return res.json(updated);
});

app.delete('/api/events/:id', (req, res) => {
  const ok = deleteEvent(req.params.id);
  if (!ok) {
    return res.status(404).json({ error: 'Event not found' });
  }
  return res.json({ deleted: true, id: req.params.id });
});

// 4. Download Event as .ics file (for Phone Calendar Alarm)
app.get('/api/events/:id/ics', (req, res) => {
  const event = getEventById(req.params.id);
  if (!event) {
    return res.status(404).json({ error: 'Event not found' });
  }
  const icsContent = buildIcsFile(event);
  const safeName =
    event.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') ||
    'event';
  res.setHeader('Content-Type', 'text/calendar; charset=utf-8');
  res.setHeader('Content-Disposition', `attachment; filename="${safeName}-2027.ics"`);
  return res.send(icsContent);
});

// 5. Settings Routes
app.get('/api/settings', (_req, res) => {
  res.json(getSettings());
});

app.put('/api/settings', (req, res) => {
  const updated = saveSettings(req.body || {});
  res.json(updated);
});

// 404 fallback for unknown API routes
app.use('/api/*', (_req, res) => {
  res.status(404).json({ error: 'API route not found' });
});

// Global error handler
app.use((err, _req, res, _next) => {
  console.error('Server error:', err);
  res.status(500).json({ error: 'Internal server error' });
});

app.listen(PORT, () => {
  console.log(`Shubh Calendar 2027 API running on http://localhost:${PORT} [${getStorageMode()}]`);
});
