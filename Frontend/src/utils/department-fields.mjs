// Mirror the department API/model constraints before submitting a form.
export function validateDepartmentFields(form) {
  const name = form.name.trim();
  const code = form.code.trim().toUpperCase();
  const description = form.description.trim();
  if (name.length < 2 || name.length > 100) return "Department name must contain 2–100 characters.";
  if (!code || code.length > 20 || !/^[A-Z0-9_-]+$/.test(code))
    return "Department code must contain 1–20 letters, numbers, underscores or hyphens.";
  if (description.length > 500) return "Description must contain at most 500 characters.";
  return "";
}
