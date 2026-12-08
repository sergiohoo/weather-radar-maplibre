/**
 * Reflectivity legend stops. Colours come from IEM's NEXRAD mosaic documentation
 * ramp image (https://mesonet.agron.iastate.edu/docs/nexrad_mosaic/reflect_ramp.png),
 * which follows the standard NWS 5-dBZ reflectivity palette. The served tiles are
 * resampled/smoothed, so on-map colours are close to, not identical to, these stops.
 */
export interface LegendStop {
  dbz: number
  color: string
}

export const LEGEND_STOPS: readonly LegendStop[] = [
  { dbz: 5, color: '#00ecec' },
  { dbz: 10, color: '#01a0f6' },
  { dbz: 15, color: '#0000f6' },
  { dbz: 20, color: '#00ff00' },
  { dbz: 25, color: '#00c800' },
  { dbz: 30, color: '#009000' },
  { dbz: 35, color: '#ffff00' },
  { dbz: 40, color: '#e7c000' },
  { dbz: 45, color: '#ff9000' },
  { dbz: 50, color: '#ff0000' },
  { dbz: 55, color: '#d60000' },
  { dbz: 60, color: '#c00000' },
  { dbz: 65, color: '#ff00ff' },
  { dbz: 70, color: '#9955c9' },
  { dbz: 75, color: '#ffffff' },
]

/** Hard-stop CSS gradient: one equal-width block per 5-dBZ class. */
export function legendGradient(stops: readonly LegendStop[] = LEGEND_STOPS): string {
  const w = 100 / stops.length
  const parts = stops.map(
    (s, i) => `${s.color} ${(i * w).toFixed(3)}% ${((i + 1) * w).toFixed(3)}%`,
  )
  return `linear-gradient(to right, ${parts.join(', ')})`
}
