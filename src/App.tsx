import { lazy, Suspense, useEffect, useState } from 'react'
import { Shell } from './components/Shell'
import { DAYS } from './data/sampleTrip'
import { Itinerary } from './screens/Itinerary'
import { Phrases } from './screens/Phrases'
import { TripHome } from './screens/TripHome'
import { TripStateProvider } from './state/TripState'
import type { TabId } from './types'

const MapScreen = lazy(() => import('./screens/MapScreen'))
const TAB_KEY = 'tt10-public-tab'

function readTab(): TabId {
  const stored = sessionStorage.getItem(TAB_KEY)
  if (stored === 'trip' || stored === 'plan' || stored === 'map' || stored === 'phrases') return stored
  return 'trip'
}

export default function App() {
  const [tab, setTab] = useState<TabId>(() => (typeof sessionStorage === 'undefined' ? 'trip' : readTab()))
  const [dayId, setDayId] = useState(DAYS[0].id)
  const [focusStopId, setFocusStopId] = useState<string | null>(null)

  useEffect(() => {
    sessionStorage.setItem(TAB_KEY, tab)
    const labels: Record<TabId, string> = { trip: 'Trip', plan: 'Plan', map: 'Map', phrases: 'Phrases' }
    document.title = tab === 'trip' ? 'TT10' : `TT10 · ${labels[tab]}`
  }, [tab])

  return (
    <TripStateProvider>
      <Shell tab={tab} onTab={setTab}>
        {tab === 'trip' && (
          <TripHome onOpenDay={(id) => { setDayId(id); setTab('plan') }} />
        )}
        {tab === 'plan' && (
          <Itinerary
            dayId={dayId}
            onDayId={setDayId}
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
    </TripStateProvider>
  )
}
