# WakeMe Bus 🚌

Sleep peacefully. We'll wake you at the right stop.

WakeMe Bus is a browser-based travel assistant that tracks your live GPS location and wakes you — with a siren, vibration, browser notification, and a spoken announcement — the moment you're close to your bus stop. Everything runs client-side; there is no backend or server.

## Features

- **Destination picker** — search by name (OpenStreetMap Nominatim, no key required), click-to-pin on a Google Map, or use your current location.
- **Live journey map** — Google Maps JavaScript API, with your position, the destination, the route line, and an alarm-radius circle. Adapts to dark mode with a custom map style.
- **Real-time stats** — distance remaining, ETA, live speed, and compass heading, all computed with the Haversine formula.
- **Smart alarm** — configurable trigger radius (300 m / 500 m / 700 m / 1 km) that fires a Web Audio siren, device vibration, a browser notification, and a spoken voice announcement together.
- **Voice milestones** — spoken callouts at 3 km, 2 km, and 1 km out, plus an arrival announcement.
- **Journey controls** — start, pause, resume, stop, mute alarm, and test alarm.
- **Settings** — alarm distance, alarm volume, voice language, dark mode, vibration on/off, voice on/off — all persisted to `localStorage`.
- **Travel history** — past journeys with date, destination, distance, and duration; delete individual records or clear all.
- **Resilient by design** — friendly error banners for denied location permission, unavailable GPS, or being offline; a Screen Wake Lock keeps the display on while tracking.
- **Installable PWA** — add it to your home screen and it works offline for the app shell (live map tiles still need a connection).

## Tech stack

- React 18 + TypeScript + Vite
- Tailwind CSS + Framer Motion
- React Router
- Google Maps JavaScript API via `@react-google-maps/api`
- Browser APIs: Geolocation, Web Speech (SpeechSynthesis), Web Audio, Notification, Vibration, Screen Wake Lock
- `localStorage` for all persistence — no backend

## Getting started

```bash
npm install
```

### Add your Google Maps API key

1. Get a key at [Google Cloud Console → Credentials](https://console.cloud.google.com/google/maps-apis/credentials).
2. Enable the **Maps JavaScript API** on that project. Road routing uses OSRM, so the Google Directions API is not required.
3. Copy `.env.example` to `.env` and paste your key:

   ```bash
   cp .env.example .env
   ```

   ```
   VITE_GOOGLE_MAPS_API_KEY=your_key_here
   ```

   Alternatively, for quick local testing, paste the key directly into `src/config.ts` where it's marked — but don't commit a real key that way.

Until a key is set, the map areas show a "Google Maps API key needed" placeholder instead of failing silently.

```bash
npm run dev
```

Open the printed local URL (typically `http://localhost:5173`) in a browser that supports geolocation. For the most realistic test, open it on your phone (over HTTPS or `localhost`) so GPS accuracy reflects real movement.

### Build for production

```bash
npm run build
npm run preview
```

## Project structure

```
src/
  components/     Reusable UI: buttons, cards, map, alarm overlay, nav
  pages/          Route-level screens: Home, Destination, Journey, Settings, History
  hooks/          useGeolocation, useJourney, useSettings, useWakeLock, useOnlineStatus, useGoogleMaps
  services/       storage, geocoding (Nominatim search), speech, alarm (Web Audio siren), notifications, wakeLock
  utils/          Haversine distance, bearing, ETA, formatting helpers
  context/        AppContext — shares settings & active destination across pages
  config.ts       Google Maps API key configuration
  types/          Shared TypeScript interfaces
```

## Notes on browser permissions

WakeMe Bus asks for two permissions the first time you use it:

1. **Location** — required for live tracking. Without it, the app shows a clear error and cannot calculate distance to your stop.
2. **Notifications** — optional; used to also surface alerts as a system notification while the tab is in the background.

If either is denied, the in-app alarm (siren + vibration + voice + on-screen overlay) still works as long as the tab stays open and location access is granted.

## Browser support

Built on standard, widely supported web APIs. Speech synthesis voices and the Screen Wake Lock API vary by browser — the app detects support and degrades gracefully (e.g. the siren, vibration, and on-screen alarm still fire even where voice or wake lock aren't available).
