import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vitest/config'

// GitHub Pages serves project sites from /<repo>/. Override with VITE_BASE if the repo is renamed.
export default defineConfig(({ command }) => ({
  base: command === 'build' ? (process.env.VITE_BASE ?? '/weather-radar-maplibre/') : '/',
  plugins: [vue()],
  // maplibre-gl 6 spawns its worker via new URL(import.meta.url); pre-bundling breaks that path in dev.
  optimizeDeps: { exclude: ['maplibre-gl'] },
  build: { chunkSizeWarningLimit: 1300 },
  test: { environment: 'node', include: ['src/**/*.test.ts'] },
}))
