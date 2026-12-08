# Radar Loop

[![Radar Loop animated demo](docs/images/demo.gif)](https://sergiohoo.github.io/weather-radar-maplibre/)

An animated US NEXRAD weather-radar loop built with **MapLibre GL JS**, **Vue 3** and **TypeScript**.
Last 50 minutes in 5-minute frames, with a scrubbable timeline, speed control, layer opacity and a
dBZ legend. No backend, no API keys.

![Radar Loop screenshot](docs/screenshot.png)

**Live demo:** https://sergiohoo.github.io/weather-radar-maplibre/

## Features

- Smooth 11-frame loop (−50 min … now) with play/pause, scrub slider, 0.5× / 1× / 2×
- Frame timestamp in UTC and local time, plus "−25 min" offset
- Radar on/off toggle and opacity slider
- Reflectivity (dBZ) legend
- "9/11 frames ready" preload indicator
- Auto-refresh every 5 minutes without interrupting the animation
- Keyboard: <kbd>Space</kbd> play/pause, <kbd>←</kbd>/<kbd>→</kbd> previous/next frame
- Responsive (375 px → desktop), visible focus rings, AA contrast, `aria-label`s

## Run it

```bash
npm install
npm run dev      # http://localhost:5173
npm run test     # Vitest
npm run lint     # ESLint
npm run build    # type-check + production build
```

## Architecture

```
src/lib/frameLoop.ts          pure state machine (index, wrap, scrub, speed) — unit tested
src/lib/radarFrames.ts        IEM product names, tile URLs, time formatting — unit tested
src/lib/legend.ts             dBZ colour stops
src/composables/useFrameLoop  Vue wrapper that owns the timer
src/composables/useRadarMap   MapLibre map, layer pool, preload tracking, refresh
src/components/*              timeline, layer controls, legend
```

### Why a layer pool + opacity instead of `setTiles`?

Swapping a raster source's tile URL (`setTiles`) clears that source's tiles and refetches them, so
every frame change would flash or show a blank map while tiles reload. Instead, one raster
source + layer is created **once per frame** at startup (11 total). All layers load their tiles
in the background with `raster-opacity: 0`; showing a frame is just setting one layer's opacity to
the chosen value and the previous one to 0. `raster-fade-duration` and `raster-opacity-transition`
are set to 0 so the swap is instant. No source is recreated while animating.

`setTiles` is used only for the 5-minute refresh (with a `?t=` cache-buster): the frame currently on
screen is refreshed last, and while playing it waits until the loop has moved to another frame.

## Limitations

- Pre-coloured raster images only. Colouring raw data tiles (e.g. mapping dBZ values with a custom
  WebGL layer) is out of scope.
- CONUS coverage only; radar zoom is capped at z10 (the source is ~0.5 km/px; MapLibre overzooms past it).
- Frame timestamps are nominal (current time floored to 5 min); IEM can lag a few minutes.
- The legend uses IEM's documented NWS palette; served tiles are resampled so colours are approximate.
- Not for operational or safety-critical use.

## Attributions

Radar © Iowa Environmental Mesonet (NEXRAD); basemap © OpenFreeMap, OpenMapTiles, OpenStreetMap
contributors. See [ATTRIBUTIONS.md](ATTRIBUTIONS.md).

## License

MIT — see [LICENSE](LICENSE).
