import { MapContainer, Marker, Popup, TileLayer } from 'react-leaflet'
import L from 'leaflet'
import type { AlbumPhoto } from '../lib/album'

const pin = L.divIcon({
  className: '',
  iconSize: [14, 14],
  iconAnchor: [7, 7],
  html: '<span style="display:block;width:14px;height:14px;border-radius:999px;background:#9a4318;border:2px solid #fffdf8;box-shadow:0 1px 4px rgba(36,28,22,.35)"></span>',
})

export default function AlbumMap({ photos }: { photos: AlbumPhoto[] }) {
  const pinned = photos.filter((photo) => photo.lat !== undefined && photo.lng !== undefined)
  const first = pinned[0]
  return (
    <div className="h-80 overflow-hidden rounded-2xl border border-line">
      <MapContainer center={first ? [first.lat as number, first.lng as number] : [20, 0]} zoom={first ? 12 : 2} className="h-full w-full" scrollWheelZoom>
        <TileLayer attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
        {pinned.map((photo) => (
          <Marker key={photo.id} position={[photo.lat as number, photo.lng as number]} icon={pin}>
            <Popup>{photo.caption || photo.name}</Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  )
}
