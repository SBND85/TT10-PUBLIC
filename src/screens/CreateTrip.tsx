import { useState, type FormEvent } from 'react'
import { tripError } from '../lib/dates'
import { useTripState } from '../state/TripState'

export function CreateTrip() {
  const { createTrip } = useTripState()
  const [title, setTitle] = useState('')
  const [place, setPlace] = useState('')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [error, setError] = useState('')

  function submit(event: FormEvent) {
    event.preventDefault()
    const problem = tripError(title, startDate, endDate)
    if (problem) {
      setError(problem)
      return
    }
    createTrip({ title, place, startDate, endDate })
  }

  return (
    <div className="mx-auto flex min-h-svh max-w-lg flex-col justify-center px-4 py-10">
      <p className="font-serif text-3xl tracking-tight">TT10</p>
      <p className="mt-1 text-sm text-muted">Travel app</p>
      <h1 className="mt-8 font-serif text-4xl tracking-tight">Start a trip</h1>
      <p className="mt-3 text-sm leading-6">Nothing is loaded for you. Name the trip, choose the dates, then add the stops yourself.</p>
      <form onSubmit={submit} className="mt-6 grid gap-3">
        <label className="grid gap-1 text-sm font-semibold">
          Trip name
          <input value={title} onChange={(event) => setTitle(event.target.value)} maxLength={80} required className="min-h-11 rounded-xl border border-line bg-card px-3 font-normal" />
        </label>
        <label className="grid gap-1 text-sm font-semibold">
          Place label
          <input value={place} onChange={(event) => setPlace(event.target.value)} maxLength={80} placeholder="Optional" className="min-h-11 rounded-xl border border-line bg-card px-3 font-normal" />
        </label>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="grid gap-1 text-sm font-semibold">
            Start
            <input type="date" value={startDate} onChange={(event) => setStartDate(event.target.value)} required className="min-h-11 rounded-xl border border-line bg-card px-3 font-normal" />
          </label>
          <label className="grid gap-1 text-sm font-semibold">
            End
            <input type="date" value={endDate} onChange={(event) => setEndDate(event.target.value)} required className="min-h-11 rounded-xl border border-line bg-card px-3 font-normal" />
          </label>
        </div>
        {error && <p className="text-sm text-copper" role="alert">{error}</p>}
        <button type="submit" className="min-h-11 rounded-xl bg-ink px-4 text-sm font-semibold text-paper">Create trip</button>
      </form>
    </div>
  )
}
