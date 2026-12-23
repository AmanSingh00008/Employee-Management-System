// Spreadsheet programs may interpret text cells beginning with these characters as formulas.
export function spreadsheetCell(value) {
  const raw = String(value ?? "");
  const safe = /^[\s\uFEFF]*[=+@-]|^[\t\r\n]/.test(raw) ? "'" + raw : raw;
  return `"${safe.replace(/"/g, '""')}"`;
}

export function makeCsv(rows) {
  return rows.map(row => row.map(spreadsheetCell).join(",")).join("\r\n");
}
