import { useEffect, useEffectEvent, useRef } from 'react'
import { Button, ScrollArea } from '@atom63/ui-react'
import { X } from 'lucide-react'
import { motion } from 'motion/react'

import { isExplore, type Piece } from '@/content/pieces'
import { LEAVE, MOVE } from '@/lib/moves'
import { Back, Front, Take } from './card'
import { Work } from './work'

/** One piece, grown out of its tile. The wall behind it is inert, so the keyboard stays in here. */
export function Opened({ piece, onClose }: { piece: Piece; onClose: () => void }) {
  const panel = useRef<HTMLDivElement>(null)
  const close = useEffectEvent(onClose)

  useEffect(() => {
    panel.current?.focus({ preventScroll: true })
    // A demo that uses Escape itself prevents the default.
    const pressed = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !event.defaultPrevented) close()
    }
    addEventListener('keydown', pressed)
    return () => removeEventListener('keydown', pressed)
  }, [])

  return (
    <>
      <motion.div
        animate={{ opacity: 1 }}
        className="veil"
        exit={{ opacity: 0, transition: { duration: 0.2 } }}
        initial={{ opacity: 0 }}
        onClick={onClose}
      />
      <div className="opened-place">
        <motion.div
          aria-labelledby="tip-title"
          aria-modal
          className="opened"
          data-ground={isExplore(piece) ? undefined : piece.hue}
          data-kind={piece.kind}
          layoutId={piece.id}
          ref={panel}
          role="dialog"
          // eslint-disable-next-line atom63/no-inline-style -- Motion keeps a radius round while it scales only from here
          style={{ borderRadius: 28 }}
          tabIndex={-1}
          transition={MOVE}
        >
          <ScrollArea orientation="vertical" showScrollbarOnHover viewportClassName="opened-view">
            <motion.div
              animate={{ opacity: 1, transition: { delay: 0.1, duration: 0.25 } }}
              className="opened-in"
              exit={{ opacity: 0, transition: LEAVE }}
              initial={{ opacity: 0 }}
              layout="position"
            >
              <div className="opened-close">
                <Button aria-label="Close" onClick={onClose} size="icon" variant="outline">
                  <X aria-hidden />
                </Button>
              </div>
              {isExplore(piece) ? (
                <Work explore={piece} />
              ) : (
                <>
                  <Front tip={piece} />
                  <Back actions={<Take id={piece.id} prompt={piece.prompt} />} tip={piece} />
                </>
              )}
            </motion.div>
          </ScrollArea>
        </motion.div>
      </div>
    </>
  )
}
