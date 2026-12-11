// Dates are passed around as local "YYYY-MM-DD" strings, the same format
// the database uses for Saabumiskuupäev and Lahkumiskuupäev.

export function toIsoDate(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function parseIsoDate(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function addDays(iso, days) {
  const date = parseIsoDate(iso);
  date.setDate(date.getDate() + days);
  return toIsoDate(date);
}

export function today() {
  return toIsoDate(new Date());
}

const shortDate = new Intl.DateTimeFormat('en-GB', {
  weekday: 'short',
  day: 'numeric',
  month: 'short',
});

// "2026-12-18" -> "Fri 18 Dec" (some browsers put a comma after the weekday)
export function formatShortDate(iso) {
  return shortDate.format(parseIsoDate(iso)).replace(',', '');
}
