import { lazy, Suspense, useEffect, useState } from 'react'
import { Shell } from './components/Shell'
import { eachDay } from './lib/dates'
import { Album } from './screens/Album'
import { CreateTrip } from './screens/CreateTrip'
import { Itinerary } from './screens/Itinerary'
import { Phrases } from './screens/Phrases'
import { TripHome } from './screens/TripHome'
import { TripStateProvider, useTripState } from './state/TripState'
import type { TabId } from './types'

const MapScreen = lazy(() => import('./screens/MapScreen'))

function NeedTrip({ onCreate }: { onCreate: () => void }) {
  return (
    <div className="mx-auto max-w-lg px-4 py-16">
      <h1 className="font-serif text-3xl">Create a trip first</h1>
      <p className="mt-3 text-sm leading-6">The plan, map, and phrases belong to a trip you make. The photo album is separate and starts empty.</p>
      <button type="button" className="mt-6 min-h-11 rounded-xl bg-ink px-4 text-sm font-semibold text-paper" onClick={onCreate}>Start a trip</button>
    </div>
  )
}

function TripApp() {
  const { state } = useTripState()
  const [tab, setTab] = useState<TabId>('trip')
  const [day, setDay] = useState('')
  const [focusStopId, setFocusStopId] = useState<string | null>(null)
  const trip = state.trip
  const days = trip ? eachDay(trip.startDate, trip.endDate) : []
  const selectedDay = days.includes(day) ? day : days[0] ?? ''

  useEffect(() => {
    const section = tab === 'photos' ? 'Photos' : trip?.title
    document.title = section ? `TT10 · ${section}` : 'TT10'
  }, [tab, trip])

  return (
    <Shell tab={tab} onTab={setTab}>
      {tab === 'trip' && (trip ? <TripHome trip={trip} onOpenDay={(next) => { setDay(next); setTab('plan') }} /> : <CreateTrip />)}
      {tab === 'plan' && (trip ? (
        <Itinerary trip={trip} day={selectedDay} onDay={setDay} onShowMap={(id) => { setFocusStopId(id); setTab('map') }} />
      ) : <NeedTrip onCreate={() => setTab('trip')} />)}
      {tab === 'map' && (trip ? (
        <Suspense fallback={<p className="p-6 text-sm">Opening the map…</p>}>
          <MapScreen focusStopId={focusStopId} />
        </Suspense>
      ) : <NeedTrip onCreate={() => setTab('trip')} />)}
      {tab === 'phrases' && (trip ? <Phrases /> : <NeedTrip onCreate={() => setTab('trip')} />)}
      {tab === 'photos' && <Album days={days} />}
    </Shell>
  )
}

export default function App() {
  return (
    <TripStateProvider>
      <TripApp />
    </TripStateProvider>
  )
}
