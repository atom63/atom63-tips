import { useEffect, useRef, useState } from 'react'
import { Button } from '@atom63/ui-react'
import { AnimatePresence, motion } from 'motion/react'

import { FILM, useAuto, useStill } from '@/lib/auto'
import { LEAVE, MOVE } from '@/lib/moves'
import { Choice, DemoFrame } from '@/components/demo-frame'
import { Pointer } from '@/components/pointer'
import type { TipFile } from '@/content/tips'
import writing from '@/pictures/writing.webp'

export const tip: TipFile = {
  added: '2026-12-28 18:15',
  approved: '2026-12-28',
  field: 'product',
  size: [320, 268],
  film: {
    before: 'A link says there’s a page. It doesn’t say if it’s worth the click.',
    after: ['So I show the page on hover, before you leave.'],
  },
  title: 'Show where a link goes before the click',
  line: 'An underline says there’s a page. It doesn’t say if it’s worth leaving for.',
  why: 'My notes are full of links, and each one asks you to leave. So on hover I show a small card with a picture of the page, its name and one line about it. You decide without losing your place. The picture is a screenshot I save with the site, so it’s there at once and nobody else’s server hears about the hover.',
  prompt: `Give the links in my articles a preview card on hover and on keyboard focus.

- The card shows a screenshot of the top of the page (640 x 400), its name, and one short line I write.
- Take the screenshots with a script at build time and serve them from my own site. No request to the other site on hover.
- Open after 150ms, close 100ms after the pointer leaves both the link and the card. Moving onto the card keeps it open.
- Fade and rise 6px on the way in, a shorter fade on the way out. With reduced motion, only the fade.
- Stay inside the window: flip above or below, and never cover the link itself.
- Escape closes it. On touch there’s no card, and a tap opens the link as always.
- A link without a preview stays a plain link. Don’t show an empty card.`,
}

const VERSIONS = ['Plain link', 'Preview'] as const
const PAGE = 'https://atom63.io/writing/becoming-a-design-engineer-2026'
/** How long the pointer rests before the card opens, in ms. */
const REST = 150
/** How long the card waits once the pointer has left, in ms. */
const LINGER = 100
/** How long the drawn pointer stays on the link, in ms. */
const STAY = 2400

export function Demo() {
  const still = useStill()
  const [version, setVersion] = useState<(typeof VERSIONS)[number]>(
    still ? 'Preview' : 'Plain link'
  )
  /** The reader's pointer or focus is on the link or on its card. */
  const [near, setNear] = useState(false)
  const [drawn, setDrawn] = useState(still)
  const [open, setOpen] = useState(still)
  const link = useRef<HTMLElement>(null)
  const { auto } = useAuto(
    [
      () => setDrawn(true),
      () => setVersion('Preview'),
      // It stays open a second step.
      () => setDrawn(true),
      () => setDrawn(false),
      () => setVersion('Plain link'),
    ],
    [
      [1000, () => setDrawn(true)],
      [3600, () => setDrawn(false)],
      [FILM.turn, () => setVersion('Preview')],
      [FILM.turn + 500, () => setDrawn(true)],
    ]
  )
  const on = near || drawn

  useEffect(() => {
    const timer = setTimeout(() => setOpen(on), on ? REST : LINGER)
    return () => clearTimeout(timer)
  }, [on])

  useEffect(() => {
    if (auto || !drawn) return
    const timer = setTimeout(() => setDrawn(false), STAY)
    return () => clearTimeout(timer)
  }, [auto, drawn])

  const shows = open && version === 'Preview'
  const said =
    version === 'Plain link'
      ? 'Worth leaving for? No idea'
      : shows
        ? 'You know before you click'
        : 'Point at the link'
  const words = 'becoming a design engineer'

  return (
    <DemoFrame
      controls={
        <>
          <Choice label="Version" onChange={setVersion} options={VERSIONS} value={version} />
          <Button disabled={drawn} onClick={() => setDrawn(true)} type="button" variant="outline">
            Point at it
          </Button>
        </>
      }
      readout={said}
      sentence={said}
    >
      <div className="link-place">
        <p>
          Last summer I wrote about{' '}
          {auto ? (
            <span className="link-words" data-on={drawn || undefined} ref={link}>
              {words}
            </span>
          ) : (
            // eslint-disable-next-line atom63/no-raw-control -- a link in a sentence, the plain one the tip starts from
            <a
              className="link-words"
              data-on={drawn || undefined}
              href={PAGE}
              onBlur={() => setNear(false)}
              onFocus={event => setNear(event.currentTarget.matches(':focus-visible'))}
              onKeyDown={event => {
                if (event.key !== 'Escape' || !shows) return
                // Otherwise the tip around it closes too.
                event.preventDefault()
                setNear(false)
                setOpen(false)
              }}
              onPointerEnter={event => setNear(event.pointerType === 'mouse')}
              onPointerLeave={() => setNear(false)}
              ref={el => {
                link.current = el
              }}
              rel="noopener"
              target="_blank"
            >
              {words}
            </a>
          )}
          .
        </p>
        <AnimatePresence>
          {shows ? (
            <motion.div
              animate={{ opacity: 1, y: 0 }}
              className="link-card raised"
              exit={{ opacity: 0, transition: LEAVE }}
              initial={{ opacity: 0, y: 6 }}
              onPointerEnter={() => setNear(true)}
              onPointerLeave={() => setNear(false)}
              transition={MOVE}
            >
              <img alt="" height={400} src={writing} width={640} />
              <b>How to Become a Design Engineer in 2026</b>
              <span className="muted">On my own site, July 2026</span>
            </motion.div>
          ) : null}
        </AnimatePresence>
        <Pointer on={link} shown={drawn} />
      </div>
    </DemoFrame>
  )
}
