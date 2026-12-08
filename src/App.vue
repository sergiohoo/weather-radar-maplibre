<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import LayerControls from './components/LayerControls.vue'
import RadarLegend from './components/RadarLegend.vue'
import TimelineControls from './components/TimelineControls.vue'
import { useFrameLoop } from './composables/useFrameLoop'
import { useRadarMap } from './composables/useRadarMap'
import {
  FRAME_COUNT,
  floorToStep,
  formatLocal,
  formatOffset,
  formatUtc,
  frameTime,
} from './lib/radarFrames'

const mapEl = ref<HTMLElement | null>(null)
const radarVisible = ref(true)
const radarOpacity = ref(0.8)
const newest = ref(floorToStep(new Date()))

const loop = useFrameLoop({ count: FRAME_COUNT })
const activeIndex = computed(() => loop.state.index)
const playing = computed(() => loop.state.playing)

const { frames, readyCount, basemapFallback, lastRefresh } = useRadarMap(mapEl, {
  activeIndex,
  visible: radarVisible,
  opacity: radarOpacity,
  playing,
})

// Frame times follow the 5-minute refresh; labels move, playback does not stop.
watch(lastRefresh, () => (newest.value = floorToStep(new Date())))

const current = computed(() => frames[activeIndex.value]!)
const currentTime = computed(() => frameTime(newest.value, current.value))
const utcLabel = computed(() => formatUtc(currentTime.value))
const localLabel = computed(() => formatLocal(currentTime.value))
const offsetLabel = computed(() => formatOffset(current.value.minutesAgo))
const oldestLabel = computed(() => formatOffset(frames[0]!.minutesAgo))

function onKeydown(e: KeyboardEvent) {
  if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return
  const el = e.target as HTMLElement | null
  const tag = el?.tagName
  const isRange = tag === 'INPUT' && (el as HTMLInputElement).type === 'range'
  if (e.key === ' ' || e.code === 'Space') {
    // Buttons, checkboxes and links already handle Space natively.
    if (tag === 'BUTTON' || tag === 'A' || tag === 'SELECT' || (tag === 'INPUT' && !isRange)) return
    e.preventDefault()
    loop.toggle()
  } else if ((e.key === 'ArrowLeft' || e.key === 'ArrowRight') && !isRange && tag !== 'SELECT') {
    e.preventDefault()
    if (e.key === 'ArrowLeft') loop.prev()
    else loop.next()
  }
}

onMounted(() => window.addEventListener('keydown', onKeydown))
onBeforeUnmount(() => window.removeEventListener('keydown', onKeydown))
</script>

<template>
  <div class="app">
    <div ref="mapEl" class="map" role="application" aria-label="Weather radar map"></div>

    <header class="title">
      <h1>Radar Loop</h1>
      <p>US NEXRAD composite · last 50 min</p>
    </header>

    <p v-if="basemapFallback" class="notice" role="status">
      Basemap fallback in use (OpenFreeMap unavailable).
    </p>

    <aside class="dock" aria-label="Radar controls">
      <TimelineControls
        class="cell-timeline"
        :index="activeIndex"
        :max="FRAME_COUNT - 1"
        :playing="playing"
        :speed="loop.state.speed"
        :utc-label="utcLabel"
        :local-label="localLabel"
        :offset-label="offsetLabel"
        :oldest-label="oldestLabel"
        newest-label="now"
        @toggle="loop.toggle"
        @prev="loop.prev"
        @next="loop.next"
        @seek="loop.seek"
        @speed="loop.setSpeed"
      />
      <LayerControls
        v-model:visible="radarVisible"
        v-model:opacity="radarOpacity"
        class="cell-layers"
        :ready="readyCount"
        :total="FRAME_COUNT"
      />
      <RadarLegend class="cell-legend" />
      <p class="credit cell-credit">
        Radar data:
        <a href="https://mesonet.agron.iastate.edu/" target="_blank" rel="noopener"
          >Iowa Environmental Mesonet</a
        >
        (NEXRAD composite). Basemap ©
        <a href="https://openfreemap.org" target="_blank" rel="noopener">OpenFreeMap</a>
        ©
        <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener"
          >OpenStreetMap</a
        >
        contributors. Keys: Space play/pause · ←/→ step.
      </p>
    </aside>
  </div>
</template>

<style scoped>
.app {
  position: relative;
  height: 100%;
  overflow: hidden;
}
.map {
  position: absolute;
  inset: 0;
}
.title {
  position: absolute;
  top: var(--gap);
  left: 56px;
  padding: 6px 12px;
  background: var(--panel);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  pointer-events: none;
}
.title h1 {
  margin: 0;
  font-size: 1rem;
}
.title p {
  margin: 0;
  color: var(--muted);
  font-size: 0.8rem;
}
.notice {
  position: absolute;
  top: 64px;
  left: var(--gap);
  margin: 0;
  padding: 6px 10px;
  background: var(--panel);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  font-size: 0.85rem;
}
.dock {
  position: absolute;
  left: var(--gap);
  right: var(--gap);
  bottom: var(--gap);
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px var(--gap);
  padding: var(--gap);
  background: var(--panel);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  max-height: 60%;
  overflow: auto;
}
.cell-timeline,
.cell-credit {
  grid-column: 1 / -1;
}
.cell-layers,
.cell-legend {
  grid-column: span 1;
}
.credit {
  margin: 0;
  color: var(--muted);
  font-size: 0.75rem;
  line-height: 1.4;
}
.credit a {
  color: var(--accent);
}
@media (max-width: 599px) {
  .cell-credit {
    display: none; /* credits stay in the map's attribution control on small screens */
  }
}
@media (min-width: 900px) {
  .dock {
    left: 50%;
    right: auto;
    width: min(1040px, calc(100% - 2 * var(--gap)));
    transform: translateX(-50%);
    grid-template-columns: 1.5fr 1fr 1fr;
    align-items: start;
  }
  .cell-timeline,
  .cell-layers,
  .cell-legend {
    grid-column: auto;
  }
}
</style>
