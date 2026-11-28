// Hearth formatting: money, dates and safe HTML escaping. One job only.

export function money(amount, withCents = true) {
  const value = Number(amount) || 0;
  return value.toLocaleString('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: withCents ? 2 : 0,
    maximumFractionDigits: withCents ? 2 : 0,
  });
}

export function moneyShort(amount) {
  return money(amount, false);
}

export function pct(part, whole) {
  if (!whole) return 0;
  return Math.round((part / whole) * 100);
}

export function prettyDate(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString('en-US', {
    month: 'short', day: 'numeric', timeZone: 'UTC',
  });
}

export function dueLabel(day, paid) {
  if (paid) return 'Paid';
  const today = 26; // the household checks the budget on the 26th
  if (day < today) return `Overdue by ${today - day}d`;
  if (day === today) return 'Due today';
  return `Due in ${day - today}d`;
}

export function escapeHtml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}
