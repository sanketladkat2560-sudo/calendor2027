// Server-side .ics calendar reminder generator
// Lets users download any event into Google Calendar, Apple Calendar, or Android Calendar

function escapeIcs(text = '') {
  return String(text)
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/\n/g, '\\n');
}

function compactDate(isoDate) {
  return String(isoDate).replace(/-/g, '');
}

export function buildIcsFile(event) {
  const uid = `${event.id}@shubhcalendar2027.local`;
  const stamp = new Date().toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
  const title = event.title || 'Shubh Calendar Event';
  const description = event.notes || '';
  const reminderMinutes =
    typeof event.reminder_minutes === 'number' && event.reminder_minutes >= 0
      ? event.reminder_minutes
      : 60;

  let dateLines;
  if (event.time && /^\d{2}:\d{2}$/.test(event.time)) {
    const [hh, mm] = event.time.split(':').map(Number);
    const start = `${compactDate(event.date)}T${String(hh).padStart(2, '0')}${String(mm).padStart(2, '0')}00`;
    const endHour = String((hh + 1) % 24).padStart(2, '0');
    const end = `${compactDate(event.date)}T${endHour}${String(mm).padStart(2, '0')}00`;
    dateLines = [`DTSTART:${start}`, `DTEND:${end}`];
  } else {
    const d = compactDate(event.date);
    dateLines = [`DTSTART;VALUE=DATE:${d}`, `DTEND;VALUE=DATE:${d}`];
  }

  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Shubh Calendar 2027//Backend API//EN',
    'BEGIN:VEVENT',
    `UID:${uid}`,
    `DTSTAMP:${stamp}`,
    ...dateLines,
    `SUMMARY:${escapeIcs(title)}`,
    `DESCRIPTION:${escapeIcs(description)}`,
    'BEGIN:VALARM',
    'ACTION:DISPLAY',
    `DESCRIPTION:${escapeIcs(title)}`,
    `TRIGGER:-PT${Math.max(0, reminderMinutes)}M`,
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');
}
