import { type ReactNode, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'

import { useAuto } from '@/lib/auto'
import { LEAVE, MOVE } from '@/lib/moves'
import { Choice, DemoFrame, Measured } from '@/components/demo-frame'
import type { TipFile } from '@/content/tips'
import crayon from '@/pictures/flower.webp'

export const tip: TipFile = {
  added: '2026-12-28 18:17',
  approved: '2026-12-28',
  kind: 'Vibecoding',
  size: [340, 250],
  film: {
    before: 'The agent guessed what I didn’t like. Three rounds, all wrong.',
    after: [
      'So I asked for six looks, each with a number.',
      'My whole reply was “5”. That was the style.',
    ],
  },
  title: 'Can’t say what’s wrong? Ask for a numbered board',
  line: 'I knew it was wrong. I didn’t know the word for it.',
  why: 'I was looking for a drawing style, and every round came back wrong. The agent guessed why, changed that, and missed again. Then I got a board: a row of looks that had nothing in common, each with a number. I answered with one number, and that was the style. Now I ask for the board first.',
  prompt: `I don’t like this and I can’t say why. Don’t guess at the reason, and don’t send me another small change.

- Make a board of 6 references for the same subject that differ as much as possible: medium, line, colour, amount of detail, mood. Two that look alike count as one.
- Number them. Under each, 2 or 3 words for what makes it different.
- Show all 6 in one picture that I can read on a phone.
- I’ll reply with a number, or with two, like “2, with the colour of 5”.
- Then tell me in one sentence what my pick says about what I want, and make ours in that direction. Take the feeling, don’t copy the reference.
- If I say none, make 6 new ones that are further away. Don’t mix the old ones.`,
}

const WAYS = ['Guess why', 'Show a board'] as const
const GUESSES = [
  ['Too detailed?', 'Not it'],
  ['Warmer colours?', 'No'],
  ['Rounder petals?', 'Still no'],
]
const PETALS = [0, 72, 144, 216, 288]
const PIXELS = [
  '.xx.xx.',
  'xxxxxxx',
  'xxoooxx',
  '.xooox.',
  'xxoooxx',
  '.xx.xx.',
  '...s...',
  '...s...',
]

const LOOKS: Array<{ name: string; art: ReactNode }> = [
  {
    name: 'Thin line',
    art: (
      <g className="art-line">
        {PETALS.map(turn => (
          <ellipse cx="40" cy="20" key={turn} rx="8" ry="13" transform={`rotate(${turn} 40 34)`} />
        ))}
        <circle cx="40" cy="34" r="5" />
        <path d="M40 54V76M40 68q9-1 11-9" />
      </g>
    ),
  },
  {
    name: 'Pixels',
    art: PIXELS.flatMap((row, y) =>
      [...row].map((dot, x) =>
        dot === '.' ? null : (
          <rect
            className={`art-pixel-${dot}`}
            height="8"
            key={`${x} ${y}`}
            width="8"
            x={12 + x * 8}
            y={8 + y * 8}
          />
        )
      )
    ),
  },
  {
    name: 'Cut shapes',
    art: (
      <g className="art-cut">
        <rect height="34" width="6" x="37" y="42" />
        <path d="M43 70h16a16 16 0 0 0-16-14z" />
        <circle cx="27" cy="27" r="13" />
        <circle cx="53" cy="27" r="13" />
        <circle cx="27" cy="47" r="13" />
        <circle cx="53" cy="47" r="13" />
        <rect height="16" width="16" x="32" y="29" />
      </g>
    ),
  },
  {
    name: 'Soft light',
    art: (
      <g className="art-soft">
        <circle cx="32" cy="30" r="17" />
        <circle cx="50" cy="34" r="16" />
        <circle cx="40" cy="48" r="15" />
        <circle cx="40" cy="37" r="7" />
      </g>
    ),
  },
  { name: 'Crayon', art: <image height="68" href={crayon} width="55" x="12" y="6" /> },
  {
    name: 'Halftone',
    art: Array.from({ length: 169 }, (_, at) => {
      const x = 4 + (at % 13) * 6
      const y = 4 + Math.floor(at / 13) * 6
      const [dx, dy] = [x - 40, y - 40]
      const reach = 29 + 9 * Math.cos(5 * Math.atan2(dx, -dy))
      const size = 4.4 * (1.12 - Math.hypot(dx, dy) / reach)
      return size > 0.6 ? (
        <circle className="art-dot" cx={x} cy={y} key={at} r={Math.min(size, 3.6)} />
      ) : null
    }),
  },
]
const CRAYON = 5

export function Demo() {
  const [way, setWay] = useState<(typeof WAYS)[number]>('Guess why')
  const [pick, setPick] = useState<number>()
  const change = (next: (typeof WAYS)[number]) => {
    setWay(next)
    setPick(undefined)
  }
  useAuto([
    () => change('Show a board'),
    () => setPick(CRAYON),
    () => setPick(CRAYON),
    () => change('Guess why'),
  ])

  const board = way === 'Show a board'
  const sentence = !board ? 'guess' : pick ? 'picked' : 'pick'

  return (
    <DemoFrame
      controls={<Choice label="Way" onChange={change} options={WAYS} value={way} />}
      readout={
        !board ? (
          <>
            <Measured good={false}>{GUESSES.length}</Measured> rounds, nothing yet
          </>
        ) : pick ? (
          <>
            My whole reply: <Measured good>{pick}</Measured>
          </>
        ) : (
          'Press the one you like'
        )
      }
      sentence={sentence}
    >
      <div className="board-place">
        <AnimatePresence initial={false}>
          <motion.div
            animate={{ opacity: 1, y: 0 }}
            className={board ? 'board' : 'guesses'}
            exit={{ opacity: 0, transition: LEAVE }}
            initial={{ opacity: 0, y: 8 }}
            key={way}
            transition={MOVE}
          >
            {board
              ? LOOKS.map(({ name, art }, at) => (
                  // eslint-disable-next-line atom63/no-raw-control -- a picture to press, not a Button
                  <button
                    aria-label={`${at + 1}, ${name}`}
                    aria-pressed={pick === at + 1}
                    className="board-look"
                    data-dim={(pick !== undefined && pick !== at + 1) || undefined}
                    key={name}
                    onClick={() => setPick(pick === at + 1 ? undefined : at + 1)}
                    type="button"
                  >
                    <svg aria-hidden viewBox="0 0 80 80">
                      {art}
                    </svg>
                    <b>{at + 1}</b>
                  </button>
                ))
              : GUESSES.map(([guess, reply]) => (
                  <div key={guess}>
                    <span>{guess}</span>
                    <b>{reply}</b>
                  </div>
                ))}
          </motion.div>
        </AnimatePresence>
      </div>
    </DemoFrame>
  )
}
