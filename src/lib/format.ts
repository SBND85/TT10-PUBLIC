const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

export function parseIsoDate(iso: string): Date {
  const [year, month, day] = iso.split('-').map(Number)
  return new Date(Date.UTC(year, month - 1, day))
}

export function formatDay(iso: string): string {
  const date = parseIsoDate(iso)
  return `${WEEKDAYS[date.getUTCDay()]} ${date.getUTCDate()} ${MONTHS[date.getUTCMonth()]}`
}

export function formatRange(start: string, end: string): string {
  const a = parseIsoDate(start)
  const b = parseIsoDate(end)
  const sameMonth = a.getUTCMonth() === b.getUTCMonth()
  const startLabel = sameMonth
    ? `${a.getUTCDate()}`
    : `${a.getUTCDate()} ${MONTHS[a.getUTCMonth()]}`
  return `${startLabel}–${b.getUTCDate()} ${MONTHS[b.getUTCMonth()]} ${b.getUTCFullYear()}`
}

export function kindLabel(kind: string): string {
  if (kind === 'sight') return 'Sight'
  if (kind === 'food') return 'Food'
  if (kind === 'stay') return 'Stay'
  if (kind === 'transit') return 'Transit'
  return kind
}
