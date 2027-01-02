import { useEffect, useState, useRef } from 'react'
import { Check, Copy } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'

import { FILM, useAuto, useFilm } from '@/lib/auto'
import { LEAVE, MOVE } from '@/lib/moves'
import { Choice, DemoFrame } from '@/components/demo-frame'
import { Pointer } from '@/components/pointer'
import type { TipFile } from '@/content/tips'

export const tip: TipFile = {
  added: '2026-12-28 18:12',
  approved: '2026-12-28',
  field: 'product',
  size: [320, 170],
  film: {
    before: 'I pressed copy. Did it work?',
    after: ['Now the icon turns into a check, and a toast says what was copied.'],
  },
  title: 'Let a copy answer twice',
  line: 'A copy changes nothing you can see, so the button has to say it worked.',
  why: 'When a copy is silent, the only way to check it is to paste. So I ask for every copy to answer in two places. The icon turns into a check, right where I’m looking, and a toast says what was copied. It’s the same answer for everything that copies.',
  prompt: `Give every action that copies something the same answer.

- On success, change the copy icon into a check in the same spot, with a short scale and fade. Change it back after about 1.6 seconds.
- Show a toast that names what was copied: “Link copied”, “Prompt copied”. Not just “Copied”.
- Keep the button’s width the same in both states, so nothing beside it moves.
- Wait for the clipboard promise. If it fails, don’t show the check. Say that it failed and leave the text selectable.
- Put all of it in one hook or component, use it for every copy action, and list the places you replaced.`,
}

const VERSIONS = ['Silent', 'Answered'] as const
const ADDRESS = 'tips.atom63.io'
/** How long the answer stays, in ms. */
const STAY = 1600

export function Demo() {
  const [version, setVersion] = useState<(typeof VERSIONS)[number]>('Silent')
  const [copies, setCopies] = useState(0)
  const [fresh, setFresh] = useState(false)
  const [failed, setFailed] = useState(false)
  const film = useFilm()
  const button = useRef<HTMLButtonElement>(null)
  const { auto } = useAuto(
    [() => press(), () => setVersion('Answered'), () => press(), () => setVersion('Silent')],
    [
      [1000, () => press()],
      [2600, () => press()],
      [
        FILM.turn,
        () => {
          setVersion('Answered')
          setFresh(false)
        },
      ],
      [FILM.turn + 800, () => press()],
    ]
  )

  const press = () => {
    setCopies(before => before + 1)
    setFresh(true)
  }
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(`https://${ADDRESS}`)
      setFailed(false)
      press()
    } catch {
      setFailed(true)
    }
  }

  useEffect(() => {
    if (!fresh || film) return
    const timer = setTimeout(() => setFresh(false), STAY)
    return () => clearTimeout(timer)
  }, [film, fresh, copies])

  const answers = version === 'Answered'
  const said = failed
    ? 'Your browser didn’t allow the copy'
    : copies === 0
      ? 'Press the copy button'
      : answers
        ? 'You know it worked'
        : 'It copied. Could you tell?'

  return (
    <DemoFrame
      controls={<Choice label="Version" onChange={setVersion} options={VERSIONS} value={version} />}
      readout={said}
      sentence={said}
    >
      <div className="copy-place">
        <div className="copy-field raised">
          <span>{ADDRESS}</span>
          {/* eslint-disable-next-line atom63/no-raw-control -- CopyButton always answers, and one version of this doesn't */}
          <button
            aria-label="Copy the link"
            className="copy-button"
            ref={button}
            onClick={() => void copy()}
            type="button"
          >
            {auto && copies ? <i className="tap" data-good key={copies} /> : null}
            <AnimatePresence initial={false}>
              <motion.span
                animate={{ opacity: 1, scale: 1 }}
                className="copy-icon"
                exit={{ opacity: 0, scale: 0.5, transition: LEAVE }}
                initial={{ opacity: 0, scale: 0.5 }}
                key={fresh && answers ? 'check' : 'copy'}
                transition={MOVE}
              >
                {fresh && answers ? (
                  <Check aria-hidden size={16} />
                ) : (
                  <Copy aria-hidden size={16} />
                )}
              </motion.span>
            </AnimatePresence>
          </button>
          {film ? <Pointer on={button} shown /> : null}
        </div>
        <AnimatePresence>
          {fresh && answers ? (
            <motion.div
              animate={{ opacity: 1, y: 0 }}
              className="copy-toast raised"
              exit={{ opacity: 0, y: 8, transition: LEAVE }}
              initial={{ opacity: 0, y: 16 }}
              transition={MOVE}
            >
              <Check aria-hidden size={16} />
              Link copied
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>
    </DemoFrame>
  )
}
