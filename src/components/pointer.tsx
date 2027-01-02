import { type RefObject, useEffect, useState } from 'react'
import { MousePointer2 } from 'lucide-react'
import { motion } from 'motion/react'

import { MOVE } from '@/lib/moves'

/** A drawn pointer that goes to an element of the demo, for a door where it plays by itself and for a phone, which has none. */
export function Pointer({ on, shown }: { on: RefObject<HTMLElement | null>; shown: boolean }) {
  const [at, setAt] = useState<{ x: number; y: number }>()

  useEffect(() => {
    // Offsets, because the demo may be drawn at another scale.
    const frame = requestAnimationFrame(() => {
      const el = on.current
      if (shown && el) {
        setAt({
          x: el.offsetLeft + Math.min(el.offsetWidth * 0.6, el.offsetWidth - 12),
          y: el.offsetTop + el.offsetHeight * 0.55,
        })
      }
    })
    return () => cancelAnimationFrame(frame)
  })

  return at ? (
    <motion.span
      animate={{ ...at, opacity: shown ? 1 : 0 }}
      aria-hidden
      className="pointer"
      initial={{ ...at, opacity: 0 }}
      transition={MOVE}
    >
      <MousePointer2 size={20} strokeWidth={1.5} />
    </motion.span>
  ) : null
}
