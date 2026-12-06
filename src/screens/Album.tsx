import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { deletePhoto, listPhotos, readPhotoImage, savePhotoFiles, updatePhoto, type AlbumPhoto } from '../lib/album'

const AlbumMap = lazy(() => import('./AlbumMap'))

interface PhotoView extends AlbumPhoto {
  thumbUrl: string
}

export function Album({ days }: { days: string[] }) {
  const [photos, setPhotos] = useState<PhotoView[]>([])
  const [day, setDay] = useState('all')
  const [note, setNote] = useState('')
  const [openId, setOpenId] = useState<string | null>(null)
  const [playing, setPlaying] = useState(false)
  const [showMap, setShowMap] = useState(false)
  const [version, setVersion] = useState(0)
  const urls = useRef<string[]>([])

  useEffect(() => {
    let cancelled = false
    listPhotos()
      .then((rows) => {
        if (cancelled) return
        urls.current.forEach((url) => URL.revokeObjectURL(url))
        const next = rows.map((photo) => {
          const thumbUrl = URL.createObjectURL(photo.thumb)
          urls.current.push(thumbUrl)
          return { ...photo, thumbUrl }
        })
        urls.current = next.map((photo) => photo.thumbUrl)
        setPhotos(next)
      })
      .catch(() => {
        if (!cancelled) setNote('Photos saved in this browser could not be opened.')
      })
    return () => {
      cancelled = true
    }
  }, [version])

  useEffect(() => () => {
    urls.current.forEach((url) => URL.revokeObjectURL(url))
  }, [])

  const shown = useMemo(() => photos.filter((photo) => {
    if (day === 'all') return true
    if (day === 'none') return !photo.day
    return photo.day === day
  }), [day, photos])

  const dayChoices = useMemo(() => {
    const extra = photos.map((photo) => photo.day).filter(Boolean)
    return [...new Set([...days, ...extra])]
  }, [days, photos])

  async function onFiles(list: FileList | null) {
    if (!list?.length) return
    const result = await savePhotoFiles([...list], day !== 'all' && day !== 'none' ? day : '')
    setNote(result.skipped ? `Added ${result.added}. ${result.skipped} could not be read.` : `Added ${result.added}.`)
    setVersion((value) => value + 1)
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-serif text-3xl">Photos</h1>
          <p className="mt-2 max-w-xl text-sm leading-6 text-muted">Your album starts empty. Pictures you add stay in this browser and are not uploaded.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <label className="inline-flex min-h-11 cursor-pointer items-center rounded-xl bg-ink px-4 text-sm font-semibold text-paper">
            Add photos
            <input className="sr-only" type="file" accept="image/*" multiple aria-label="Add photos" onChange={(event) => { void onFiles(event.target.files); event.target.value = '' }} />
          </label>
          <button type="button" className="min-h-11 rounded-xl bg-card px-4 text-sm font-semibold" disabled={shown.length === 0} onClick={() => { setOpenId(shown[0]?.id ?? null); setPlaying(true) }}>Play</button>
          <button type="button" className="min-h-11 rounded-xl bg-card px-4 text-sm font-semibold" onClick={() => setShowMap((value) => !value)}>{showMap ? 'Hide map' : 'Map'}</button>
        </div>
      </div>
      {note && <p className="mt-3 text-sm" role="status">{note}</p>}
      <label className="mt-4 block text-sm font-semibold">
        Day
        <select value={day} onChange={(event) => setDay(event.target.value)} className="mt-1 min-h-11 rounded-xl border border-line bg-card px-3 font-normal">
          <option value="all">All photos</option>
          <option value="none">No day</option>
          {dayChoices.map((item) => <option key={item} value={item}>{item}</option>)}
        </select>
      </label>
      {showMap && (
        <div className="mt-4">
          {shown.some((photo) => photo.lat !== undefined) ? (
            <Suspense fallback={<p className="text-sm">Opening the map…</p>}>
              <AlbumMap photos={shown} />
            </Suspense>
          ) : (
            <p className="text-sm text-muted">None of these photos have a location yet.</p>
          )}
        </div>
      )}
      {shown.length === 0 ? (
        <p className="mt-8 text-sm">The album is empty.</p>
      ) : (
        <ul className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
          {shown.map((photo) => (
            <li key={photo.id}>
              <button type="button" className="block w-full overflow-hidden rounded-2xl border border-line bg-card text-left" onClick={() => { setOpenId(photo.id); setPlaying(false) }}>
                <img src={photo.thumbUrl} alt={photo.caption || photo.name} className="aspect-square w-full object-cover" />
                <span className="block truncate px-2 py-2 text-xs">{photo.caption || photo.name}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
      {openId && (
        <Viewer
          photos={shown}
          id={openId}
          days={dayChoices}
          playing={playing}
          onPlaying={setPlaying}
          onId={setOpenId}
          onClose={() => { setOpenId(null); setPlaying(false) }}
          onChanged={() => setVersion((value) => value + 1)}
        />
      )}
    </div>
  )
}

function Viewer({
  photos,
  id,
  days,
  playing,
  onPlaying,
  onId,
  onClose,
  onChanged,
}: {
  photos: PhotoView[]
  id: string
  days: string[]
  playing: boolean
  onPlaying: (playing: boolean) => void
  onId: (id: string) => void
  onClose: () => void
  onChanged: () => void
}) {
  const photo = photos.find((item) => item.id === id) ?? photos[0]
  const [url, setUrl] = useState('')
  const [caption, setCaption] = useState(photo?.caption ?? '')
  const index = Math.max(0, photos.findIndex((item) => item.id === photo?.id))

  useEffect(() => {
    if (!photo) return
    let active = ''
    let cancelled = false
    readPhotoImage(photo.id).then((blob) => {
      if (!blob || cancelled) return
      active = URL.createObjectURL(blob)
      setUrl(active)
    }).catch(() => setUrl(''))
    return () => {
      cancelled = true
      if (active) URL.revokeObjectURL(active)
    }
  }, [photo])

  useEffect(() => {
    setCaption(photo?.caption ?? '')
  }, [photo])

  useEffect(() => {
    if (!playing || photos.length < 2) return undefined
    const timer = window.setInterval(() => {
      const next = photos[(index + 1) % photos.length]
      if (next) onId(next.id)
    }, 4000)
    return () => window.clearInterval(timer)
  }, [index, onId, photos, playing])

  if (!photo) return null

  function step(delta: number) {
    const next = photos[(index + delta + photos.length) % photos.length]
    if (next) onId(next.id)
  }

  return (
    <div className="fixed inset-0 z-30 flex flex-col bg-ink/95 text-paper" role="dialog" aria-modal="true" aria-label="Photo">
      <div className="flex min-h-11 items-center justify-between gap-2 px-3 py-2">
        <p className="text-sm">{index + 1} / {photos.length}</p>
        <div className="flex gap-2">
          <button type="button" className="min-h-11 rounded-xl px-3 text-sm font-semibold" onClick={() => onPlaying(!playing)}>{playing ? 'Pause' : 'Play'}</button>
          <button type="button" className="min-h-11 rounded-xl px-3 text-sm font-semibold" onClick={onClose}>Close</button>
        </div>
      </div>
      <div className="relative min-h-0 flex-1">
        {url && <img src={url} alt={caption || photo.name} className="h-full w-full object-contain" />}
        <button type="button" className="absolute left-2 top-1/2 min-h-11 min-w-11 -translate-y-1/2 rounded-full bg-black/40 text-2xl" aria-label="Previous photo" onClick={() => step(-1)}>‹</button>
        <button type="button" className="absolute right-2 top-1/2 min-h-11 min-w-11 -translate-y-1/2 rounded-full bg-black/40 text-2xl" aria-label="Next photo" onClick={() => step(1)}>›</button>
      </div>
      <form
        className="grid gap-2 px-3 pb-4 sm:grid-cols-[1fr_auto_auto]"
        onSubmit={(event) => {
          event.preventDefault()
          void updatePhoto(photo.id, { caption }).then(onChanged)
        }}
      >
        <input value={caption} onChange={(event) => setCaption(event.target.value)} maxLength={160} aria-label="Caption" placeholder="Caption" className="min-h-11 rounded-xl bg-white/10 px-3 text-paper" />
        <select aria-label="Photo day" value={photo.day} onChange={(event) => { void updatePhoto(photo.id, { day: event.target.value }).then(onChanged) }} className="min-h-11 rounded-xl bg-white/10 px-3">
          <option value="">No day</option>
          {days.map((item) => <option key={item} value={item}>{item}</option>)}
        </select>
        <button type="button" className="min-h-11 rounded-xl px-3 text-sm font-semibold text-orange-200" onClick={() => { void deletePhoto(photo.id).then(() => { onChanged(); onClose() }) }}>Remove</button>
      </form>
    </div>
  )
}
