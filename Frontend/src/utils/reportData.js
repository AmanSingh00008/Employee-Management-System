const monthLabel = new Intl.DateTimeFormat("en", { month: "short", year: "numeric", timeZone: "UTC" });
const chartStatuses = new Set(["present", "absent", "late"]);

export function buildMonthlyAttendance(records) {
  const byMonth = new Map();
  for (const record of records) {
    if (!record?.date || !chartStatuses.has(record.status)) continue;
    const date = new Date(record.date);
    if (Number.isNaN(date.getTime())) continue;
    const key = date.toISOString().slice(0, 7);
    const totals = byMonth.get(key) ?? { month: monthLabel.format(date), present: 0, absent: 0, late: 0 };
    totals[record.status] += 1;
    byMonth.set(key, totals);
  }
  return [...byMonth].sort(([left], [right]) => left.localeCompare(right))
    .slice(-6).map(([, totals]) => totals);
}
