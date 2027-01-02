import { useEffect, useRef, useState } from 'react'
import { Button } from '@atom63/ui-react'
import { AnimatePresence, motion } from 'motion/react'

import { FILM, useAuto, useFilm } from '@/lib/auto'
import { EASE, LEAVE, SLOW } from '@/lib/moves'
import { Choice, DemoFrame } from '@/components/demo-frame'
import type { TipFile } from '@/content/tips'

export const tip: TipFile = {
  added: '2026-12-28 05:08',
  approved: '2026-12-28',
  field: 'motion',
  group: 'Production motion',
  size: [300, 236],
  film: {
    before: 'Slowed down: going in is smooth, going back just cuts.',
    after: ['I ask for both directions. Now the list comes back the way it left.'],
  },
  title: 'Ask for the way back, not only the way in',
  line: 'Agents animate the screen that arrives. The one that leaves just disappears.',
  why: '“Add a transition” usually gets you half of one. Open a message and it looks fine. Press Back and it cuts. So I name both screens and both directions, and I ask for the exit to be shorter than the entry.',
  prompt: `Check every place in this app where one view replaces another: list and detail, tabs, search and results, dialogs.

For each one, list four things: what leaves going forward, what arrives going forward, what leaves going back, what arrives going back. Mark the ones that cut.

Then fix the cuts:
- What leaves fades out in about 120ms. What arrives moves 12px and fades in, in about 240ms. They overlap, so the container is never empty.
- Going back moves the other way.
- With reduced motion, only a short fade.

Show me the list before and after.`,
}

const VERSIONS = ['One way', 'Both ways'] as const
const SPEEDS = ['Normal', 'Slow'] as const
const MESSAGES = [
  {
    name: 'Mina',
    hue: 'orange',
    line: 'Can you look at the toast?',
    text: 'Can you look at the toast? The text looks a little high next to Undo.',
  },
  { name: 'Theo', hue: 'blue', line: 'The new icons are in', text: 'The new icons are in.' },
  { name: 'Ana', hue: 'green', line: 'Lunch on Friday?', text: 'Lunch on Friday?' },
]

interface Trip {
  /** 1 into a message, -1 back to the list. */
  way: 1 | -1
  slower: number
  cut: boolean
}

const views = {
  enter: ({ way }: Trip) => ({ opacity: 0, x: 12 * way }),
  here: ({ slower, cut }: Trip) => ({
    opacity: 1,
    x: 0,
    transition: cut
      ? { duration: 0 }
      : { duration: 0.24 * slower, delay: 0.06 * slower, ease: EASE },
  }),
  gone: ({ way, slower, cut }: Trip) => ({
    opacity: 0,
    x: -12 * way,
    transition: cut ? { duration: 0 } : { ...LEAVE, duration: LEAVE.duration * slower },
  }),
}

export function Demo() {
  const film = useFilm()
  const [version, setVersion] = useState<(typeof VERSIONS)[number]>('One way')
  const [speed, setSpeed] = useState<(typeof SPEEDS)[number]>(film ? 'Slow' : 'Normal')
  const [open, setOpen] = useState<number | null>(null)
  const pane = useRef<HTMLDivElement>(null)
  const from = useRef<number | null>(null)
  useAuto(
    [
      () => {
        setVersion('Both ways')
        setOpen(0)
      },
      () => setOpen(null),
    ],
    [
      [800, () => setOpen(0)],
      [3000, () => setOpen(null)],
      [
        FILM.turn,
        () => {
          setVersion('Both ways')
          setOpen(0)
        },
      ],
      [FILM.turn + 1900, () => setOpen(null)],
    ]
  )

  // The button that was pressed leaves with its view, so the focus goes to the one that takes its place.
  useEffect(() => {
    const before = from.current
    from.current = open
    if (film || before === open || pane.current?.closest('[inert]')) return
    const next = open === null ? `[data-row="${before}"]` : '[data-back]'
    pane.current?.querySelector<HTMLElement>(next)?.focus({ preventScroll: true })
  }, [film, open])

  const message = open === null ? null : MESSAGES[open]
  const trip: Trip = {
    way: message ? 1 : -1,
    slower: speed === 'Slow' ? SLOW : 1,
    cut: version === 'One way' && !message,
  }

  return (
    <DemoFrame
      controls={
        <>
          <Choice label="Version" onChange={setVersion} options={VERSIONS} value={version} />
          <Choice label="Speed" onChange={setSpeed} options={SPEEDS} value={speed} />
        </>
      }
    >
      <div className="pane raised" ref={pane}>
        <AnimatePresence custom={trip} initial={false}>
          <motion.div
            animate="here"
            className="pane-view"
            custom={trip}
            exit="gone"
            initial="enter"
            key={message ? message.name : 'list'}
            variants={views}
          >
            {message ? (
              <>
                <Button
                  className="self-start"
                  data-back
                  onClick={() => setOpen(null)}
                  size="sm"
                  type="button"
                  variant="outline"
                >
                  Back
                </Button>
                <b>{message.name}</b>
                <p className="muted">{message.text}</p>
              </>
            ) : (
              MESSAGES.map(({ name, line, hue }, at) => (
                // eslint-disable-next-line atom63/no-raw-control -- a row of a list, not a button
                <button
                  className="pane-row"
                  data-row={at}
                  key={name}
                  onClick={() => setOpen(at)}
                  type="button"
                >
                  <i data-hue={hue} />
                  <span>
                    <b>{name}</b>
                    <span className="muted">{line}</span>
                  </span>
                </button>
              ))
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </DemoFrame>
  )
}
