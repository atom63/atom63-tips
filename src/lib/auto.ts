import { createContext, use, useEffect, useEffectEvent } from 'react'

/**
 * Set around a demo that plays by itself, on a card. Without it a reader operates the demo. In a film the steps come
 * once, each at its beat, in ms. In a list it stands still, and there a demo that starts empty can start at its end.
 */
export const AutoContext = createContext<{
  playing: boolean
  beats?: number[]
  still?: boolean
} | null>(null)

/** How long each step of a demo that plays by itself stays, in ms. */
const STEP = 2200

/** A film's times, in ms: when After starts, how long each of its steps stays, and how long the end does. */
export const FILM = { turn: 4400, step: 3000, end: 2800 }

/** Whether the demo is in a film. */
export const useFilm = () => use(AutoContext)?.beats !== undefined

/** Whether the demo never plays, as in a list. */
export const useStill = () => use(AutoContext)?.still ?? false

/** Steps that carry a value from 0 to 1, one a frame, for what the browser would otherwise move by its own clock. */
export const glide = (from: number, to: number, move: (part: number) => void) =>
  Array.from(
    { length: Math.round((to - from) / 33) + 1 },
    (_, at, all = (to - from) / 33): Beat => {
      const part = Math.min(1, at / all)
      return [from + at * 33, () => move(part * part * (3 - 2 * part))]
    }
  )

type Beat = [at: number, step: () => void]

/** Whether the demo plays by itself. While it does, takes the steps in turn, over and over. A film that needs other steps than the card gives its own, each with its time. */
export function useAuto(steps: Array<() => void> = [], film?: Beat[]) {
  const auto = use(AutoContext)
  const playing = auto?.playing ?? false
  const beats = auto?.beats
  const take = useEffectEvent((count: number) => steps[count % steps.length]?.())
  const schedule = useEffectEvent((at: number[]) =>
    (film ?? at.map((beat, count): Beat => [beat, () => take(count)])).map(([beat, step]) =>
      setTimeout(step, beat)
    )
  )

  useEffect(() => {
    if (!playing) return
    if (beats) {
      const timers = schedule(beats)
      return () => timers.forEach(clearTimeout)
    }
    let count = 0
    const timer = setInterval(() => take(count++), STEP)
    return () => clearInterval(timer)
  }, [playing, beats])

  return { auto: auto !== null, playing }
}
