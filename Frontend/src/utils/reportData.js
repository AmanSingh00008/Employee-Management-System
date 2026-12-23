const monthLabel = new Intl.DateTimeFormat("en", { month: "short", year: "numeric", timeZone: "UTC" });
const chartStatuses = new Set(["present", "absent", "late"]);

export function buildMonthlyAttendance(records) {
  const byMonth = new Map();
  for (const record of records) {
    if (!record?.date || !chartStatuses.has(record.status)) continue;
    const date = new Date(record.date);
    // Date-only API values must round-trip (Date parses some impossible days by rolling into the next month).
    if (typeof record.date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(record.date) &&
        (!Number.isFinite(date.getTime()) || date.toISOString().slice(0,10) !== record.date)) continue;
    if (Number.isNaN(date.getTime())) continue;
    const key = date.toISOString().slice(0, 7);
    const totals = byMonth.get(key) ?? { month: monthLabel.format(date), present: 0, absent: 0, late: 0 };
    totals[record.status] += 1;
    byMonth.set(key, totals);
  }
  return [...byMonth].sort(([left], [right]) => left.localeCompare(right))
    .slice(-6).map(([, totals]) => totals);
}

const assetStatuses = [
  ["assigned", "Assigned", "#4f46e5"],
  ["available", "Available", "#10b981"],
  ["maintenance", "Maintenance", "#f59e0b"],
  ["retired", "Retired", "#94a3b8"],
  ["lost", "Lost", "#ef4444"],
  ["unknown", "Other / unknown", "#64748b"],
];

export function buildAssetDistribution(assets) {
  const counts = new Map(assetStatuses.map(([status]) => [status, 0]));
  for (const asset of assets) {
    const status = String(asset?.status ?? "").trim().toLowerCase();
    const key = counts.has(status) ? status : "unknown";
    counts.set(key, counts.get(key) + 1);
  }
  return assetStatuses.map(([status, name, color]) => ({ name, color, value: counts.get(status) }));
}
