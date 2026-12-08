import { describe, expect, it } from 'vitest'
import { FrameLoop, clampIndex, nextIndex, prevIndex } from './frameLoop'

describe('index helpers', () => {
  it('wraps forward and backward', () => {
    expect(nextIndex(10, 11)).toBe(0)
    expect(nextIndex(3, 11)).toBe(4)
    expect(prevIndex(0, 11)).toBe(10)
    expect(prevIndex(5, 11)).toBe(4)
  })

  it('clamps and rounds', () => {
    expect(clampIndex(-3, 11)).toBe(0)
    expect(clampIndex(99, 11)).toBe(10)
    expect(clampIndex(4.6, 11)).toBe(5)
    expect(clampIndex(Number.NaN, 11)).toBe(10)
  })
})

describe('FrameLoop', () => {
  it('rejects empty loops', () => {
    expect(() => new FrameLoop({ count: 0 })).toThrow(RangeError)
  })

  it('starts on the newest frame, paused', () => {
    const loop = new FrameLoop({ count: 11 })
    expect(loop.index).toBe(10)
    expect(loop.playing).toBe(false)
  })

  it('plays frames oldest -> newest in order, then wraps to the oldest', () => {
    const loop = new FrameLoop({ count: 4, startIndex: 0 })
    const seen = [loop.index]
    for (let i = 0; i < 5; i++) seen.push(loop.tick())
    expect(seen).toEqual([0, 1, 2, 3, 0, 1])
  })

  it('steps backward with wrap-around', () => {
    const loop = new FrameLoop({ count: 3, startIndex: 0 })
    expect(loop.prev()).toBe(2)
    expect(loop.prev()).toBe(1)
    expect(loop.next()).toBe(2)
  })

  it('scrubs to a frame and clamps out-of-range seeks', () => {
    const loop = new FrameLoop({ count: 11 })
    expect(loop.seek(3)).toBe(3)
    expect(loop.seek(-5)).toBe(0)
    expect(loop.seek(42)).toBe(10)
  })

  it('continues from the scrubbed frame', () => {
    const loop = new FrameLoop({ count: 11 })
    loop.seek(4)
    expect(loop.tick()).toBe(5)
  })

  it('toggles play/pause', () => {
    const loop = new FrameLoop({ count: 3 })
    loop.toggle()
    expect(loop.playing).toBe(true)
    loop.pause()
    expect(loop.playing).toBe(false)
    loop.play()
    expect(loop.playing).toBe(true)
  })

  it('scales the delay by speed', () => {
    const loop = new FrameLoop({
      count: 5,
      startIndex: 0,
      baseIntervalMs: 600,
      lastFrameDwellMs: 0,
    })
    expect(loop.delayMs()).toBe(600)
    loop.setSpeed(2)
    expect(loop.delayMs()).toBe(300)
    loop.setSpeed(0.5)
    expect(loop.delayMs()).toBe(1200)
  })

  it('dwells longer on the newest frame', () => {
    const loop = new FrameLoop({
      count: 5,
      startIndex: 3,
      baseIntervalMs: 600,
      lastFrameDwellMs: 900,
    })
    expect(loop.delayMs()).toBe(600)
    loop.seek(4)
    expect(loop.delayMs()).toBe(1500)
    loop.setSpeed(2)
    expect(loop.delayMs()).toBe(750)
  })

  it('works with a single frame', () => {
    const loop = new FrameLoop({ count: 1 })
    expect(loop.tick()).toBe(0)
    expect(loop.prev()).toBe(0)
  })
})
