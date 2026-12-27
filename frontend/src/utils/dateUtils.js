// Simple helper functions for working with 2027 calendar dates

export function pad2(n) {
  return String(n).padStart(2, '0');
}

export function formatISODate(year, monthIndex, day) {
  return `${year}-${pad2(monthIndex + 1)}-${pad2(day)}`;
}

export function parseISODate(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  return { year: y, monthIndex: m - 1, day: d };
}

export function getMonthDaysGrid(year, monthIndex) {
  const firstDayOfWeek = new Date(year, monthIndex, 1).getDay(); // 0 = Sun
  const totalDays = new Date(year, monthIndex + 1, 0).getDate();
  const cells = [];

  for (let i = 0; i < firstDayOfWeek; i++) {
    cells.push(null);
  }
  for (let d = 1; d <= totalDays; d++) {
    cells.push({
      day: d,
      iso: formatISODate(year, monthIndex, d),
      weekday: (firstDayOfWeek + d - 1) % 7,
    });
  }
  return cells;
}

export function getTodayIn2027() {
  const now = new Date();
  if (now.getFullYear() === 2027) {
    return formatISODate(2027, now.getMonth(), now.getDate());
  }
  return '2027-01-01';
}

export function formatReadableDate(iso, t) {
  const { year, monthIndex, day } = parseISODate(iso);
  const dt = new Date(year, monthIndex, day);
  const weekday = t.weekdaysFull[dt.getDay()];
  const month = t.months[monthIndex];
  return `${weekday}, ${day} ${month} ${year}`;
}

export function formatTime12h(timeStr) {
  if (!timeStr) return '';
  const [hh, mm] = timeStr.split(':').map(Number);
  const period = hh >= 12 ? 'PM' : 'AM';
  const h12 = hh % 12 === 0 ? 12 : hh % 12;
  return `${h12}:${pad2(mm)} ${period}`;
}

export function getFestivalText(festival, lang) {
  const title = festival[`title_${lang}`] || festival.title_en;
  const desc = festival[`desc_${lang}`] || festival.desc_en;
  return { title, desc };
}
