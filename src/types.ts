export type StopKind = 'sight' | 'food' | 'stay' | 'transit'
export type PhraseCategory = 'greetings' | 'food' | 'transit' | 'help'
export type TabId = 'trip' | 'plan' | 'map' | 'phrases'

export interface Stop {
  id: string
  name: string
  kind: StopKind
  time: string
  minutes: number
  lat: number
  lng: number
  area: string
  note: string
  /** True when the stop is invented sample content rather than a public landmark. */
  placeholder?: boolean
}

export interface DayPlan {
  id: string
  date: string
  title: string
  area: string
  summary: string
  center: { lat: number; lng: number }
  stops: Stop[]
}

export interface CheckItem {
  id: string
  label: string
}

export interface Phrase {
  id: string
  category: PhraseCategory
  pt: string
  said: string
  en: string
  ko: string
}

export interface CustomStop {
  id: string
  dayId: string
  name: string
  time: string
  kind: Exclude<StopKind, 'stay'>
  note: string
}

export interface DeviceState {
  doneStopIds: string[]
  doneCheckIds: string[]
  customStops: CustomStop[]
}

export interface PlannedStop extends Stop {
  dayId: string
  custom: boolean
}
