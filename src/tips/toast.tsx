import { useEffect, useRef, useState } from 'react'
import { Link as LinkIcon } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'

import { useAuto } from '@/lib/auto'
import { MOVE } from '@/lib/moves'
import { Choice, DemoFrame, Measured } from '@/components/demo-frame'
import type { TipFile } from '@/content/tips'

export const tip: TipFile = {
  added: '2026-12-28 05:09',
  approved: '2026-12-28',
  field: 'product',
  size: [370, 130],
  film: {
    before: 'The text sits 2px higher than its button.',
    after: ['Line up their middles, and it stops looking off.'],
    size: [240, 100],
  },
  title: 'Centre a toast’s text on its button, not on the box',
  line: 'My toast text sat 2px above its button. Long actions also squeezed the title.',
  why: 'The text line is 20px tall and the button is 24px. Both start at the top, so their middles are 2px apart. It’s small, but every toast with an action has it. I push the text down by half the difference, and let a long action wrap onto its own line.',
  prompt: `Fix the alignment of toasts that have an action button.

- Centre the first line of text on the button: margin-top: calc((button height - 1lh) / 2). Keep align-items: start, so a two-line title still starts level with the button.
- Let the row wrap. Give the text flex-basis: 60%, so an action that needs more than 40% of the row drops below, at the end edge.
- Test four cases: short and long title, short and long action.
- Measure the middle of the first text line and the middle of the button in the browser. Report the difference in px for each case. It should be 0 when they share a row.`,
}

const VERSIONS = ['Before', 'After'] as const
const ACTIONS = ['Short', 'Long'] as const
const WORDS = {
  Short: { title: 'Link copied', action: 'Undo' },
  Long: {
    title: 'A new version is available with the latest fixes',
    action: 'Reload to update now',
  },
}
const LINE = 20
const BUTTON = 24

export function Demo() {
  const [version, setVersion] = useState<(typeof VERSIONS)[number]>('Before')
  const [action, setAction] = useState<(typeof ACTIONS)[number]>('Short')
  const [middles, setMiddles] = useState({ text: 0, button: 0, lines: 1 })
  const toast = useRef<HTMLDivElement>(null)
  const { auto } = useAuto([
    () => setVersion('After'),
    () => setAction('Long'),
    () => setVersion('Before'),
    () => setAction('Short'),
  ])

  useEffect(() => {
    // Where the parts land. `offsetTop` doesn't see the move that is still running.
    const measure = () => {
      const text = toast.current?.querySelector<HTMLElement>('.toast-text')
      const button = toast.current?.querySelector<HTMLElement>('.toast-action')
      if (!text || !button) return
      setMiddles({
        text: text.offsetTop + LINE / 2,
        button: button.offsetTop + BUTTON / 2,
        lines: Math.round(text.offsetHeight / LINE),
      })
    }
    const frame = requestAnimationFrame(measure)
    const resized = new ResizeObserver(measure)
    if (toast.current) resized.observe(toast.current)
    return () => {
      cancelAnimationFrame(frame)
      resized.disconnect()
    }
  }, [version, action])

  const good = version === 'After'
  const apart = Math.round(Math.abs(middles.text - middles.button))
  const { title, action: label } = WORDS[action]

  return (
    <DemoFrame
      controls={
        <>
          <Choice label="Version" onChange={setVersion} options={VERSIONS} value={version} />
          <Choice label="Action" onChange={setAction} options={ACTIONS} value={action} />
        </>
      }
      readout={
        action === 'Short' ? (
          <>
            Text and button are <Measured good={good}>{apart}px</Measured> apart
          </>
        ) : (
          <>
            The title takes{' '}
            <Measured good={good}>
              {middles.lines} {middles.lines === 1 ? 'line' : 'lines'}
            </Measured>
          </>
        )
      }
      sentence={action}
    >
      <div className="toast-place">
        <AnimatePresence initial={false}>
          <motion.div
            animate={{ opacity: 1 }}
            className="toast-demo raised"
            data-version={version}
            exit={{ opacity: 0 }}
            initial={{ opacity: 0 }}
            key={action}
            // The toast that leaves unmounts after the next one arrives, so it must not empty the ref.
            ref={(el: HTMLDivElement | null) => {
              if (el) toast.current = el
            }}
            transition={MOVE}
          >
            <motion.span className="toast-icon" layout={auto ? false : 'position'}>
              <LinkIcon aria-hidden size={16} />
            </motion.span>
            <motion.span
              className="toast-text"
              layout={auto ? false : 'position'}
              transition={MOVE}
            >
              {title}
            </motion.span>
            <motion.span
              className="toast-action"
              layout={auto ? false : 'position'}
              transition={MOVE}
            >
              {label}
            </motion.span>
            {action === 'Short' ? (
              <>
                {/* eslint-disable-next-line atom63/no-inline-style -- where the text and button are measured */}
                <i className="guide" style={{ top: middles.text }} />
                {/* eslint-disable-next-line atom63/no-inline-style -- where the text and button are measured */}
                <i className="guide" data-good style={{ top: middles.button }} />
              </>
            ) : null}
          </motion.div>
        </AnimatePresence>
      </div>
    </DemoFrame>
  )
}
