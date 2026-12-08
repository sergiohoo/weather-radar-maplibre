/**
 * Radar frame definitions for the IEM NEXRAD N0Q composite (CONUS, Web Mercator).
 * Verified URL variants: `nexrad-n0q-900913` (current) and `-m05m` … `-m50m`.
 */

export const IEM_TILE_BASE = 'https://mesonet.agron.iastate.edu/cache/tile.py/1.0.0'
export const FRAME_STEP_MIN = 5
export const FRAME_COUNT = 11
/** Source maxzoom: N0Q is ~0.5 km/px, so z10 is native; MapLibre overzooms beyond it. */
export const RADAR_MAX_ZOOM = 10

export interface RadarFrame {
  /** Position in the loop: 0 = oldest, FRAME_COUNT - 1 = current. */
  index: number
  /** Minutes before the newest frame (0 for the current product). */
  minutesAgo: number
  /** IEM product name, e.g. `nexrad-n0q-900913-m25m`. */
  product: string
  sourceId: string
  layerId: string
}

export function productName(minutesAgo: number): string {
  if (minutesAgo === 0) return 'nexrad-n0q-900913'
  return `nexrad-n0q-900913-m${String(minutesAgo).padStart(2, '0')}m`
}

/** Oldest -> newest. */
export function buildFrames(count = FRAME_COUNT, stepMin = FRAME_STEP_MIN): RadarFrame[] {
  return Array.from({ length: count }, (_, index) => {
    const minutesAgo = (count - 1 - index) * stepMin
    return {
      index,
      minutesAgo,
      product: productName(minutesAgo),
      sourceId: `radar-src-${index}`,
      layerId: `radar-lyr-${index}`,
    }
  })
}

/** Tile URL template. `cacheBust` is a number that changes every refresh. */
export function tileUrl(frame: RadarFrame, cacheBust?: number): string {
  const q = cacheBust === undefined ? '' : `?t=${cacheBust}`
  return `${IEM_TILE_BASE}/${frame.product}/{z}/{x}/{y}.png${q}`
}

/** Round a date down to the 5-minute grid IEM publishes on. */
export function floorToStep(date: Date, stepMin = FRAME_STEP_MIN): Date {
  const ms = stepMin * 60_000
  return new Date(Math.floor(date.getTime() / ms) * ms)
}

/** Nominal timestamp of a frame relative to the newest frame time. */
export function frameTime(newest: Date, frame: RadarFrame): Date {
  return new Date(newest.getTime() - frame.minutesAgo * 60_000)
}

export function formatOffset(minutesAgo: number): string {
  return minutesAgo === 0 ? 'now' : `−${minutesAgo} min`
}

export function formatUtc(date: Date): string {
  const hh = String(date.getUTCHours()).padStart(2, '0')
  const mm = String(date.getUTCMinutes()).padStart(2, '0')
  return `${hh}:${mm} UTC`
}

export function formatLocal(date: Date, locale?: string): string {
  return new Intl.DateTimeFormat(locale, { hour: '2-digit', minute: '2-digit' }).format(date)
}
