import { useEffect, useState } from 'react'
import { LoaderCircle } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'

import { LEAVE } from '@/lib/moves'

const here = new Set<string>()

/** How far a picture is that is drawn as a background. One that fails is over too, so that nothing waits for good. */
export function useArrived(url: string): 'waiting' | 'here' | 'failed' {
  const [last, setLast] = useState<string>()
  useEffect(() => {
    if (here.has(url)) return
    const picture = new Image()
    const done = () => {
      here.add(url)
      setLast(url)
    }
    picture.onload = done
    picture.onerror = () => setLast(url)
    picture.src = url
    return () => {
      picture.onload = null
      picture.onerror = null
    }
  }, [url])
  return here.has(url) ? 'here' : last === url ? 'failed' : 'waiting'
}

/** Over a picture whose film is on its way. One that is here in a moment shows nothing. */
export function Waiting({ on }: { on: boolean }) {
  return (
    <AnimatePresence>
      {on ? (
        <motion.span
          animate={{ opacity: 1, transition: { delay: 0.3, duration: 0.2 } }}
          aria-hidden
          className="on-its-way"
          exit={{ opacity: 0, transition: LEAVE }}
          initial={{ opacity: 0 }}
        >
          <LoaderCircle className="loader" />
        </motion.span>
      ) : null}
    </AnimatePresence>
  )
}
