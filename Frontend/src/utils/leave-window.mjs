function calendarDate(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0,10) === value;
}
export function validLeaveWindow(start, end) {
  return (!start || calendarDate(start)) && (!end || calendarDate(end)) && (!start || !end || start <= end);
}
export function overlapsLeaveWindow(leave, start, end) {
  if (!validLeaveWindow(start,end)) return false;
  if (!start && !end) return true;
  const {from,to} = leave;
  if (!calendarDate(from) || !calendarDate(to) || from > to) return false;
  return (!start || to >= start) && (!end || from <= end);
}
