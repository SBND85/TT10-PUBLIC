import { DAYS } from '../data/sampleTrip'
import type { CustomStop, PlannedStop } from '../types'

export function stopsForDay(dayId: string, customStops: CustomStop[]): PlannedStop[] {
  const day = DAYS.find((item) => item.id === dayId)
  if (!day) return []
  const seeded: PlannedStop[] = day.stops.map((stop) => ({ ...stop, dayId, custom: false }))
  const added: PlannedStop[] = customStops
    .filter((stop) => stop.dayId === dayId)
    .map((stop, index) => ({
      id: stop.id,
      dayId,
      name: stop.name,
      kind: stop.kind,
      time: stop.time,
      minutes: 45,
      lat: day.center.lat + index * 0.0015,
      lng: day.center.lng + index * 0.0015,
      area: day.area,
      note: stop.note || 'Added on this device. The pin sits in this day’s area.',
      placeholder: true,
      custom: true,
    }))
  return [...seeded, ...added].sort((a, b) => a.time.localeCompare(b.time) || a.name.localeCompare(b.name))
}

export function allStops(customStops: CustomStop[]): PlannedStop[] {
  return DAYS.flatMap((day) => stopsForDay(day.id, customStops))
}

export function findStop(customStops: CustomStop[], id: string): PlannedStop | undefined {
  return allStops(customStops).find((stop) => stop.id === id)
}

export function osmPlaceLink(lat: number, lng: number): string {
  return `https://www.openstreetmap.org/?mlat=${lat}&mlon=${lng}#map=16/${lat}/${lng}`
}

export function osmDayRoute(stops: PlannedStop[]): string | null {
  const points = stops.filter((stop) => Number.isFinite(stop.lat) && Number.isFinite(stop.lng))
  if (points.length < 2) return null
  const route = points.map((stop) => `${stop.lat}%2C${stop.lng}`).join('%3B')
  return `https://www.openstreetmap.org/directions?engine=fossgis_osrm_foot&route=${route}`
}
