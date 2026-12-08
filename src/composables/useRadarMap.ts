import * as maplibregl from 'maplibre-gl'
// MapLibre 6 resolves its worker with `new URL('./maplibre-gl-worker.mjs', import.meta.url)` at
// runtime, which Vite cannot see, so the worker is never emitted in production. Import it
// explicitly (`?worker&url` bundles it as its own entry, honouring `base`) and hand it over.
import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url'
import { onBeforeUnmount, onMounted, ref, watch, type Ref } from 'vue'
import { RADAR_MAX_ZOOM, buildFrames, tileUrl } from '../lib/radarFrames'

maplibregl.setWorkerUrl(workerUrl)

export const BASEMAP_STYLE = 'https://tiles.openfreemap.org/styles/dark'
export const FALLBACK_STYLE = 'https://demotiles.maplibre.org/style.json'
const US_CENTER: [number, number] = [-96.5, 38.5]
const REFRESH_MS = 5 * 60_000

export interface RadarMapInputs {
  activeIndex: Ref<number>
  visible: Ref<boolean>
  opacity: Ref<number>
  playing: Ref<boolean>
}

/**
 * One raster source + layer per frame, all created once. Animation only flips
 * `raster-opacity`; sources are never recreated while playing (see README).
 */
export function useRadarMap(container: Ref<HTMLElement | null>, inputs: RadarMapInputs) {
  const frames = buildFrames()
  const readyCount = ref(0)
  const mapReady = ref(false)
  const basemapFallback = ref(false)
  const lastRefresh = ref(new Date())
  let map: maplibregl.Map | undefined
  let refreshTimer: ReturnType<typeof setInterval> | undefined
  const applied: number[] = frames.map(() => 0)

  const cacheBust = () => Math.floor(Date.now() / REFRESH_MS)

  function updateReady() {
    if (!map) return
    readyCount.value = frames.filter(
      (f) => map!.getSource(f.sourceId) && map!.isSourceLoaded(f.sourceId),
    ).length
  }

  /** Only touches layers whose opacity actually changes. */
  function applyOpacity() {
    if (!map || !mapReady.value) return
    frames.forEach((f, i) => {
      const target =
        inputs.visible.value && i === inputs.activeIndex.value ? inputs.opacity.value : 0
      if (applied[i] !== target) {
        map!.setPaintProperty(f.layerId, 'raster-opacity', target)
        applied[i] = target
      }
    })
  }

  function addRadar(m: maplibregl.Map) {
    // Slot the radar under the first label layer so place names stay readable.
    const firstSymbol = m.getStyle().layers.find((l) => l.type === 'symbol')?.id
    const bust = cacheBust()
    for (const f of frames) {
      m.addSource(f.sourceId, {
        type: 'raster',
        tiles: [tileUrl(f, bust)],
        tileSize: 256,
        maxzoom: RADAR_MAX_ZOOM,
        attribution:
          'Radar: <a href="https://mesonet.agron.iastate.edu/" target="_blank" rel="noopener">Iowa Environmental Mesonet</a> (NEXRAD)',
      })
      m.addLayer(
        {
          id: f.layerId,
          type: 'raster',
          source: f.sourceId,
          paint: {
            'raster-opacity': 0,
            'raster-opacity-transition': { duration: 0, delay: 0 },
            'raster-fade-duration': 0,
          },
        },
        firstSymbol,
      )
    }
  }

  /**
   * Re-point sources at fresh URLs without interrupting playback. The frame on
   * screen is refreshed last (and only once it is no longer visible while playing),
   * because setTiles clears that source's tiles until the new ones arrive.
   */
  async function refresh() {
    if (!map || !mapReady.value) return
    const bust = cacheBust()
    const order = frames
      .filter((f) => f.index !== inputs.activeIndex.value)
      .concat(frames.filter((f) => f.index === inputs.activeIndex.value))
    for (const f of order) {
      // While playing, wait (bounded) until the loop has moved off this frame.
      for (
        let guard = 0;
        guard < 30 && f.index === inputs.activeIndex.value && inputs.playing.value;
        guard++
      ) {
        await new Promise<void>((r) => setTimeout(r, 300))
      }
      const src = map?.getSource(f.sourceId) as maplibregl.RasterTileSource | undefined
      src?.setTiles([tileUrl(f, bust)])
      await new Promise<void>((r) => setTimeout(r, 150))
    }
    lastRefresh.value = new Date()
  }

  onMounted(() => {
    if (!container.value) return
    map = new maplibregl.Map({
      container: container.value,
      style: BASEMAP_STYLE,
      center: US_CENTER,
      zoom: 4,
      minZoom: 2,
      maxZoom: 11,
      keyboard: false, // arrow keys are reserved for stepping through frames
      attributionControl: false,
      dragRotate: false,
      touchPitch: false,
    })
    map.addControl(new maplibregl.AttributionControl({ compact: true }), 'top-right')
    map.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'top-left')
    map.touchZoomRotate.disableRotation()

    map.on('error', (e) => {
      // Only a failed *style* fetch triggers the fallback; tile errors are ignored.
      const isStyleError =
        !(e as unknown as { sourceId?: string }).sourceId &&
        !mapReady.value &&
        !map?.isStyleLoaded()
      if (isStyleError && !basemapFallback.value) {
        basemapFallback.value = true
        map?.setStyle(FALLBACK_STYLE)
      }
    })
    map.on('style.load', () => {
      if (!map || map.getSource(frames[0]!.sourceId)) return
      addRadar(map)
      applied.fill(0)
      mapReady.value = true
      applyOpacity()
    })
    // The OpenFreeMap style references a sprite icon it does not ship; supply a blank one.
    map.setMissingStyleImageResolver((id) => {
      if (map && !map.hasImage(id)) {
        map.addImage(id, { width: 1, height: 1, data: new Uint8Array(4) })
      }
    })
    // Compact attribution opens by default on wide screens; start it collapsed.
    map.once('load', () => {
      const el = map?.getContainer().querySelector('.maplibregl-ctrl-attrib')
      el?.classList.remove('maplibregl-compact-show')
      el?.removeAttribute('open')
    })
    map.on('sourcedata', updateReady)
    map.on('idle', updateReady)

    refreshTimer = setInterval(() => void refresh(), REFRESH_MS)
  })

  watch([inputs.activeIndex, inputs.visible, inputs.opacity, mapReady], applyOpacity)

  onBeforeUnmount(() => {
    if (refreshTimer) clearInterval(refreshTimer)
    map?.remove()
  })

  return { frames, readyCount, mapReady, basemapFallback, lastRefresh, refresh }
}
