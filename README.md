# TT10

A travel app for an itinerary, a map, and a phrase helper.

여행 일정, 지도, 회화 도우미를 갖춘 여행 앱입니다. 들어 있는 여행은 허구의 샘플입니다.

## Sample trip

Harborlight is a fictional four-day trip in Lisbon and Sintra, 12–15 June 2027. The lodging and meals are placeholders, not reservations. Checks, notes, and stops you add stay in this browser only.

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

No API keys or accounts are required. The map uses [OpenStreetMap](https://www.openstreetmap.org/copyright) tiles, so the map itself needs a network connection. After the app is installed, the shell still opens offline.

For a public deployment, use a tile service that allows your traffic.

## License

MIT. See [LICENSE](LICENSE).
