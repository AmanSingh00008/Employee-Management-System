export function matchesDirectorySearch(query, fields) {
  const terms = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
  const values = fields.filter((value) => typeof value === "string")
    .map((value) => value.toLowerCase());
  return terms.every((term) => values.some((value) => value.includes(term)));
}
