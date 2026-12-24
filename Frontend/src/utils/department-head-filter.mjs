export function matchesHeadFilter(department, filter) {
  if (filter === 'assigned') return Boolean(department.headId);
  if (filter === 'unassigned') return !department.headId;
  return true;
}
