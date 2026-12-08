<script setup lang="ts">
import { SPEEDS, type Speed } from '../lib/frameLoop'

defineProps<{
  index: number
  max: number
  playing: boolean
  speed: Speed
  utcLabel: string
  localLabel: string
  offsetLabel: string
  oldestLabel: string
  newestLabel: string
}>()

defineEmits<{
  toggle: []
  prev: []
  next: []
  seek: [index: number]
  speed: [speed: Speed]
}>()
</script>

<template>
  <section class="timeline" aria-label="Radar timeline">
    <div class="row">
      <div class="transport" role="group" aria-label="Playback">
        <button type="button" class="icon" aria-label="Previous frame" @click="$emit('prev')">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h2v14H7zM20 5v14L10 12z" /></svg>
        </button>
        <button
          type="button"
          class="icon primary"
          :aria-label="playing ? 'Pause animation' : 'Play animation'"
          @click="$emit('toggle')"
        >
          <svg v-if="playing" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M6 5h4v14H6zM14 5h4v14h-4z" />
          </svg>
          <svg v-else viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4l13 8-13 8z" /></svg>
        </button>
        <button type="button" class="icon" aria-label="Next frame" @click="$emit('next')">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M15 5h2v14h-2zM4 5l10 7-10 7z" />
          </svg>
        </button>
      </div>

      <div class="stamp" aria-live="off">
        <strong>{{ utcLabel }}</strong>
        <span>{{ localLabel }} local</span>
        <span class="offset">{{ offsetLabel }}</span>
      </div>

      <div class="speed" role="group" aria-label="Playback speed">
        <button
          v-for="s in SPEEDS"
          :key="s"
          type="button"
          class="chip"
          :aria-pressed="speed === s"
          :aria-label="`${s} times speed`"
          @click="$emit('speed', s)"
        >
          {{ s }}×
        </button>
      </div>
    </div>

    <div class="scrub">
      <input
        type="range"
        min="0"
        :max="max"
        step="1"
        :value="index"
        aria-label="Radar frame"
        :aria-valuetext="`${utcLabel}, ${offsetLabel}`"
        @input="$emit('seek', Number(($event.target as HTMLInputElement).value))"
      />
      <div class="ends" aria-hidden="true">
        <span>{{ oldestLabel }}</span>
        <span>{{ newestLabel }}</span>
      </div>
    </div>
  </section>
</template>

<style scoped>
.timeline {
  display: grid;
  gap: 8px;
}
.row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px 14px;
  justify-content: space-between;
}
.transport,
.speed {
  display: flex;
  gap: 6px;
}
button {
  font: inherit;
  cursor: pointer;
  color: var(--text);
  background: #1a2634;
  border: 1px solid var(--border);
  border-radius: 8px;
}
button:hover {
  border-color: var(--accent);
}
.icon {
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
}
.icon svg {
  width: 22px;
  height: 22px;
  fill: currentColor;
}
.primary {
  background: var(--accent);
  color: var(--on-accent);
  border-color: var(--accent);
}
.chip {
  min-width: 48px;
  height: 44px;
  padding: 0 10px;
  font-weight: 600;
}
.chip[aria-pressed='true'] {
  background: var(--accent);
  color: var(--on-accent);
  border-color: var(--accent);
}
.stamp {
  display: flex;
  flex-direction: column;
  min-width: 130px;
  font-variant-numeric: tabular-nums;
  line-height: 1.3;
}
.stamp strong {
  font-size: 1.15rem;
}
.stamp span {
  color: var(--muted);
  font-size: 0.85rem;
}
.stamp .offset {
  color: var(--accent);
  font-weight: 600;
}
.scrub input {
  width: 100%;
  height: 32px;
  margin: 0;
  accent-color: var(--accent);
  cursor: pointer;
}
.ends {
  display: flex;
  justify-content: space-between;
  color: var(--muted);
  font-size: 0.8rem;
}
</style>
