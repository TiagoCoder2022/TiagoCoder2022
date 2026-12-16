export const escapeXml = (s) =>
  String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;');

// Contributions per calendar month for the last 12 months, oldest first: [{ label: 'JAN', total }].
export function monthlySeries(days) {
  const byMonth = new Map();
  for (const d of days) {
    if (!d.date) continue;
    const key = d.date.slice(0, 7);
    byMonth.set(key, (byMonth.get(key) || 0) + d.count);
  }
  return [...byMonth.entries()]
    .sort((a, b) => a[0].localeCompare(b[0]))
    .slice(-12)
    .map(([key, total]) => ({
      label: new Date(key + '-01T00:00:00Z').toLocaleDateString('en-US', { month: 'short', timeZone: 'UTC' }).toUpperCase(),
      total,
    }));
}
