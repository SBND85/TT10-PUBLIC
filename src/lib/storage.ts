import { DAYS } from '../data/sampleTrip'
import type { CustomStop, DeviceState } from '../types'

export const STORAGE_KEY = 'tt10-public-sample-v1'

const DAY_IDS = new Set(DAYS.map((day) => day.id))

export function emptyState(): DeviceState {
  return { doneStopIds: [], doneCheckIds: [], customStops: [] }
}

function asStringList(value: unknown): string[] {
  if (!Array.isArray(value)) return []
  return value.filter((item): item is string => typeof item === 'string' && item.length > 0 && item.length < 80)
}

function asCustomStop(value: unknown): CustomStop | null {
  if (!value || typeof value !== 'object') return null
  const row = value as Partial<CustomStop>
  if (typeof row.id !== 'string' || typeof row.dayId !== 'string' || typeof row.name !== 'string') return null
  if (!DAY_IDS.has(row.dayId)) return null
  if (row.kind !== 'sight' && row.kind !== 'food' && row.kind !== 'transit') return null
  const name = row.name.trim()
  if (!name || name.length > 80) return null
  const time = typeof row.time === 'string' && /^\d{2}:\d{2}$/.test(row.time) ? row.time : '12:00'
  const note = typeof row.note === 'string' ? row.note.slice(0, 180) : ''
  return { id: row.id.slice(0, 80), dayId: row.dayId, name, time, kind: row.kind, note }
}

export function parseState(raw: string | null): DeviceState {
  if (!raw) return emptyState()
  try {
    const data = JSON.parse(raw) as Partial<DeviceState>
    const customStops = Array.isArray(data.customStops)
      ? data.customStops.map(asCustomStop).filter((item): item is CustomStop => item !== null).slice(0, 40)
      : []
    return {
      doneStopIds: asStringList(data.doneStopIds).slice(0, 200),
      doneCheckIds: asStringList(data.doneCheckIds).slice(0, 40),
      customStops,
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
