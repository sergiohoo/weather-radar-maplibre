import { onScopeDispose, reactive, watch } from 'vue'
import { FrameLoop, type FrameLoopOptions, type Speed } from '../lib/frameLoop'

/**
 * Vue wrapper around the pure FrameLoop. Owns the timer; the state machine owns the rules.
 * Uses a self-rescheduling setTimeout so speed/dwell changes apply to the very next frame.
 */
export function useFrameLoop(options: FrameLoopOptions) {
  const loop = new FrameLoop(options)
  const state = reactive({ index: loop.index, playing: loop.playing, speed: loop.speed })
  let timer: ReturnType<typeof setTimeout> | undefined

  const sync = () => {
    state.index = loop.index
    state.playing = loop.playing
    state.speed = loop.speed
  }

  const clear = () => {
    if (timer !== undefined) clearTimeout(timer)
    timer = undefined
  }

  const schedule = () => {
    clear()
    if (!loop.playing) return
    timer = setTimeout(() => {
      loop.tick()
      sync()
      schedule()
    }, loop.delayMs())
  }

  const act = (fn: () => void, reschedule = false) => {
    fn()
    sync()
    if (reschedule) schedule()
  }

  watch(
    () => state.playing,
    (p) => {
      if (!p) clear()
    },
  )
  onScopeDispose(clear)

  return {
    state,
    play: () => act(() => loop.play(), true),
    pause: () => act(() => loop.pause(), true),
    toggle: () => act(() => loop.toggle(), true),
    next: () => act(() => loop.next(), true),
    prev: () => act(() => loop.prev(), true),
    seek: (i: number) => act(() => loop.seek(i), true),
    setSpeed: (s: Speed) => act(() => loop.setSpeed(s), true),
  }
}
