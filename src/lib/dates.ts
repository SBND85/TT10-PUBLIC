const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

const ISO = /^\d{4}-\d{2}-\d{2}$/
export const MAX_TRIP_DAYS = 21

export function parseIsoDate(iso: string): Date | null {
  if (!ISO.test(iso)) return null
  const [year, month, day] = iso.split('-').map(Number)
  const date = new Date(Date.UTC(year, month - 1, day))
  if (date.getUTCFullYear() !== year || date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) return null
  return date
}

export function formatDay(iso: string): string {
  const date = parseIsoDate(iso)
  if (!date) return iso
  return `${WEEKDAYS[date.getUTCDay()]} ${date.getUTCDate()} ${MONTHS[date.getUTCMonth()]}`
}

export function formatRange(start: string, end: string): string {
  const a = parseIsoDate(start)
  const b = parseIsoDate(end)
  if (!a || !b) return `${start} – ${end}`
  const sameMonth = a.getUTCMonth() === b.getUTCMonth() && a.getUTCFullYear() === b.getUTCFullYear()
  const startLabel = sameMonth ? `${a.getUTCDate()}` : `${a.getUTCDate()} ${MONTHS[a.getUTCMonth()]}`
  return `${startLabel}–${b.getUTCDate()} ${MONTHS[b.getUTCMonth()]} ${b.getUTCFullYear()}`
}

export function tripDayCount(start: string, end: string): number | null {
  const first = parseIsoDate(start)
  const last = parseIsoDate(end)
  if (!first || !last) return null
  const diff = Math.round((last.getTime() - first.getTime()) / 86_400_000) + 1
  if (diff < 1 || diff > MAX_TRIP_DAYS) return null
  return diff
}

export function eachDay(start: string, end: string): string[] {
  const count = tripDayCount(start, end)
  const first = parseIsoDate(start)
  if (!count || !first) return []
  const days: string[] = []
  for (let index = 0; index < count; index += 1) {
    const date = new Date(first)
    date.setUTCDate(first.getUTCDate() + index)
    const month = String(date.getUTCMonth() + 1).padStart(2, '0')
    const day = String(date.getUTCDate()).padStart(2, '0')
    days.push(`${date.getUTCFullYear()}-${month}-${day}`)
  }
  return days
}

export function tripError(title: string, start: string, end: string): string | null {
  if (!title.trim()) return 'Give the trip a name.'
  if (!parseIsoDate(start) || !parseIsoDate(end)) return 'Choose a start and an end date.'
  const count = tripDayCount(start, end)
  if (count === null) {
    const first = parseIsoDate(start)
    const last = parseIsoDate(end)
    if (first && last && last < first) return 'The end date is before the start date.'
    return `Keep the trip to ${MAX_TRIP_DAYS} days or fewer.`
  }
  return null
}
