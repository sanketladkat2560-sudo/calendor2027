// Generates a standard .ics calendar file so users can save any event
// or festival directly to their phone's native Calendar app with an alarm!

function escapeIcsText(str = '') {
  return String(str)
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/\n/g, '\\n');
}

function toIcsDateCompact(isoDate) {
  return isoDate.replace(/-/g, '');
}

function toIcsDateTimeLocal(isoDate, timeStr = '09:00') {
  const [hh, mm] = (timeStr || '09:00').split(':');
  return `${toIcsDateCompact(isoDate)}T${hh.padStart(2, '0')}${mm.padStart(2, '0')}00`;
}

export function downloadEventIcs(item) {
  const uid = `${item.id || Date.now()}@shubhcalendar2027`;
  const nowStamp = new Date().toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
  const title = item.title || 'Shubh Calendar Event';
  const desc = item.notes || item.description || '';
  const hasTime = Boolean(item.time);
  const reminderMins =
    typeof item.reminder_minutes === 'number' && item.reminder_minutes >= 0
      ? item.reminder_minutes
      : 60;

  let dateLines;
  if (hasTime) {
    const start = toIcsDateTimeLocal(item.date, item.time);
    const [hh, mm] = item.time.split(':').map(Number);
    const endHour = String((hh + 1) % 24).padStart(2, '0');
    const end = `${toIcsDateCompact(item.date)}T${endHour}${String(mm).padStart(2, '0')}00`;
    dateLines = [`DTSTART:${start}`, `DTEND:${end}`];
  } else {
    const d = toIcsDateCompact(item.date);
    dateLines = [`DTSTART;VALUE=DATE:${d}`, `DTEND;VALUE=DATE:${d}`];
  }

  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Shubh Calendar 2027//EN',
    'BEGIN:VEVENT',
    `UID:${uid}`,
    `DTSTAMP:${nowStamp}`,
    ...dateLines,
    `SUMMARY:${escapeIcsText(title)}`,
    `DESCRIPTION:${escapeIcsText(desc)}`,
    'BEGIN:VALARM',
    'ACTION:DISPLAY',
    `DESCRIPTION:${escapeIcsText(title)}`,
    `TRIGGER:-PT${Math.max(0, reminderMins)}M`,
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ];

  const blob = new Blob([lines.join('\r\n')], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') || 'event'}-2027.ics`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
