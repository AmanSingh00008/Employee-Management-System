function normalizeSearchText(value) {
  return value.normalize("NFKC").toLowerCase();
}

export function matchesDirectorySearch(query, fields) {
  const terms = normalizeSearchText(query).trim().split(/\s+/).filter(Boolean);
  const values = fields.filter((value) => typeof value === "string").map(normalizeSearchText);
  return terms.every((term) => values.some((value) => value.includes(term)));
}

export function matchesDirectoryFilter(value, selected, all = "All") {
  return selected === all || value === selected;
}
