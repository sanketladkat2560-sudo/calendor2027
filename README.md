# Shubh Calendar 2027 (शुभ कॅलेंडर २०२७ / शुभ कैलेंडर 2027)

A full-stack, mobile-first **Traditional Indian Calendar PWA** with multi-religion 2027 festivals, 3 languages (**English, हिंदी, मराठी**), **Light & Dark modes**, **Business & Personal events**, **Reminders**, and **SQLite Database** storage.

## Quick Start (Easy Way)
Double-click **`start-app.bat`** — it starts both servers and opens `http://localhost:5173` automatically!

## Manual Start (Terminal / PowerShell)
1. **Backend + SQLite Database** (Port 5000):
   ```powershell
   cd backend
   node server.js
   ```
2. **Frontend App** (Port 5173):
   ```powershell
   cd frontend
   npm.cmd run dev
   ```
3. Open **http://localhost:5173** in your browser (or your phone on the same Wi-Fi network using the `Network:` URL printed by Vite).

## Run Automated Tests
```powershell
node --test backend/tests/api.test.js
```

## Project Structure
- `frontend/` — React + Vite + Tailwind CSS + PWA (`manifest.json`, `sw.js`)
- `backend/` — Node.js + Express REST API + `.ics` calendar export
- `backend/data/calendar.db` — SQLite database (`festivals`, `events`, `settings`)
- `backend/tests/api.test.js` — Automated API & database test suite
