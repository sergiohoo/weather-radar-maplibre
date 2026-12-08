<script setup lang="ts">
import { LEGEND_STOPS, legendGradient } from '../lib/legend'

const gradient = legendGradient()
const first = LEGEND_STOPS[0]!.dbz
const last = LEGEND_STOPS[LEGEND_STOPS.length - 1]!.dbz
// Each stop is a block starting at its dBZ value; tick every 10 dBZ at the block edge.
const ticks = LEGEND_STOPS.filter((s) => s.dbz % 10 === 0).map((s) => ({
  dbz: s.dbz,
  left: `${((s.dbz - first) / (last - first + 5)) * 100}%`,
}))
</script>

<template>
  <section class="legend" aria-label="Reflectivity legend">
    <h2>Reflectivity (dBZ)</h2>
    <div
      class="bar"
      role="img"
      aria-label="Colour scale from 5 dBZ light rain (cyan) to 75 dBZ extreme (white)"
      :style="{ background: gradient }"
    ></div>
    <ol class="ticks" aria-hidden="true">
      <li v-for="t in ticks" :key="t.dbz" :style="{ left: t.left }">{{ t.dbz }}</li>
    </ol>
    <p class="hint"><span>Light</span><span>Intense</span></p>
  </section>
</template>

<style scoped>
.legend {
  display: grid;
  gap: 4px;
}
h2 {
  margin: 0;
  font-size: 0.85rem;
  font-weight: 600;
}
.bar {
  height: 12px;
  border-radius: 3px;
  border: 1px solid var(--border);
}
.ticks {
  position: relative;
  height: 1.1em;
  margin: 0;
  padding: 0;
  list-style: none;
  color: var(--muted);
  font-size: 0.75rem;
  font-variant-numeric: tabular-nums;
}
.ticks li {
  position: absolute;
  transform: translateX(-50%);
}
.hint {
  display: flex;
  justify-content: space-between;
  margin: 0;
  color: var(--muted);
  font-size: 0.75rem;
}
</style>
