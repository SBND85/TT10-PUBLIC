import { useState, type FormEvent } from 'react'
import { eachDay, formatDay } from '../lib/dates'
import { kindLabel } from '../lib/format'
import { useTripState } from '../state/TripState'
import type { StopKind, Trip } from '../types'

export function Itinerary({
  trip,
  day,
  onDay,
  onShowMap,
}: {
  trip: Trip
  day: string
  onDay: (day: string) => void
  onShowMap: (stopId: string) => void
}) {
  const { state, addStop, updateStop, removeStop } = useTripState()
  const days = eachDay(trip.startDate, trip.endDate)
  const selected = days.includes(day) ? day : days[0]
  const stops = state.stops.filter((stop) => stop.day === selected).sort((a, b) => a.time.localeCompare(b.time) || a.name.localeCompare(b.name))
  const [name, setName] = useState('')
  const [time, setTime] = useState('09:00')
  const [kind, setKind] = useState<StopKind>('sight')
  const [note, setNote] = useState('')

  function submit(event: FormEvent) {
    event.preventDefault()
    if (!name.trim() || !selected) return
    addStop({ day: selected, name, time, kind, note })
    setName('')
    setNote('')
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-6">
      <div className="flex gap-2 overflow-x-auto pb-2" role="tablist" aria-label="Days">
        {days.map((item, index) => (
          <button key={item} type="button" role="tab" aria-selected={item === selected} onClick={() => onDay(item)} className={`min-h-11 shrink-0 rounded-full px-4 text-sm font-semibold ${item === selected ? 'bg-ink text-paper' : 'bg-card'}`}>
            Day {index + 1}
          </button>
        ))}
      </div>
      <h1 className="mt-4 font-serif text-3xl">{formatDay(selected)}</h1>
      <p className="mt-1 text-sm text-muted">{selected}</p>
      {stops.length === 0 && <p className="mt-4 text-sm text-muted">Nothing on this day yet.</p>}
      <ol className="mt-4 grid gap-3">
        {stops.map((stop) => (
          <li key={stop.id} className="rounded-2xl border border-line bg-card p-4 shadow-card">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-bold uppercase tracking-wide text-muted">{stop.time} · {kindLabel(stop.kind)}</p>
                <h2 className="mt-1 font-serif text-2xl">{stop.name}</h2>
              </div>
              <label className="flex min-h-11 items-center gap-2 text-sm font-semibold">
                <input type="checkbox" className="h-5 w-5 accent-pine" checked={stop.done} onChange={() => updateStop(stop.id, { done: !stop.done })} />
                Been
              </label>
            </div>
            {stop.note && <p className="mt-2 text-sm leading-6">{stop.note}</p>}
            <p className="mt-2 text-xs text-muted">{stop.lat !== undefined && stop.lng !== undefined ? 'Pin saved' : 'No map pin yet'}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <button type="button" className="min-h-11 rounded-xl bg-paper px-3 text-sm font-semibold" onClick={() => onShowMap(stop.id)}>Show on map</button>
              <button type="button" className="min-h-11 rounded-xl px-3 text-sm font-semibold text-copper" onClick={() => removeStop(stop.id)}>Remove</button>
            </div>
          </li>
        ))}
      </ol>
      <form onSubmit={submit} className="mt-6 grid gap-3 rounded-2xl border border-line bg-card p-4">
        <h2 className="font-serif text-xl">Add a stop</h2>
        <label className="grid gap-1 text-sm font-semibold">
          Name
          <input value={name} onChange={(event) => setName(event.target.value)} maxLength={80} required className="min-h-11 rounded-xl border border-line bg-paper px-3 font-normal" />
        </label>
        <label className="grid gap-1 text-sm font-semibold">
          Note
          <input value={note} onChange={(event) => setNote(event.target.value)} maxLength={180} className="min-h-11 rounded-xl border border-line bg-paper px-3 font-normal" />
        </label>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="grid gap-1 text-sm font-semibold">
            Time
            <input type="time" value={time} onChange={(event) => setTime(event.target.value)} required className="min-h-11 rounded-xl border border-line bg-paper px-3 font-normal" />
          </label>
          <label className="grid gap-1 text-sm font-semibold">
            Kind
            <select value={kind} onChange={(event) => setKind(event.target.value as StopKind)} className="min-h-11 rounded-xl border border-line bg-paper px-3 font-normal">
              <option value="sight">Sight</option>
              <option value="food">Food</option>
              <option value="stay">Stay</option>
              <option value="transit">Transit</option>
            </select>
          </label>
        </div>
        <button type="submit" className="min-h-11 rounded-xl bg-pine px-4 text-sm font-semibold text-white">Add to this day</button>
      </form>
    </div>
  )
}
