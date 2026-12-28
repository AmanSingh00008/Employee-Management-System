const monthLabel = new Intl.DateTimeFormat("en", { month: "short", year: "numeric", timeZone: "UTC" });
const chartStatuses = new Set(["present", "absent", "late"]);

export function buildMonthlyAttendance(records) {
  const byMonth = new Map();
  for (const record of records) {
    if (typeof record?.date !== "string" || !chartStatuses.has(record.status)) continue;
    // Validate the calendar portion separately: Date.parse may normalize February 30,
    // including in ISO timestamps with an offset. Reject zone-less timestamps so UTC
    // grouping cannot depend on the browser's local time zone.
    const day = /^\d{4}-\d{2}-\d{2}(?=$|T)/.exec(record.date)?.[0];
    if (!day || !/^\d{4}-\d{2}-\d{2}(?:T\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?(?:Z|[+-]\d{2}:\d{2}))?$/.test(record.date)) continue;
    const calendar = new Date(day);
    if (!Number.isFinite(calendar.getTime()) || calendar.toISOString().slice(0, 10) !== day) continue;
    const date = new Date(record.date);
    if (!Number.isFinite(date.getTime())) continue;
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

export function buildLeaveDistribution(records) {
  const entries = [["pending","Pending"],["approved","Approved"],["rejected","Rejected"],["cancelled","Cancelled"],["other","Other / unknown"]];
  const counts = new Map(entries.map(([key]) => [key,0]));
  for (const record of records) {
    const key = String(record?.status ?? "").trim().toLowerCase();
    const status = counts.has(key) ? key : "other";
    counts.set(status, counts.get(status)+1);
  }
  return entries.map(([key,status]) => ({status,count:counts.get(key)}));
}

// Include every status supported by Attendance, not merely the three chart series.
// Unknown/malformed records are counted separately so totals reconcile.
export function buildAttendanceDistribution(records) {
  const entries = [["present", "Present"], ["absent", "Absent"], ["late", "Late"],
    ["half_day", "Half day"], ["on_leave", "On leave"], ["holiday", "Holiday"],
    ["weekend", "Weekend"], ["other", "Other / unknown"]];
  const counts = new Map(entries.map(([key]) => [key, 0]));
  for (const record of records) {
    const status = typeof record?.status === "string" ? record.status.trim().toLowerCase() : "";
    const key = counts.has(status) ? status : "other";
    counts.set(key, counts.get(key) + 1);
  }
  return entries.map(([key, status]) => ({status, count: counts.get(key)}));
}

// Export only aggregate counts from successful API responses. Missing sources
// are labelled unavailable rather than represented by misleading zero counts.
export function buildReportExport({ employees, leaves, attendance, assets, unavailable = [] }) {
  const rows = [["Source", "Metric", "Count"]];
  for (const [source, records] of [["employees", employees], ["leave", leaves], ["attendance", attendance], ["assets", assets]]) {
    if (unavailable.includes(source) || !Array.isArray(records)) {
      rows.push([source, "Unavailable", ""]);
      continue;
    }
    rows.push([source, "Returned records", records.length]);
    if (source === "leave") for (const row of buildLeaveDistribution(records)) rows.push([source, row.status, row.count]);
    if (source === "attendance") {
      for (const row of buildAttendanceDistribution(records)) rows.push([source, row.status, row.count]);
      for (const row of buildMonthlyAttendance(records)) {
        for (const status of ["present", "absent", "late"]) rows.push([source, row.month + " " + status, row[status]]);
      }
    }
    if (source === "assets") for (const row of buildAssetDistribution(records)) rows.push([source, row.name, row.value]);
  }
  return rows;
}
