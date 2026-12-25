export function loadedFilterOptions(defaults, rows, field, selected) {
  const values = [...defaults, ...rows.map(row => row?.[field]), selected];
  return [...new Set(values.filter(x => typeof x === "string" && x.trim() && x !== "All"))].sort((a,b)=>a.localeCompare(b));
}
