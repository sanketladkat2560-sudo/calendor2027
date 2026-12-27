// =========================================================================
// Automated Backend + SQLite API Test Suite (Node.js built-in node:test)
// Uses an isolated temporary database so calendar.db stays completely clean!
// =========================================================================
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { after, before, test } from 'node:test';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const backendDir = path.join(__dirname, '..');
const testPort = 5055;
const baseUrl = `http://127.0.0.1:${testPort}`;
const tmpDbPath = path.join(os.tmpdir(), `shubh-cal-test-${Date.now()}.db`);

let serverProc;

async function waitForHealth(timeoutMs = 8000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(`${baseUrl}/api/health`);
      if (res.ok) return;
    } catch {
      // retry
    }
    await new Promise((r) => setTimeout(r, 150));
  }
  throw new Error('Test server did not start in time');
}

before(async () => {
  serverProc = spawn(process.execPath, ['server.js'], {
    cwd: backendDir,
    env: { ...process.env, PORT: String(testPort), DB_PATH: tmpDbPath },
    stdio: 'pipe',
  });
  await waitForHealth();
});

after(() => {
  if (serverProc) serverProc.kill();
  for (const suffix of ['', '-wal', '-shm']) {
    try {
      fs.unlinkSync(tmpDbPath + suffix);
    } catch {
      // ignore
    }
  }
});

test('1. Health endpoint reports SQLite storage ok', async () => {
  const res = await fetch(`${baseUrl}/api/health`);
  assert.equal(res.status, 200);
  const data = await res.json();
  assert.equal(data.status, 'ok');
  assert.match(data.storage, /sqlite/i);
});

test('2. Festivals endpoint returns all 78 verified 2027 entries across religions', async () => {
  const res = await fetch(`${baseUrl}/api/festivals`);
  assert.equal(res.status, 200);
  const list = await res.json();
  assert.equal(list.length, 78);

  const religions = new Set(list.map((f) => f.religion));
  for (const r of ['hindu', 'muslim', 'christian', 'sikh', 'jain', 'buddhist', 'national', 'panchang']) {
    assert.ok(religions.has(r), `Missing religion category: ${r}`);
  }
});

test('3. Festivals filtering by month, religion, and EN/HI/MR search works', async () => {
  const jan = await (await fetch(`${baseUrl}/api/festivals?month=1`)).json();
  assert.ok(jan.length >= 8);
  assert.ok(jan.every((f) => f.date.startsWith('2027-01-')));

  const muslim = await (await fetch(`${baseUrl}/api/festivals?religion=muslim`)).json();
  assert.ok(muslim.length >= 5);
  assert.ok(muslim.every((f) => f.religion === 'muslim'));

  const diwaliEn = await (await fetch(`${baseUrl}/api/festivals?q=diwali`)).json();
  assert.ok(diwaliEn.some((f) => f.date === '2027-10-29'));

  const gudiMr = await (
    await fetch(`${baseUrl}/api/festivals?q=${encodeURIComponent('गुढीपाडवा')}`)
  ).json();
  assert.ok(gudiMr.some((f) => f.date === '2027-04-07'));

  const eidHi = await (
    await fetch(`${baseUrl}/api/festivals?q=${encodeURIComponent('ईद')}`)
  ).json();
  assert.ok(eidHi.length >= 2);
});

test('4. Events validation rejects missing title and invalid date', async () => {
  const badTitle = await fetch(`${baseUrl}/api/events`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title: '   ', date: '2027-03-01' }),
  });
  assert.equal(badTitle.status, 400);

  const badDate = await fetch(`${baseUrl}/api/events`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title: 'Invalid Date Event', date: 'not-a-date' }),
  });
  assert.equal(badDate.status, 400);
});

test('5. Events full CRUD + .ics reminder export works end-to-end', async () => {
  // Create
  const createRes = await fetch(`${baseUrl}/api/events`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      title: 'Quarterly Tax Filing',
      category: 'business',
      date: '2027-03-15',
      time: '14:30',
      notes: 'Call CA before submitting.',
      reminder_minutes: 60,
      repeat: 'none',
    }),
  });
  assert.equal(createRes.status, 201);
  const created = await createRes.json();
  assert.equal(created.title, 'Quarterly Tax Filing');
  assert.equal(created.is_completed, false);

  // Update
  const updateRes = await fetch(`${baseUrl}/api/events/${created.id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title: 'Tax Filing Updated', is_completed: true }),
  });
  assert.equal(updateRes.status, 200);
  const updated = await updateRes.json();
  assert.equal(updated.title, 'Tax Filing Updated');
  assert.equal(updated.is_completed, true);

  // Export .ics
  const icsRes = await fetch(`${baseUrl}/api/events/${created.id}/ics`);
  assert.equal(icsRes.status, 200);
  const icsText = await icsRes.text();
  assert.match(icsText, /BEGIN:VCALENDAR/);
  assert.match(icsText, /BEGIN:VALARM/);
  assert.match(icsText, /TRIGGER:-PT60M/);
  assert.match(icsText, /Tax Filing Updated/);

  // Delete
  const delRes = await fetch(`${baseUrl}/api/events/${created.id}`, { method: 'DELETE' });
  assert.equal(delRes.status, 200);

  // Confirm gone
  const delAgain = await fetch(`${baseUrl}/api/events/${created.id}`, { method: 'DELETE' });
  assert.equal(delAgain.status, 404);
});

test('6. Settings save and retrieve language, theme & marker preferences', async () => {
  const putRes = await fetch(`${baseUrl}/api/settings`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      language: 'mr',
      theme: 'dark',
      soundEnabled: false,
      enabledReligions: { panchang: false },
    }),
  });
  assert.equal(putRes.status, 200);

  const got = await (await fetch(`${baseUrl}/api/settings`)).json();
  assert.equal(got.language, 'mr');
  assert.equal(got.theme, 'dark');
  assert.equal(got.soundEnabled, false);
  assert.equal(got.enabledReligions.panchang, false);
  assert.equal(got.enabledReligions.hindu, true);
});
