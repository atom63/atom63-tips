import { useLayoutEffect, useRef, useState } from 'react'
import { useReducedMotion } from 'motion/react'

import type { Tip } from '@/content/tips'
import { AutoContext } from '@/lib/auto'
import { useSeen } from '@/lib/seen'

/** The most a small demo grows, so that it still looks like the UI it is. */
const LARGEST = 1.6

/** A demo playing by itself, while it's on the screen. */
export function Mini({ tip, playing }: { tip: Tip; playing: boolean }) {
  const { Demo } = tip
  const [width, height] = tip.size ?? [400, 290]
  const frame = useRef<HTMLDivElement>(null)
  const [box, setBox] = useState({ scale: 1, left: 0, height })
  const seen = useSeen(frame)
  const calm = useReducedMotion()

  // Before the first paint, or the demo shows at its own size for a frame and then jumps to the tile's.
  useLayoutEffect(() => {
    const el = frame.current
    if (!el) return
    const fit = () => {
      const scale = Math.min(el.clientWidth / width, el.clientHeight / height, LARGEST)
      if (scale <= 0) return
      setBox({ scale, left: (el.clientWidth - width * scale) / 2, height: el.clientHeight / scale })
    }
    fit()
    const resized = new ResizeObserver(fit)
    resized.observe(el)
    return () => resized.disconnect()
  }, [width, height])

  return (
    <div aria-hidden className="mini" inert ref={frame}>
      <div
        // eslint-disable-next-line atom63/no-inline-style -- its size comes from the tile it's in
        style={{
          scale: box.scale,
          insetInlineStart: box.left,
          blockSize: box.height,
          inlineSize: width,
        }}
      >
        <AutoContext value={{ playing: playing && seen && !calm, still: !playing }}>
          <Demo />
        </AutoContext>
      </div>
    </div>
  )
}
