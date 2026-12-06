import { readExif, type PhotoFacts } from './exif'

export interface AlbumPhoto {
  id: string
  name: string
  caption: string
  day: string
  takenAt: string
  lat?: number
  lng?: number
  addedAt: number
  thumb: Blob
}

const DB_NAME = 'tt10-public-album'
const STORE = 'photos'

interface PhotoRow extends AlbumPhoto {
  image: Blob
}

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1)
    request.onupgradeneeded = () => {
      const db = request.result
      if (!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE, { keyPath: 'id' })
    }
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
}

function requestToPromise<T>(request: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
}

export async function listPhotos(): Promise<AlbumPhoto[]> {
  const db = await openDb()
  const rows = await requestToPromise(db.transaction(STORE).objectStore(STORE).getAll() as IDBRequest<PhotoRow[]>)
  db.close()
  return rows
    .map((row) => ({
      id: row.id,
      name: row.name,
      caption: row.caption,
      day: row.day,
      takenAt: row.takenAt,
      lat: row.lat,
      lng: row.lng,
      addedAt: row.addedAt,
      thumb: row.thumb,
    }))
    .sort((a, b) => (a.takenAt || String(a.addedAt)).localeCompare(b.takenAt || String(b.addedAt)))
}

export async function readPhotoImage(id: string): Promise<Blob | null> {
  const db = await openDb()
  const row = await requestToPromise(db.transaction(STORE).objectStore(STORE).get(id) as IDBRequest<PhotoRow | undefined>)
  db.close()
  return row?.image ?? null
}

export async function updatePhoto(id: string, patch: { caption?: string; day?: string }): Promise<void> {
  const db = await openDb()
  const row = await requestToPromise(db.transaction(STORE).objectStore(STORE).get(id) as IDBRequest<PhotoRow | undefined>)
  if (!row) {
    db.close()
    return
  }
  await requestToPromise(db.transaction(STORE, 'readwrite').objectStore(STORE).put({ ...row, ...patch }))
  db.close()
}

export async function deletePhoto(id: string): Promise<void> {
  const db = await openDb()
  await requestToPromise(db.transaction(STORE, 'readwrite').objectStore(STORE).delete(id))
  db.close()
}

export async function savePhotoFiles(files: File[], day = ''): Promise<{ added: number; skipped: number }> {
  let added = 0
  let skipped = 0
  const db = await openDb()
  for (const file of files) {
    if (!file.type.startsWith('image/')) {
      skipped += 1
      continue
    }
    try {
      const facts: PhotoFacts = await readExif(file).catch(() => ({}))
      const image = await shrink(file, 1600, 0.85)
      const thumb = await shrink(image, 480, 0.8)
      const row: PhotoRow = {
        id: crypto.randomUUID(),
        name: file.name.slice(0, 120),
        caption: '',
        day,
        takenAt: facts.takenAt ?? '',
        lat: facts.lat,
        lng: facts.lng,
        addedAt: Date.now(),
        thumb,
        image,
      }
      await requestToPromise(db.transaction(STORE, 'readwrite').objectStore(STORE).put(row))
      added += 1
    } catch {
      skipped += 1
    }
  }
  db.close()
  return { added, skipped }
}

async function shrink(file: Blob, maxEdge: number, quality: number): Promise<Blob> {
  const bitmap = await createImageBitmap(file)
  const scale = Math.min(1, maxEdge / Math.max(bitmap.width, bitmap.height))
  const width = Math.max(1, Math.round(bitmap.width * scale))
  const height = Math.max(1, Math.round(bitmap.height * scale))
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const context = canvas.getContext('2d')
  if (!context) {
    bitmap.close()
    throw new Error('canvas')
  }
  context.drawImage(bitmap, 0, 0, width, height)
  bitmap.close()
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/jpeg', quality))
  if (!blob) throw new Error('encode')
  return blob
}
