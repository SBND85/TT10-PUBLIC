# TT10

A travel app for an itinerary, a map, and a phrase helper.

여행 일정, 지도, 회화 도우미를 갖춘 여행 앱입니다. 일정은 앱에서 직접 만듭니다.

## Your trip

The app starts empty. You name the trip, choose the dates, and add stops, checklist items, and phrases yourself. Pins are placed by searching OpenStreetMap or tapping the map. Everything you add stays in this browser.

There is no shipped itinerary, lodging, meal list, photo album, or companion list.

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
