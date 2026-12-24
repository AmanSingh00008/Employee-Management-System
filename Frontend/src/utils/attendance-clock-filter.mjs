export function matchesClockFilter(record, filter) {
  if (filter === 'incomplete') return ['Present','Late'].includes(record.status) && (!record.checkIn || !record.checkOut);
  if (filter === 'complete') return Boolean(record.checkIn && record.checkOut);
  return true;
}
