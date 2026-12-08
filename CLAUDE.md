# CLAUDE.md

Public portfolio demo: animated NEXRAD radar loop on MapLibre GL JS.

## Stack

Vite + Vue 3 (`<script setup>`) + TypeScript strict + MapLibre GL JS 6. Vitest, ESLint (flat config), Prettier.
No backend, no API keys. Radar: IEM NEXRAD N0Q tiles. Basemap: OpenFreeMap `dark`
(fallback `demotiles.maplibre.org/style.json`).

## Commands

- `npm run dev` — dev server (http://localhost:5173)
- `npm run test` — Vitest (pure logic in `src/lib`)
- `npm run lint` / `npm run format`
- `npm run build` — `vue-tsc --noEmit && vite build`; `base` is `/weather-radar-maplibre/` for Pages (`VITE_BASE` overrides)

## Conventions

- Animation rules live in `src/lib/frameLoop.ts` (pure, no Vue/DOM/timers) and must stay unit-tested.
- Layer pool: one raster source+layer per frame, created once. Animate only via `raster-opacity`
  (never recreate sources while playing). `setTiles` only for the 5-min refresh.
- MapLibre 6 locates its worker via a runtime `new URL(...)` that Vite cannot see. `useRadarMap.ts` imports it with `?worker&url` and calls `setWorkerUrl()`; do not remove that. CI (`scripts/check-worker.sh`) fails if `dist/assets` lacks the worker.
- `vite preview` answers 404 to requests with `Sec-Fetch-Dest: script` (i.e. real browsers); verify builds with a plain static server under the base path instead.
- Arrow keys / Space belong to the frame loop; map `keyboard` is disabled on purpose.
- Accessibility: visible focus, AA contrast, `aria-label` on icon buttons. No yellow-on-white text.
- GitHub Actions use `runs-on: ubuntu-24.04` (not `ubuntu-latest`).
- Atomic Conventional-Commit messages; do not push without the owner's approval.
- Un deploy se da por bueno solo después de abrir la URL publicada en un navegador y revisar la consola.
