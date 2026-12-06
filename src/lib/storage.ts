import { parseIsoDate, tripDayCount } from './dates'
import type { CheckItem, DeviceState, Phrase, Stop, StopKind, Trip } from '../types'

export const STORAGE_KEY = 'tt10-public-trip-v1'

const KINDS = new Set<StopKind>(['sight', 'food', 'stay', 'transit'])

export function emptyState(): DeviceState {
  return { trip: null, stops: [], checks: [], phrases: [] }
}

function text(value: unknown, max: number): string {
  return typeof value === 'string' ? value.trim().slice(0, max) : ''
}

function asTrip(value: unknown): Trip | null {
  if (!value || typeof value !== 'object') return null
  const row = value as Partial<Trip>
  const title = text(row.title, 80)
  const startDate = text(row.startDate, 10)
  const endDate = text(row.endDate, 10)
  if (!title || !parseIsoDate(startDate) || tripDayCount(startDate, endDate) === null) return null
  return {
    id: text(row.id, 80) || 'trip',
    title,
    place: text(row.place, 80),
    startDate,
    endDate,
  }
}

function asStop(value: unknown, days: Set<string>): Stop | null {
  if (!value || typeof value !== 'object') return null
  const row = value as Partial<Stop>
  const name = text(row.name, 80)
  const day = text(row.day, 10)
  if (!name || !days.has(day) || !KINDS.has(row.kind as StopKind)) return null
  const time = typeof row.time === 'string' && /^\d{2}:\d{2}$/.test(row.time) ? row.time : '09:00'
  const lat = typeof row.lat === 'number' && Number.isFinite(row.lat) ? row.lat : undefined
  const lng = typeof row.lng === 'number' && Number.isFinite(row.lng) ? row.lng : undefined
  return {
    id: text(row.id, 80) || `stop-${name}`,
    day,
    name,
    kind: row.kind as StopKind,
    time,
    note: text(row.note, 180),
    done: row.done === true,
    lat,
    lng,
  }
}

function asCheck(value: unknown): CheckItem | null {
  if (!value || typeof value !== 'object') return null
  const row = value as Partial<CheckItem>
  const label = text(row.label, 120)
  if (!label) return null
  return { id: text(row.id, 80) || label, label, done: row.done === true }
}

function asPhrase(value: unknown): Phrase | null {
  if (!value || typeof value !== 'object') return null
  const row = value as Partial<Phrase>
  const phraseText = text(row.text, 160)
  if (!phraseText) return null
  const lang = text(row.lang, 16) || 'en'
  return { id: text(row.id, 80) || phraseText, text: phraseText, meaning: text(row.meaning, 160), lang }
}

export function parseState(raw: string | null): DeviceState {
  if (!raw) return emptyState()
  try {
    const data = JSON.parse(raw) as Partial<DeviceState>
    const trip = asTrip(data.trip)
    if (!trip) return emptyState()
    const days = new Set<string>()
    const cursor = parseIsoDate(trip.startDate)
    const count = tripDayCount(trip.startDate, trip.endDate) ?? 0
    if (cursor) {
      for (let index = 0; index < count; index += 1) {
        const date = new Date(cursor)
        date.setUTCDate(cursor.getUTCDate() + index)
        const month = String(date.getUTCMonth() + 1).padStart(2, '0')
        const day = String(date.getUTCDate()).padStart(2, '0')
        days.add(`${date.getUTCFullYear()}-${month}-${day}`)
      }
    }
    return {
      trip,
      stops: Array.isArray(data.stops) ? data.stops.map((item) => asStop(item, days)).filter((item): item is Stop => item !== null).slice(0, 200) : [],
      checks: Array.isArray(data.checks) ? data.checks.map(asCheck).filter((item): item is CheckItem => item !== null).slice(0, 100) : [],
      phrases: Array.isArray(data.phrases) ? data.phrases.map(asPhrase).filter((item): item is Phrase => item !== null).slice(0, 200) : [],
    }
  } catch {
    return emptyState()
  }
}

export function loadState(): DeviceState {
  if (typeof localStorage === 'undefined') return emptyState()
  return parseState(localStorage.getItem(STORAGE_KEY))
}

export function saveState(state: DeviceState): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
}
