const collator = new Intl.Collator("en-IN", { numeric: true, sensitivity: "base" });

function purchaseDay(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const timestamp = Date.parse(value + "T00:00:00Z");
  if (!Number.isFinite(timestamp) || new Date(timestamp).toISOString().slice(0, 10) !== value) return null;
  return timestamp;
}

export function sortAssets(rows, mode) {
  if (mode === "name" || mode === "tag") {
    const field = mode === "name" ? "name" : "assetTag";
    return [...rows].sort((left, right) => {
      const a = String(left[field] ?? "").trim(), b = String(right[field] ?? "").trim();
      if (!a || !b) return a === b ? 0 : a ? -1 : 1;
      return collator.compare(a, b);
    });
  }
  if (mode === "purchase-oldest" || mode === "purchase-newest") {
    return [...rows].sort((left, right) => {
      const a = purchaseDay(left.purchaseDate), b = purchaseDay(right.purchaseDate);
      if (a === null || b === null) return a === b ? 0 : a === null ? 1 : -1;
      return mode === "purchase-oldest" ? a - b : b - a;
    });
  }
  return rows;
}
