import type { PlaceHit } from '../types'

export async function searchPlaces(query: string): Promise<PlaceHit[]> {
  const q = query.trim()
  if (q.length < 2) return []
  const url = new URL('https://nominatim.openstreetmap.org/search')
  url.searchParams.set('format', 'jsonv2')
  url.searchParams.set('limit', '5')
  url.searchParams.set('q', q)
  const response = await fetch(url.toString(), { headers: { Accept: 'application/json' } })
  if (!response.ok) throw new Error('search failed')
  const rows = (await response.json()) as Array<{ display_name?: string; lat?: string; lon?: string }>
  return rows.flatMap((row) => {
    const lat = Number(row.lat)
    const lng = Number(row.lon)
    const name = row.display_name?.trim()
    if (!name || !Number.isFinite(lat) || !Number.isFinite(lng)) return []
    return [{ name, lat, lng }]
  })
}
