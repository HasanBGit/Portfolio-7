const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

/**
 * A sortable number for a date written as "24 Oct 2026", "Oct 2026", "2026" or "Present"/"now".
 * Larger is more recent, so sorting by it descending lists newest first.
 */
export function dateValue(s: string): number {
  if (/present|now/i.test(s)) return Infinity
  const year = Number(s.match(/\b(20\d\d)\b/)?.[1] ?? 0)
  const m = MONTHS.findIndex((x) => s.includes(x))
  const day = Number(s.match(/^(\d{1,2}) /)?.[1] ?? 0)
  return year * 10000 + (m + 1) * 100 + day
}

/** Newest first by `start`, and when two start together, the one still running (or ending later) first. */
export const newestFirst = <T,>(items: T[], start: (t: T) => string, end: (t: T) => string = start) =>
  [...items].sort((a, b) => dateValue(start(b)) - dateValue(start(a)) || dateValue(end(b)) - dateValue(end(a)))
