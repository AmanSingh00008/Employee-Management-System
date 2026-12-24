export function attendanceDepartments(records) {
  return [...new Set(records.map(record => record.department).filter(value => typeof value === 'string' && value.trim() && value !== 'All'))].sort((a,b) => a.localeCompare(b, undefined, {numeric:true}));
}
