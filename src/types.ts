export type StopKind = 'sight' | 'food' | 'stay' | 'transit'
export type TabId = 'trip' | 'plan' | 'map' | 'phrases' | 'photos'

export interface Trip {
  id: string
  title: string
  place: string
  startDate: string
  endDate: string
}

export interface Stop {
  id: string
  day: string
  name: string
  kind: StopKind
  time: string
  note: string
  done: boolean
  lat?: number
  lng?: number
}

export interface CheckItem {
  id: string
  label: string
  done: boolean
}

export interface Phrase {
  id: string
  text: string
  meaning: string
  lang: string
}

export interface DeviceState {
  trip: Trip | null
  stops: Stop[]
  checks: CheckItem[]
  phrases: Phrase[]
}

export interface PlaceHit {
  name: string
  lat: number
  lng: number
}
