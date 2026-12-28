import { createContext, type ReactNode, type Ref, use, useEffect, useRef, useState } from 'react'
import { motion } from 'motion/react'

/** The room the demo of the open tip needs: its width and height in px. */
export const SizeContext = createContext<readonly [width: number, height: number]>([400, 290])

/** The most a demo grows on an opened tip, so that it still looks like the UI it is. */
const LARGEST = 1.5
/** What stays free around it. */
const MARGIN = 64

/** Draws a demo as large as its stage allows, and never smaller than it is. What it measures stays in its own px. */
export function Fit({ children, ref }: { children: ReactNode; ref?: Ref<HTMLDivElement> }) {
  const [width, height] = use(SizeContext)
  const stage = useRef<HTMLDivElement>(null)
  const [box, setBox] = useState({ scale: 1, width: 0, height: 0 })

  useEffect(() => {
    const el = stage.current
    if (!el) return
    const measure = () => {
      const { clientWidth, clientHeight } = el
      const room = Math.min((clientWidth - MARGIN) / width, (clientHeight - MARGIN) / height)
      const scale = Math.min(Math.max(room, 1), LARGEST)
      setBox({ scale, width: clientWidth / scale, height: clientHeight / scale })
    }
    const resized = new ResizeObserver(measure)
    resized.observe(el)
    return () => resized.disconnect()
  }, [width, height])

  return (
    // eslint-disable-next-line atom63/no-inline-style -- the room the tip says its demo needs
    <div className="stage-room" ref={stage} style={{ minBlockSize: height + 24 }}>
      {/* Motion's, so that what moves inside knows it is scaled. */}
      <motion.div
        className="stage"
        layoutRoot
        ref={ref}
        // eslint-disable-next-line atom63/no-inline-style -- its size comes from the stage it's on
        style={{
          scale: box.scale,
          width: box.width || '100%',
          height: box.height || '100%',
          originX: 0,
          originY: 0,
        }}
      >
        {children}
      </motion.div>
    </div>
  )
}
