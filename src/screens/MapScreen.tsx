import { useEffect, useState, type FormEvent } from 'react'
import { MapContainer, Marker, Popup, TileLayer, useMap, useMapEvents } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { searchPlaces } from '../lib/geo'
import { kindLabel } from '../lib/format'
import { useTripState } from '../state/TripState'
import type { PlaceHit, Stop } from '../types'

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

function MapTools({
  selected,
  onPick,
}: {
  selected: Stop | null
  onPick: (lat: number, lng: number) => void
}) {
  const map = useMap()
  useMapEvents({
    click(event) {
      if (selected) onPick(event.latlng.lat, event.latlng.lng)
    },
  })
  useEffect(() => {
    if (selected?.lat === undefined || selected.lng === undefined) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    map.flyTo([selected.lat, selected.lng], 14, { duration: reduce ? 0 : 0.45 })
  }, [map, selected])
  return null
}

export default function MapScreen({ focusStopId }: { focusStopId: string | null }) {
  const { state, updateStop } = useTripState()
  const [selectedId, setSelectedId] = useState<string | null>(focusStopId)
  const [query, setQuery] = useState('')
  const [hits, setHits] = useState<PlaceHit[]>([])
  const [searchNote, setSearchNote] = useState('')
  const selected = state.stops.find((stop) => stop.id === selectedId) ?? null
  const pinned = state.stops.filter((stop) => stop.lat !== undefined && stop.lng !== undefined)

  useEffect(() => {
    if (focusStopId) setSelectedId(focusStopId)
  }, [focusStopId])

  async function onSearch(event: FormEvent) {
    event.preventDefault()
    setSearchNote('')
    try {
      const found = await searchPlaces(query)
      setHits(found)
      if (found.length === 0) setSearchNote('No matches. Select a stop and tap the map instead.')
    } catch {
      setHits([])
      setSearchNote('Search is unavailable. Select a stop and tap the map to drop a pin.')
    }
  }

  function useHit(hit: PlaceHit) {
    if (!selected) {
      setSearchNote('Select a stop first, then choose a match to pin it.')
      return
    }
    updateStop(selected.id, { lat: hit.lat, lng: hit.lng })
    setSearchNote(`Pinned ${selected.name}.`)
  }

  return (
    <div className="grid h-full min-h-0 lg:grid-cols-[320px_1fr]">
      <div className="max-h-64 overflow-auto border-b border-line bg-card lg:max-h-none lg:border-b-0 lg:border-r">
        <form onSubmit={onSearch} className="grid gap-2 p-3">
          <label className="text-sm font-semibold">
            Find a place
            <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search OpenStreetMap" className="mt-1 min-h-11 w-full rounded-xl border border-line bg-paper px-3 font-normal" />
          </label>
          <button type="submit" className="min-h-11 rounded-xl bg-ink px-3 text-sm font-semibold text-paper">Search</button>
          {searchNote && <p className="text-xs text-muted">{searchNote}</p>}
          <ul className="grid gap-1">
            {hits.map((hit) => (
              <li key={`${hit.lat}-${hit.lng}-${hit.name}`}>
                <button type="button" onClick={() => useHit(hit)} className="min-h-11 w-full rounded-xl px-2 text-left text-sm hover:bg-paper">{hit.name}</button>
              </li>
            ))}
          </ul>
        </form>
        <p className="px-3 text-xs text-muted">Select a stop, then tap the map to drop its pin.</p>
        <ul className="grid gap-1 px-3 py-3">
          {state.stops.length === 0 && <li className="text-sm text-muted">Add a stop in Plan first.</li>}
          {state.stops.map((stop) => (
            <li key={stop.id}>
              <button type="button" onClick={() => setSelectedId(stop.id)} className={`min-h-11 w-full rounded-xl px-3 py-2 text-left ${selected?.id === stop.id ? 'bg-ink text-paper' : 'hover:bg-paper'}`}>
                <span className="block text-xs font-bold uppercase tracking-wide opacity-70">{stop.day} · {kindLabel(stop.kind)}</span>
                <span className="block text-sm font-semibold">{stop.name}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
      <div className="relative min-h-[50svh] lg:min-h-0">
        <MapContainer center={[20, 0]} zoom={2} className="h-full w-full" scrollWheelZoom>
          <TileLayer attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
          <MapTools selected={selected} onPick={(lat, lng) => selected && updateStop(selected.id, { lat, lng })} />
          {pinned.map((stop) => (
            <Marker key={stop.id} position={[stop.lat as number, stop.lng as number]} icon={pin(stop.kind, selected?.id === stop.id)} eventHandlers={{ click: () => setSelectedId(stop.id) }}>
              <Popup>
                <strong>{stop.name}</strong>
                <br />
                {stop.time} · {kindLabel(stop.kind)}
              </Popup>
            </Marker>
          ))}
        </MapContainer>
      </div>
    </div>
  )
}
