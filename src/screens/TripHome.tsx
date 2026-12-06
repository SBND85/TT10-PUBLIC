import { useState } from 'react'
import { CHECKLIST, DAYS, PHRASES, SAMPLE_TRIP } from '../data/sampleTrip'
import { formatDay, formatRange } from '../lib/format'
import { allStops } from '../lib/stops'
import { useTripState } from '../state/TripState'

export function TripHome({ onOpenDay }: { onOpenDay: (dayId: string) => void }) {
  const { state, toggleCheck, reset } = useTripState()
  const [confirmReset, setConfirmReset] = useState(false)
  const stops = allStops(state.customStops)
  const done = stops.filter((stop) => state.doneStopIds.includes(stop.id)).length
  const checks = CHECKLIST.filter((item) => state.doneCheckIds.includes(item.id)).length

  return (
    <div className="mx-auto grid max-w-5xl gap-6 px-4 py-6 lg:grid-cols-[1.4fr_0.8fr] lg:px-8">
      <section>
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-copper">{SAMPLE_TRIP.kicker}</p>
        <h1 className="mt-2 font-serif text-4xl tracking-tight sm:text-5xl">{SAMPLE_TRIP.title}</h1>
        <p className="mt-2 text-lg">{SAMPLE_TRIP.place}</p>
        <p className="mt-1 text-sm text-muted">{formatRange(SAMPLE_TRIP.startDate, SAMPLE_TRIP.endDate)} · fictional demo</p>
        <p className="mt-4 max-w-xl text-sm leading-6 text-ink">{SAMPLE_TRIP.summary}</p>
        <dl className="mt-5 grid grid-cols-3 gap-3">
          <Stat label="Days" value={String(DAYS.length)} />
          <Stat label="Stops" value={`${done}/${stops.length}`} />
          <Stat label="Phrases" value={String(PHRASES.length)} />
        </dl>
        <div className="mt-6 grid gap-3">
          {DAYS.map((day, index) => (
            <button
              key={day.id}
              type="button"
              onClick={() => onOpenDay(day.id)}
              className="min-h-11 rounded-2xl border border-line bg-card px-4 py-3 text-left shadow-card"
            >
              <p className="text-xs font-bold uppercase tracking-wide text-muted">Day {index + 1} · {formatDay(day.date)}</p>
              <p className="mt-1 font-serif text-xl">{day.title}</p>
              <p className="mt-1 text-sm text-muted">{day.summary}</p>
            </button>
          ))}
        </div>
      </section>
      <section className="rounded-2xl border border-line bg-card p-4 shadow-card">
        <div className="flex items-baseline justify-between gap-3">
          <h2 className="font-serif text-2xl">Before you go</h2>
          <p className="text-sm text-muted">{checks}/{CHECKLIST.length}</p>
        </div>
        <ul className="mt-3 grid gap-2">
          {CHECKLIST.map((item) => {
            const checked = state.doneCheckIds.includes(item.id)
            return (
              <li key={item.id}>
                <label className="flex min-h-11 items-center gap-3 rounded-xl px-2">
                  <input
                    type="checkbox"
                    className="h-5 w-5 accent-pine"
                    checked={checked}
                    onChange={() => toggleCheck(item.id)}
                  />
                  <span className={checked ? 'text-muted line-through' : ''}>{item.label}</span>
                </label>
              </li>
            )
          })}
        </ul>
        <div className="mt-4 border-t border-line pt-4">
          {confirmReset ? (
            <div className="grid gap-2">
              <p className="text-sm">This clears checks and stops added on this device. The sample trip stays.</p>
              <div className="flex gap-2">
                <button type="button" className="min-h-11 rounded-xl bg-ink px-4 text-sm font-semibold text-paper" onClick={() => { reset(); setConfirmReset(false) }}>
                  Clear this device
                </button>
                <button type="button" className="min-h-11 rounded-xl px-4 text-sm font-semibold" onClick={() => setConfirmReset(false)}>
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <button type="button" className="min-h-11 text-sm font-semibold text-copper" onClick={() => setConfirmReset(true)}>
              Reset this device
            </button>
          )}
        </div>
      </section>
    </div>
  )
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-line bg-card px-3 py-3">
      <dt className="text-xs uppercase tracking-wide text-muted">{label}</dt>
      <dd className="mt-1 font-serif text-2xl">{value}</dd>
    </div>
  )
}
