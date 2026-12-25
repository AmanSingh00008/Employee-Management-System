const collator = new Intl.Collator(undefined, { numeric: true, sensitivity: "base" });
const name = value => String(value ?? "").trim();
function joinDate(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const date = new Date(value);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value ? date.getTime() : null;
}
export function sortEmployeeDirectory(rows, mode) {
  if (!["name", "newest", "oldest"].includes(mode)) return rows;
  return [...rows].sort((a,b) => {
    if (mode !== "name") {
      const left = joinDate(a.joined), right = joinDate(b.joined);
      if (left === null || right === null) {
        if (left !== right) return left === null ? 1 : -1;
      } else if (left !== right) return mode === "newest" ? right - left : left - right;
    }
    const left = name(a.name), right = name(b.name);
    if (!left || !right) return left === right ? 0 : left ? -1 : 1;
    return collator.compare(left,right);
  });
}
