/**
 * Pure frame-loop state machine. No Vue, no DOM, no timers: the caller owns the
 * clock and calls `tick()` whenever `delayMs()` has elapsed. That keeps every
 * rule (ordering, wrap-around, scrub, speed) unit-testable.
 */

export const SPEEDS = [0.5, 1, 2] as const
export type Speed = (typeof SPEEDS)[number]

export interface FrameLoopOptions {
  /** Number of frames in the loop (oldest = index 0, newest = count - 1). */
  count: number
  /** Milliseconds each frame is shown at 1x. */
  baseIntervalMs?: number
  /** Extra dwell on the newest frame (in 1x ms) so the "now" image is readable. */
  lastFrameDwellMs?: number
  /** Initial frame index. Defaults to the newest frame. */
  startIndex?: number
  speed?: Speed
}

export interface FrameLoopState {
  readonly count: number
  readonly index: number
  readonly playing: boolean
  readonly speed: Speed
}

export const DEFAULT_BASE_INTERVAL_MS = 600
export const DEFAULT_LAST_FRAME_DWELL_MS = 900

export function clampIndex(index: number, count: number): number {
  if (count <= 0) return 0
  if (!Number.isFinite(index)) return count - 1
  return Math.min(count - 1, Math.max(0, Math.round(index)))
}

/** Next index with wrap-around (newest -> oldest). */
export function nextIndex(index: number, count: number): number {
  if (count <= 0) return 0
  return (index + 1) % count
}

/** Previous index with wrap-around (oldest -> newest). */
export function prevIndex(index: number, count: number): number {
  if (count <= 0) return 0
  return (index - 1 + count) % count
}

export class FrameLoop implements FrameLoopState {
  readonly count: number
  index: number
  playing = false
  speed: Speed
  private readonly baseIntervalMs: number
  private readonly lastFrameDwellMs: number

  constructor(options: FrameLoopOptions) {
    if (!Number.isInteger(options.count) || options.count < 1) {
      throw new RangeError('FrameLoop needs at least one frame')
    }
    this.count = options.count
    this.baseIntervalMs = options.baseIntervalMs ?? DEFAULT_BASE_INTERVAL_MS
    this.lastFrameDwellMs = options.lastFrameDwellMs ?? DEFAULT_LAST_FRAME_DWELL_MS
    this.index = clampIndex(options.startIndex ?? options.count - 1, options.count)
    this.speed = options.speed ?? 1
  }

  play(): void {
    this.playing = true
  }

  pause(): void {
    this.playing = false
  }

  toggle(): void {
    this.playing = !this.playing
  }

  /** Advance one frame (wraps). Returns the new index. */
  tick(): number {
    this.index = nextIndex(this.index, this.count)
    return this.index
  }

  next(): number {
    return this.tick()
  }

  prev(): number {
    this.index = prevIndex(this.index, this.count)
    return this.index
  }

  /** Jump to a frame (slider scrub). Out-of-range values are clamped. */
  seek(index: number): number {
    this.index = clampIndex(index, this.count)
    return this.index
  }

  setSpeed(speed: Speed): void {
    this.speed = speed
  }

  /** How long to wait before the next `tick()` given the current frame and speed. */
  delayMs(): number {
    const dwell = this.index === this.count - 1 ? this.lastFrameDwellMs : 0
    return (this.baseIntervalMs + dwell) / this.speed
  }
}
