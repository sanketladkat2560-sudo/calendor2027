// Reminder helpers: Web Audio chime sound + Browser Notification API + Due checker

export function playReminderChime() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const notes = [523.25, 659.25, 783.99]; // C5 - E5 - G5 pleasant bell chime
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      const start = ctx.currentTime + i * 0.14;
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.exponentialRampToValueAtTime(0.18, start + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.45);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.48);
    });
  } catch {
    // Audio playback may be blocked until user interaction
  }
}

export async function requestNotificationPermission() {
  if (typeof Notification === 'undefined') return 'unsupported';
  if (Notification.permission === 'granted') return 'granted';
  try {
    return await Notification.requestPermission();
  } catch {
    return 'denied';
  }
}

export function getNotificationPermissionState() {
  if (typeof Notification === 'undefined') return 'unsupported';
  return Notification.permission;
}

export function sendBrowserNotification(title, body) {
  if (typeof Notification === 'undefined' || Notification.permission !== 'granted') return;
  try {
    if (navigator.serviceWorker && navigator.serviceWorker.controller) {
      navigator.serviceWorker.ready.then((reg) => {
        reg.showNotification(title, {
          body,
          icon: '/icon.svg',
          badge: '/icon.svg',
          tag: 'shubh-calendar-reminder',
        });
      });
    } else {
      new Notification(title, { body, icon: '/icon.svg' });
    }
  } catch {
    // Ignore notification errors in restricted contexts
  }
}

export function getDueReminders(events, now = new Date()) {
  const due = [];
  for (const evt of events) {
    if (evt.is_completed || evt.reminder_sent) continue;
    if (typeof evt.reminder_minutes !== 'number' || evt.reminder_minutes < 0) continue;
    const timeStr = evt.time || '09:00';
    const [y, m, d] = evt.date.split('-').map(Number);
    const [hh, mm] = timeStr.split(':').map(Number);
    const eventTime = new Date(y, m - 1, d, hh, mm, 0);
    const triggerTime = new Date(eventTime.getTime() - evt.reminder_minutes * 60 * 1000);
    // Fire if we are within triggerTime and 12 hours past eventTime
    if (now >= triggerTime && now.getTime() <= eventTime.getTime() + 12 * 60 * 60 * 1000) {
      due.push(evt);
    }
  }
  return due;
}
