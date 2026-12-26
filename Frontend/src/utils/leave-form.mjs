export function availableLeaveTypes(types) {
  return types.filter(type => type && type.isActive === true && typeof type._id === "string" && type._id && typeof type.name === "string" && type.name.trim());
}

export function leaveRequestPayload(form, types, now = new Date()) {
  const type = availableLeaveTypes(types).find(type => type._id === form.typeId);
  if (!type) throw new Error("Select an active leave type.");
  const isDate = value => typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value) &&
    Number.isFinite(new Date(value).getTime()) && new Date(value).toISOString().slice(0, 10) === value;
  if (!isDate(form.from) || !isDate(form.to) || form.to < form.from) throw new Error("Please select a valid leave date range.");
  if (form.from < now.toISOString().slice(0, 10)) throw new Error("Past leave dates are not allowed.");
  if (form.from.slice(0,4) !== form.to.slice(0,4)) throw new Error("Create separate requests for different calendar years.");
  const reason = typeof form.reason === "string" ? form.reason.trim() : "";
  if (reason.length < 3 || reason.length > 1000) throw new Error("Reason must contain 3 to 1000 characters.");
  return { leaveTypeId: type._id, startDate: form.from, endDate: form.to, reason };
}
