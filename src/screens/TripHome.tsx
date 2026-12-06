import { useState, type FormEvent } from 'react'
import { eachDay, formatRange } from '../lib/dates'
import { useTripState } from '../state/TripState'
import type { Trip } from '../types'

export function TripHome({ trip, onOpenDay }: { trip: Trip; onOpenDay: (day: string) => void }) {
  const { state, addCheck, toggleCheck, removeCheck, clearTrip } = useTripState()
  const [label, setLabel] = useState('')
  const [confirmClear, setConfirmClear] = useState(false)
  const days = eachDay(trip.startDate, trip.endDate)
  const doneChecks = state.checks.filter((item) => item.done).length

  function submit(event: FormEvent) {
    event.preventDefault()
    if (!label.trim()) return
    addCheck(label)
    setLabel('')
  }

  return (
    <div className="mx-auto grid max-w-5xl gap-6 px-4 py-6 lg:grid-cols-[1.4fr_0.8fr] lg:px-8">
      <section>
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-copper">Your trip</p>
        <h1 className="mt-2 font-serif text-4xl tracking-tight sm:text-5xl">{trip.title}</h1>
        {trip.place && <p className="mt-2 text-lg">{trip.place}</p>}
        <p className="mt-1 text-sm text-muted">{formatRange(trip.startDate, trip.endDate)} · {days.length} days · {state.stops.length} stops</p>
        <div className="mt-6 grid gap-3">
          {days.map((day, index) => {
            const count = state.stops.filter((stop) => stop.day === day).length
            return (
              <button key={day} type="button" onClick={() => onOpenDay(day)} className="min-h-11 rounded-2xl border border-line bg-card px-4 py-3 text-left shadow-card">
                <p className="text-xs font-bold uppercase tracking-wide text-muted">Day {index + 1}</p>
                <p className="mt-1 font-serif text-xl">{day}</p>
                <p className="mt-1 text-sm text-muted">{count === 0 ? 'No stops yet' : `${count} stops`}</p>
              </button>
            )
          })}
        </div>
      </section>
      <section className="rounded-2xl border border-line bg-card p-4 shadow-card">
        <div className="flex items-baseline justify-between gap-3">
          <h2 className="font-serif text-2xl">Checklist</h2>
          <p className="text-sm text-muted">{doneChecks}/{state.checks.length}</p>
        </div>
        {state.checks.length === 0 && <p className="mt-3 text-sm text-muted">Add what you want to pack or confirm. Nothing is listed until you do.</p>}
        <ul className="mt-3 grid gap-2">
          {state.checks.map((item) => (
            <li key={item.id} className="flex items-center gap-2">
              <label className="flex min-h-11 flex-1 items-center gap-3 rounded-xl px-2">
                <input type="checkbox" className="h-5 w-5 accent-pine" checked={item.done} onChange={() => toggleCheck(item.id)} />
                <span className={item.done ? 'text-muted line-through' : ''}>{item.label}</span>
              </label>
              <button type="button" className="min-h-11 px-2 text-sm font-semibold text-copper" onClick={() => removeCheck(item.id)}>Remove</button>
            </li>
          ))}
        </ul>
        <form onSubmit={submit} className="mt-3 flex gap-2">
          <input value={label} onChange={(event) => setLabel(event.target.value)} maxLength={120} aria-label="Checklist item" placeholder="Add an item" className="min-h-11 flex-1 rounded-xl border border-line bg-paper px-3" />
          <button type="submit" className="min-h-11 rounded-xl bg-ink px-3 text-sm font-semibold text-paper">Add</button>
        </form>
        <div className="mt-4 border-t border-line pt-4">
          {confirmClear ? (
            <div className="grid gap-2">
              <p className="text-sm">This removes the trip, stops, checklist, and phrases saved on this device.</p>
              <div className="flex gap-2">
                <button type="button" className="min-h-11 rounded-xl bg-ink px-4 text-sm font-semibold text-paper" onClick={clearTrip}>Delete trip</button>
                <button type="button" className="min-h-11 rounded-xl px-4 text-sm font-semibold" onClick={() => setConfirmClear(false)}>Cancel</button>
              </div>
            </div>
          ) : (
            <button type="button" className="min-h-11 text-sm font-semibold text-copper" onClick={() => setConfirmClear(true)}>Delete this trip</button>
          )}
        </div>
      </section>
    </div>
  )
}
