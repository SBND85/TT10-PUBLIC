import { useEffect, useMemo, useState } from 'react'
import { MapContainer, Marker, Popup, TileLayer, useMap } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { DAYS } from '../data/sampleTrip'
import { kindLabel } from '../lib/format'
import { allStops, findStop, osmPlaceLink } from '../lib/stops'
import { useTripState } from '../state/TripState'
import type { PlannedStop } from '../types'

const COLORS: Record<string, string> = {
  sight: '#241c16',
  food: '#9a4318',
  stay: '#1f6b4a',
  transit: '#3d5a80',
}

function pin(kind: string, active: boolean) {
  const size = active ? 18 : 14
  const color = COLORS[kind] ?? '#241c16'
  return L.divIcon({
    className: '',
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
    html: `<span style="display:block;width:${size}px;height:${size}px;border-radius:999px;background:${color};border:2px solid #fffdf8;box-shadow:0 1px 4px rgba(36,28,22,.35)"></span>`,
  })
}

function ViewControl({ stops, focus }: { stops: PlannedStop[]; focus: PlannedStop | null }) {
  const map = useMap()
  const key = `${focus?.id ?? ''}:${stops.map((stop) => stop.id).join(',')}`
  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (focus) {
      map.flyTo([focus.lat, focus.lng], 15, { duration: reduce ? 0 : 0.5 })
      return
    }
    if (stops.length === 1) {
      map.setView([stops[0].lat, stops[0].lng], 14)
      return
    }
    if (stops.length > 1) {
      map.fitBounds(stops.map((stop) => [stop.lat, stop.lng]), { padding: [32, 32], maxZoom: 13 })
    }
  }, [map, key, focus, stops])
  return null
}

export default function MapScreen({ focusStopId }: { focusStopId: string | null }) {
  const { state } = useTripState()
  const [dayId, setDayId] = useState<string>('all')
  const [selectedId, setSelectedId] = useState<string | null>(focusStopId)
  const everything = useMemo(() => allStops(state.customStops), [state.customStops])
  const stops = useMemo(
    () => (dayId === 'all' ? everything : everything.filter((stop) => stop.dayId === dayId)),
    [dayId, everything],
  )
  const selected = stops.find((stop) => stop.id === selectedId) ?? (selectedId ? findStop(state.customStops, selectedId) ?? null : null)

  useEffect(() => {
    if (!focusStopId) return
    setSelectedId(focusStopId)
    const match = findStop(state.customStops, focusStopId)
    if (match) setDayId(match.dayId)
  }, [focusStopId, state.customStops])

  return (
    <div className="grid h-full min-h-0 lg:grid-cols-[320px_1fr]">
      <div className="max-h-48 overflow-auto border-b border-line bg-card lg:max-h-none lg:border-b-0 lg:border-r">
        <div className="flex gap-2 overflow-x-auto p-3">
          <FilterChip label="All days" selected={dayId === 'all'} onClick={() => setDayId('all')} />
          {DAYS.map((day, index) => (
            <FilterChip key={day.id} label={`Day ${index + 1}`} selected={dayId === day.id} onClick={() => setDayId(day.id)} />
          ))}
        </div>
        <ul className="grid gap-1 px-3 pb-3">
          {stops.map((stop) => (
            <li key={stop.id}>
              <button
                type="button"
                onClick={() => setSelectedId(stop.id)}
                className={`min-h-11 w-full rounded-xl px-3 py-2 text-left ${selected?.id === stop.id ? 'bg-ink text-paper' : 'hover:bg-paper'}`}
              >
                <span className="block text-xs font-bold uppercase tracking-wide opacity-70">{stop.time} · {kindLabel(stop.kind)}</span>
                <span className="block text-sm font-semibold">{stop.name}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
      <div className="relative min-h-[50svh] lg:min-h-0">
        <MapContainer center={[38.7223, -9.1393]} zoom={12} className="h-full w-full" scrollWheelZoom>
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <ViewControl stops={stops} focus={selected} />
          {stops.map((stop) => (
            <Marker
              key={stop.id}
              position={[stop.lat, stop.lng]}
              icon={pin(stop.kind, selected?.id === stop.id)}
              eventHandlers={{ click: () => setSelectedId(stop.id) }}
            >
              <Popup>
                <strong>{stop.name}</strong>
                <br />
                {stop.time} · {kindLabel(stop.kind)}
                <br />
                <a href={osmPlaceLink(stop.lat, stop.lng)} target="_blank" rel="noreferrer">Open in OpenStreetMap</a>
              </Popup>
            </Marker>
          ))}
        </MapContainer>
      </div>
    </div>
  )
}

function FilterChip({ label, selected, onClick }: { label: string; selected: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`min-h-11 shrink-0 rounded-full px-3 text-sm font-semibold ${selected ? 'bg-ink text-paper' : 'bg-paper'}`}
    >
      {label}
    </button>
  )
}
