import { createContext, use, useEffect, useEffectEvent } from 'react'

/** Set around a demo that plays by itself, on a card. Without it a reader operates the demo. */
export const AutoContext = createContext<{ playing: boolean } | null>(null)

/** How long each step of a demo that plays by itself stays, in ms. */
const STEP = 2200

/** Whether the demo plays by itself. While it does, takes the steps in turn, over and over. */
export function useAuto(steps: Array<() => void> = []) {
  const auto = use(AutoContext)
  const playing = auto?.playing ?? false
  const take = useEffectEvent((count: number) => steps[count % steps.length]?.())

  useEffect(() => {
    if (!playing) return
    let count = 0
    const timer = setInterval(() => take(count++), STEP)
    return () => clearInterval(timer)
  }, [playing])

  return { auto: auto !== null, playing }
}
