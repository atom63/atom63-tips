import { useState } from 'react'
import { SlidersHorizontal } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'

import { FILM, useAuto, useFilm } from '@/lib/auto'
import { EASE, SLOW } from '@/lib/moves'
import { Choice, DemoFrame } from '@/components/demo-frame'
import type { TipFile } from '@/content/tips'

export const tip: TipFile = {
  added: '2026-12-28 05:03',
  approved: '2026-12-28',
  field: 'motion',
  group: 'Production motion',
  size: [290, 220],
  film: {
    before: 'The panel just turns up near its button.',
    after: ['Now the button itself grows into the panel.'],
  },
  title: 'Open a panel out of its button',
  line: 'A panel that appears near a button feels separate. One that grows from it doesn’t.',
  why: 'My first version was a button and a popover. It worked, but it looked like something turned up nearby. So I made them one surface that changes size. The content is already at its final width, so no text moves while it opens. Press Display, then try it slowly.',
  prompt: `Turn this button and its panel into one surface that grows.

- One container holds the button and the panel. Animate the container’s width and height from closed to open, about 320ms, ease-out.
- Lock the panel content to its open width from the start and clip it, so no text reflows on the way.
- Fade the content in from 2px of blur, slightly after the container starts.
- Closing uses the same path, faster.
- The trigger stays in the same place, keeps focus and sets aria-expanded. Escape closes it.
- Slow it to 0.25x and check that no line of text wraps differently on the way.`,
}

const VERSIONS = ['Separate', 'One surface'] as const
const SPEEDS = ['Normal', 'Slow'] as const
/** Clips nothing: the shadow of a panel of its own reaches past its box. */
const SHADOW = 'inset(-20% -20% -20% -20%)'
const SETTINGS = [
  ['Theme', 'System'],
  ['Text size', 'Medium'],
  ['Motion', 'Full'],
]

export function Demo() {
  const film = useFilm()
  const [version, setVersion] = useState<(typeof VERSIONS)[number]>('Separate')
  const [speed, setSpeed] = useState<(typeof SPEEDS)[number]>(film ? 'Slow' : 'Normal')
  const [open, setOpen] = useState(!film)
  useAuto(
    [() => setVersion('One surface'), () => setOpen(false), () => setOpen(true)],
    [
      [900, () => setOpen(true)],
      [3000, () => setOpen(false)],
      [FILM.turn, () => setVersion('One surface')],
      [FILM.turn + 500, () => setOpen(true)],
    ]
  )

  const one = version === 'One surface'
  const slower = speed === 'Slow' ? SLOW : 1
  const time = (open ? 0.32 : 0.22) * slower

  return (
    <DemoFrame
      controls={
        <>
          <Choice label="Version" onChange={setVersion} options={VERSIONS} value={version} />
          <Choice label="Speed" onChange={setSpeed} options={SPEEDS} value={speed} />
        </>
      }
    >
      <div className="surface-place">
        <motion.div
          animate={{ width: one && open ? 264 : 148, height: one && open ? 178 : 44 }}
          className="surface raised"
          initial={false}
          transition={{ duration: time, ease: EASE }}
        >
          {/* eslint-disable-next-line atom63/no-raw-control -- it takes the surface it stands on, and has none of its own */}
          <button
            aria-expanded={open}
            className="surface-button"
            onClick={() => setOpen(!open)}
            onKeyDown={event => {
              if (event.key !== 'Escape' || !open) return
              // Otherwise the tip around it closes too.
              event.preventDefault()
              setOpen(false)
            }}
            type="button"
          >
            <SlidersHorizontal aria-hidden size={16} />
            <span>Display</span>
          </button>
        </motion.div>
        <AnimatePresence initial={false}>
          {open ? (
            <motion.dl
              animate={{
                opacity: 1,
                filter: 'blur(0px)',
                clipPath: one ? 'inset(0% 0% 0% 0%)' : SHADOW,
              }}
              className={one ? 'surface-body' : 'surface-body raised'}
              data-one={one}
              exit={{ opacity: 0, transition: { duration: 0.11 * slower } }}
              initial={
                one
                  ? { opacity: 0, filter: 'blur(2px)', clipPath: 'inset(0% 44% 80% 0%)' }
                  : { opacity: 0, filter: 'blur(0px)', clipPath: SHADOW }
              }
              key={version}
              transition={{ duration: one ? time : 0.16 * slower, ease: EASE }}
            >
              {SETTINGS.map(([name, value]) => (
                <div key={name}>
                  <dt>{name}</dt>
                  <dd className="muted">{value}</dd>
                </div>
              ))}
            </motion.dl>
          ) : null}
        </AnimatePresence>
      </div>
    </DemoFrame>
  )
}
