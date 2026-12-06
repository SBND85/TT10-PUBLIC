import { useState, type FormEvent } from 'react'
import { DAYS } from '../data/sampleTrip'
import { formatDay, kindLabel } from '../lib/format'
import { stopsForDay } from '../lib/stops'
import { useTripState } from '../state/TripState'
import type { StopKind } from '../types'

export function Itinerary({
  dayId,
  onDayId,
  onShowMap,
}: {
  dayId: string
  onDayId: (dayId: string) => void
  onShowMap: (stopId: string) => void
}) {
  const { state, toggleStop, addStop, removeStop } = useTripState()
  const day = DAYS.find((item) => item.id === dayId) ?? DAYS[0]
  const stops = stopsForDay(day.id, state.customStops)
  const [name, setName] = useState('')
  const [time, setTime] = useState('15:00')
  const [kind, setKind] = useState<Exclude<StopKind, 'stay'>>('sight')

  function submit(event: FormEvent) {
    event.preventDefault()
    const trimmed = name.trim()
    if (!trimmed) return
    addStop({
      id: `custom-${crypto.randomUUID()}`,
      dayId: day.id,
      name: trimmed,
      time,
      kind,
      note: '',
    })
    setName('')
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-6">
      <div className="flex gap-2 overflow-x-auto pb-2" role="tablist" aria-label="Days">
        {DAYS.map((item, index) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={item.id === day.id}
            onClick={() => onDayId(item.id)}
            className={`min-h-11 shrink-0 rounded-full px-4 text-sm font-semibold ${item.id === day.id ? 'bg-ink text-paper' : 'bg-card text-ink'}`}
          >
            Day {index + 1}
          </button>
        ))}
      </div>
      <h1 className="mt-4 font-serif text-3xl">{day.title}</h1>
      <p className="mt-1 text-sm text-muted">{formatDay(day.date)} · {day.area}</p>
      <p className="mt-3 text-sm leading-6">{day.summary}</p>
      <ol className="mt-6 grid gap-3">
        {stops.map((stop) => {
          const done = state.doneStopIds.includes(stop.id)
          return (
            <li key={stop.id} className="rounded-2xl border border-line bg-card p-4 shadow-card">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wide text-muted">{stop.time} · {kindLabel(stop.kind)} · {stop.minutes} min</p>
                  <h2 className="mt-1 font-serif text-2xl">{stop.name}</h2>
                </div>
                <label className="flex min-h-11 items-center gap-2 text-sm font-semibold">
                  <input type="checkbox" className="h-5 w-5 accent-pine" checked={done} onChange={() => toggleStop(stop.id)} />
                  Been
                </label>
              </div>
              <p className="mt-2 text-sm leading-6">{stop.note}</p>
              {stop.placeholder && <p className="mt-2 text-xs font-semibold uppercase tracking-wide text-copper">Sample placeholder</p>}
              <div className="mt-3 flex flex-wrap gap-2">
                <button type="button" className="min-h-11 rounded-xl bg-paper px-3 text-sm font-semibold" onClick={() => onShowMap(stop.id)}>
                  Show on map
                </button>
                {stop.custom && (
                  <button type="button" className="min-h-11 rounded-xl px-3 text-sm font-semibold text-copper" onClick={() => removeStop(stop.id)}>
                    Remove
                  </button>
                )}
              </div>
            </li>
          )
        })}
      </ol>
      <form onSubmit={submit} className="mt-6 grid gap-3 rounded-2xl border border-line bg-card p-4">
        <h2 className="font-serif text-xl">Add a stop on this device</h2>
        <label className="grid gap-1 text-sm font-semibold">
          Name
          <input value={name} onChange={(event) => setName(event.target.value)} className="min-h-11 rounded-xl border border-line bg-paper px-3 font-normal" maxLength={80} required />
        </label>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="grid gap-1 text-sm font-semibold">
            Time
            <input type="time" value={time} onChange={(event) => setTime(event.target.value)} className="min-h-11 rounded-xl border border-line bg-paper px-3 font-normal" required />
          </label>
          <label className="grid gap-1 text-sm font-semibold">
            Kind
            <select value={kind} onChange={(event) => setKind(event.target.value as Exclude<StopKind, 'stay'>)} className="min-h-11 rounded-xl border border-line bg-paper px-3 font-normal">
              <option value="sight">Sight</option>
              <option value="food">Food</option>
              <option value="transit">Transit</option>
            </select>
          </label>
        </div>
        <button type="submit" className="min-h-11 rounded-xl bg-pine px-4 text-sm font-semibold text-white">
          Add to this day
        </button>
      </form>
    </div>
  )
}
