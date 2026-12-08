<script setup lang="ts">
defineProps<{ visible: boolean; opacity: number; ready: number; total: number }>()
defineEmits<{ 'update:visible': [value: boolean]; 'update:opacity': [value: number] }>()
</script>

<template>
  <section class="layers" aria-label="Radar layer">
    <label class="switch">
      <input
        type="checkbox"
        :checked="visible"
        @change="$emit('update:visible', ($event.target as HTMLInputElement).checked)"
      />
      <span>Radar layer</span>
    </label>
    <label class="opacity">
      <span>Opacity {{ Math.round(opacity * 100) }}%</span>
      <input
        type="range"
        min="0.1"
        max="1"
        step="0.05"
        :value="opacity"
        :disabled="!visible"
        @input="$emit('update:opacity', Number(($event.target as HTMLInputElement).value))"
      />
    </label>
    <p class="status" role="status">
      <span class="dot" :class="{ done: ready === total }" aria-hidden="true"></span>
      {{ ready }}/{{ total }} frames ready
    </p>
  </section>
</template>

<style scoped>
.layers {
  display: grid;
  gap: 8px;
}
.switch {
  display: flex;
  align-items: center;
  gap: 10px;
  min-height: 32px;
  font-weight: 600;
  cursor: pointer;
}
.switch input {
  width: 20px;
  height: 20px;
  accent-color: var(--accent);
}
.opacity {
  display: grid;
  gap: 2px;
  color: var(--muted);
  font-size: 0.85rem;
}
.opacity input {
  width: 100%;
  margin: 0;
  height: 28px;
  accent-color: var(--accent);
}
.status {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 0;
  color: var(--muted);
  font-size: 0.85rem;
  font-variant-numeric: tabular-nums;
}
.dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #e0a030;
}
.dot.done {
  background: #3ddc84;
}
</style>
