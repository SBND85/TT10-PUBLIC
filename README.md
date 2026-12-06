# TT10

A travel app for an itinerary, a map, and a phrase helper.

여행 일정, 지도, 회화 도우미를 갖춘 여행 앱입니다. 일정은 앱에서 직접 만듭니다.

## Your trip

The app starts empty. You name the trip, choose the dates, and add stops, checklist items, and phrases yourself. Pins are placed by searching OpenStreetMap or tapping the map.

Photos is your album. It starts empty: add pictures from this device, give them a caption or a trip day, and play them as a slideshow. A location is read from the picture when it has one. Pictures stay in this browser and are not part of the repository.

There is no shipped itinerary, lodging, meal list, photo, or companion list.

사진첩은 비어 있습니다. 사진은 기기에서 직접 넣습니다.

## Run

Node.js 22 or newer.

```bash
npm install
npm run dev
```

Open http://localhost:5173

```bash
npm test
npm run build
npm run preview
```

No API keys or accounts are required. The map uses [OpenStreetMap](https://www.openstreetmap.org/copyright) tiles, and place search uses the public Nominatim service, so those need a network connection. After the app is installed, the shell still opens offline.

For a public deployment, use a tile service that allows your traffic.

## License

MIT. See [LICENSE](LICENSE).
