import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { emptyState, loadState, saveState } from '../lib/storage'
import type { CustomStop, DeviceState } from '../types'

interface TripStateValue {
  state: DeviceState
  toggleStop: (id: string) => void
  toggleCheck: (id: string) => void
  addStop: (stop: CustomStop) => void
  removeStop: (id: string) => void
  reset: () => void
}

const TripStateContext = createContext<TripStateValue | null>(null)

export function TripStateProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<DeviceState>(() => loadState())

  useEffect(() => {
    saveState(state)
  }, [state])

  const value = useMemo<TripStateValue>(() => ({
    state,
    toggleStop: (id) => setState((current) => ({
      ...current,
      doneStopIds: current.doneStopIds.includes(id)
        ? current.doneStopIds.filter((item) => item !== id)
        : [...current.doneStopIds, id],
    })),
    toggleCheck: (id) => setState((current) => ({
      ...current,
      doneCheckIds: current.doneCheckIds.includes(id)
        ? current.doneCheckIds.filter((item) => item !== id)
        : [...current.doneCheckIds, id],
    })),
    addStop: (stop) => setState((current) => ({
      ...current,
      customStops: [...current.customStops, stop],
    })),
    removeStop: (id) => setState((current) => ({
      ...current,
      customStops: current.customStops.filter((stop) => stop.id !== id),
      doneStopIds: current.doneStopIds.filter((item) => item !== id),
    })),
    reset: () => setState(emptyState()),
  }), [state])

  return <TripStateContext.Provider value={value}>{children}</TripStateContext.Provider>
}

export function useTripState(): TripStateValue {
  const value = useContext(TripStateContext)
  if (!value) throw new Error('Trip state is missing')
  return value
}
