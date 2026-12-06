import { lazy, Suspense, useEffect, useState } from 'react'
import { Shell } from './components/Shell'
import { eachDay } from './lib/dates'
import { CreateTrip } from './screens/CreateTrip'
import { Itinerary } from './screens/Itinerary'
import { Phrases } from './screens/Phrases'
import { TripHome } from './screens/TripHome'
import { TripStateProvider, useTripState } from './state/TripState'
import type { TabId } from './types'

const MapScreen = lazy(() => import('./screens/MapScreen'))

function TripApp() {
  const { state } = useTripState()
  const [tab, setTab] = useState<TabId>('trip')
  const [day, setDay] = useState('')
  const [focusStopId, setFocusStopId] = useState<string | null>(null)
  const trip = state.trip

  useEffect(() => {
    document.title = trip ? `TT10 · ${trip.title}` : 'TT10'
  }, [trip])

  if (!trip) return <CreateTrip />

  const days = eachDay(trip.startDate, trip.endDate)
  const selectedDay = days.includes(day) ? day : days[0] ?? ''

  return (
    <Shell tab={tab} onTab={setTab}>
      {tab === 'trip' && <TripHome trip={trip} onOpenDay={(next) => { setDay(next); setTab('plan') }} />}
      {tab === 'plan' && (
        <Itinerary
          trip={trip}
          day={selectedDay}
          onDay={setDay}
          onShowMap={(id) => { setFocusStopId(id); setTab('map') }}
        />
      )}
      {tab === 'map' && (
        <Suspense fallback={<p className="p-6 text-sm">Opening the map…</p>}>
          <MapScreen focusStopId={focusStopId} />
        </Suspense>
      )}
      {tab === 'phrases' && <Phrases />}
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
