import { describe, expect, it } from 'vitest'
import {
  buildFrames,
  floorToStep,
  formatOffset,
  frameTime,
  productName,
  tileUrl,
} from './radarFrames'

describe('radarFrames', () => {
  it('maps minutes to IEM product names', () => {
    expect(productName(0)).toBe('nexrad-n0q-900913')
    expect(productName(5)).toBe('nexrad-n0q-900913-m05m')
    expect(productName(50)).toBe('nexrad-n0q-900913-m50m')
  })

  it('builds 11 frames ordered oldest -> newest', () => {
    const frames = buildFrames()
    expect(frames).toHaveLength(11)
    expect(frames[0]!.minutesAgo).toBe(50)
    expect(frames[10]!.minutesAgo).toBe(0)
    expect(new Set(frames.map((f) => f.sourceId)).size).toBe(11)
  })

  it('adds a cache-busting query only when asked', () => {
    const f = buildFrames()[10]!
    expect(tileUrl(f)).toMatch(/nexrad-n0q-900913\/\{z\}\/\{x\}\/\{y\}\.png$/)
    expect(tileUrl(f, 123)).toMatch(/\.png\?t=123$/)
  })

  it('floors to the 5 minute grid and computes frame times', () => {
    const newest = floorToStep(new Date('2026-01-01T12:07:45Z'))
    expect(newest.toISOString()).toBe('2026-01-01T12:05:00.000Z')
    const oldest = buildFrames()[0]!
    expect(frameTime(newest, oldest).toISOString()).toBe('2026-01-01T11:15:00.000Z')
  })

  it('formats offsets', () => {
    expect(formatOffset(0)).toBe('now')
    expect(formatOffset(25)).toBe('−25 min')
  })
})
