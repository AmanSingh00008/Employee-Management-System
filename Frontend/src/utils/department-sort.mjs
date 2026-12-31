const collator = new Intl.Collator("en", { numeric: true, sensitivity: "base" });
const compareText = (left, right) => collator.compare(String(left ?? ""), String(right ?? ""));
const employeeCount = (value) => Number.isSafeInteger(value) && value >= 0 ? value : -1;

export function sortDepartments(departments, mode) {
  if (!["name-asc", "name-desc", "code-asc", "employees-desc"].includes(mode)) return [...departments];

  return [...departments].sort((left, right) => {
    const byName = compareText(left.name, right.name);
    const byCode = compareText(left.code, right.code);
    const byId = compareText(left.id, right.id);
    if (mode === "name-asc") return byName || byCode || byId;
    if (mode === "name-desc") return -byName || byCode || byId;
    if (mode === "code-asc") return byCode || byName || byId;
    return employeeCount(right.employeeCount) - employeeCount(left.employeeCount) || byName || byCode || byId;
  });
}
