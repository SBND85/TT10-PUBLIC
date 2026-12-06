import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { emptyState, loadState, saveState } from '../lib/storage'
import type { DeviceState, Phrase, Stop, Trip } from '../types'

interface TripStateValue {
  state: DeviceState
  createTrip: (trip: Omit<Trip, 'id'>) => void
  clearTrip: () => void
  addStop: (stop: Omit<Stop, 'id' | 'done'> & { done?: boolean }) => void
  updateStop: (id: string, patch: Partial<Pick<Stop, 'name' | 'lat' | 'lng' | 'done' | 'note'>>) => void
  removeStop: (id: string) => void
  addCheck: (label: string) => void
  toggleCheck: (id: string) => void
  removeCheck: (id: string) => void
  addPhrase: (phrase: Omit<Phrase, 'id'>) => void
  removePhrase: (id: string) => void
}

const TripStateContext = createContext<TripStateValue | null>(null)

function uid(): string {
  return crypto.randomUUID()
}

export function TripStateProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<DeviceState>(() => loadState())

  useEffect(() => {
    saveState(state)
  }, [state])

  const value = useMemo<TripStateValue>(() => ({
    state,
    createTrip: (trip) => setState({
      trip: { ...trip, id: uid(), title: trip.title.trim(), place: trip.place.trim() },
      stops: [],
      checks: [],
      phrases: [],
    }),
    clearTrip: () => setState(emptyState()),
    addStop: (stop) => setState((current) => ({
      ...current,
      stops: [...current.stops, { ...stop, id: uid(), done: stop.done ?? false, name: stop.name.trim(), note: stop.note.trim() }],
    })),
    updateStop: (id, patch) => setState((current) => ({
      ...current,
      stops: current.stops.map((stop) => (stop.id === id ? { ...stop, ...patch } : stop)),
    })),
    removeStop: (id) => setState((current) => ({
      ...current,
      stops: current.stops.filter((stop) => stop.id !== id),
    })),
    addCheck: (label) => setState((current) => ({
      ...current,
      checks: [...current.checks, { id: uid(), label: label.trim(), done: false }],
    })),
    toggleCheck: (id) => setState((current) => ({
      ...current,
      checks: current.checks.map((item) => (item.id === id ? { ...item, done: !item.done } : item)),
    })),
    removeCheck: (id) => setState((current) => ({
      ...current,
      checks: current.checks.filter((item) => item.id !== id),
    })),
    addPhrase: (phrase) => setState((current) => ({
      ...current,
      phrases: [...current.phrases, { ...phrase, id: uid(), text: phrase.text.trim(), meaning: phrase.meaning.trim(), lang: phrase.lang.trim() || 'en' }],
    })),
    removePhrase: (id) => setState((current) => ({
      ...current,
      phrases: current.phrases.filter((phrase) => phrase.id !== id),
    })),
  }), [state])

  return <TripStateContext.Provider value={value}>{children}</TripStateContext.Provider>
}

export function useTripState(): TripStateValue {
  const value = useContext(TripStateContext)
  if (!value) throw new Error('Trip state is missing')
  return value
}
