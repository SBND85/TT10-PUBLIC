export interface PhotoFacts {
  takenAt?: string
  lat?: number
  lng?: number
}

export async function readExif(file: Blob): Promise<PhotoFacts> {
  const view = new DataView(await file.slice(0, 256 * 1024).arrayBuffer())
  if (view.byteLength < 4 || view.getUint16(0) !== 0xffd8) return {}
  let offset = 2
  while (offset + 4 < view.byteLength) {
    const marker = view.getUint16(offset)
    if (marker === 0xffda || marker === 0xffd9) break
    const size = view.getUint16(offset + 2)
    if (size < 2 || offset + 2 + size > view.byteLength) break
    if (marker === 0xffe1) return parseApp1(view, offset + 4, offset + 2 + size)
    offset += 2 + size
  }
  return {}
}

function parseApp1(view: DataView, start: number, end: number): PhotoFacts {
  if (ascii(view, start, 6) !== 'Exif\u0000\u0000') return {}
  const tiff = start + 6
  const endian = ascii(view, tiff, 2)
  if (endian !== 'II' && endian !== 'MM') return {}
  const le = endian === 'II'
  const u16 = (at: number) => view.getUint16(at, le)
  const u32 = (at: number) => view.getUint32(at, le)
  if (tiff + 8 > end || u16(tiff + 2) !== 42) return {}
  const facts: PhotoFacts = {}
  let latRef = 'N'
  let lngRef = 'E'
  const visit = (ifd: number) => {
    if (ifd < tiff || ifd + 2 > end) return
    const count = u16(ifd)
    for (let index = 0; index < count; index += 1) {
      const entry = ifd + 2 + index * 12
      if (entry + 12 > end) return
      const tag = u16(entry)
      const type = u16(entry + 2)
      const n = u32(entry + 4)
      const value = u32(entry + 8)
      const dataAt = n * typeSize(type) > 4 ? tiff + value : entry + 8
      if (tag === 0x8769 || tag === 0x8825) visit(tiff + value)
      if (tag === 0x9003 && type === 2) {
        const raw = ascii(view, dataAt, Math.min(n, 20)).replace(/\0+$/, '')
        const match = raw.match(/^(\d{4}):(\d{2}):(\d{2}) (\d{2}):(\d{2}):(\d{2})$/)
        if (match) facts.takenAt = `${match[1]}-${match[2]}-${match[3]}T${match[4]}:${match[5]}:${match[6]}`
      }
      if (tag === 0x0001 && type === 2) latRef = ascii(view, dataAt, 1)
      if (tag === 0x0003 && type === 2) lngRef = ascii(view, dataAt, 1)
      if ((tag === 0x0002 || tag === 0x0004) && type === 5 && n >= 3) {
        const deg = rational(view, dataAt, le)
        const min = rational(view, dataAt + 8, le)
        const sec = rational(view, dataAt + 16, le)
        const decimal = deg + min / 60 + sec / 3600
        if (tag === 0x0002) facts.lat = decimal
        else facts.lng = decimal
      }
    }
  }
  visit(tiff + u32(tiff + 4))
  if (facts.lat !== undefined) facts.lat = normalize(latRef === 'S' ? -Math.abs(facts.lat) : Math.abs(facts.lat))
  if (facts.lng !== undefined) facts.lng = normalize(lngRef === 'W' ? -Math.abs(facts.lng) : Math.abs(facts.lng))
  return facts
}

function typeSize(type: number): number {
  return [0, 1, 1, 2, 4, 8, 1, 1, 2, 4, 8, 4, 8][type] ?? 1
}

function ascii(view: DataView, offset: number, length: number): string {
  let out = ''
  for (let index = 0; index < length && offset + index < view.byteLength; index += 1) {
    out += String.fromCharCode(view.getUint8(offset + index))
  }
  return out
}

function rational(view: DataView, offset: number, le: boolean): number {
  if (offset + 8 > view.byteLength) return 0
  const num = view.getUint32(offset, le)
  const den = view.getUint32(offset + 4, le)
  return den ? num / den : 0
}

function normalize(value: number): number | undefined {
  if (!Number.isFinite(value) || Math.abs(value) > 180) return undefined
  return Math.round(value * 1e6) / 1e6
}
