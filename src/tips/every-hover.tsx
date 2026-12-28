import { useEffect, useRef, useState } from 'react'
import { Button } from '@atom63/ui-react'
import { ChevronRight, Ellipsis } from 'lucide-react'

import { FILM, useAuto, useFilm } from '@/lib/auto'
import { Choice, DemoFrame, Measured } from '@/components/demo-frame'
import { Pointer } from '@/components/pointer'
import type { TipFile } from '@/content/tips'

export const tip: TipFile = {
  added: '2026-12-28 18:11',
  approved: '2026-12-28',
  kind: 'Vibecoding',
  size: [310, 200],
  film: {
    before: 'Five things you can press. Only Invite answers the pointer.',
    after: ['I ask for a hover on every control. Now all five answer.'],
  },
  title: 'Ask for a hover on everything you can press',
  line: 'Agents give the main button a hover and leave the rest dead.',
  why: 'I kept finding rows, icons and links that did nothing under the pointer, so I couldn’t tell what was a control. Now I ask for it on every control at once, and a script points at each one and fails if nothing changes. Hover only goes on devices that have one, or a tap on a phone leaves it stuck.',
  prompt: `Everything that can be pressed must answer the pointer: buttons, rows, links, icons, chips, tabs, cards.

- Use one hover fill and one stronger pressed fill for all of them, mixed from the text colour, so they look related.
- A control with its own fill mixes the same two into it.
- Put hover styles inside @media (hover: hover), so a tap on a phone leaves nothing behind. Pressed works everywhere.
- Keep a visible :focus-visible outline as well. Hover doesn’t replace it.
- Then write a check that opens each page, points at every control and compares its computed styles before and after. List the ones that don’t change.`,
}

const VERSIONS = ['Left alone', 'Asked for'] as const
const PARTS = ['more', 'row', 'chip', 'link', 'main'] as const
type Part = (typeof PARTS)[number]
/** What gets a hover when nobody asks. */
const GIVEN: Part = 'main'
/** How long the drawn pointer stays on each part, in ms. */
const STAY = 850

export function Demo() {
  const [version, setVersion] = useState<(typeof VERSIONS)[number]>('Left alone')
  /** Where the drawn pointer is on its way through the parts. */
  const [stop, setStop] = useState<number>()
  /** The part under the reader's own pointer. */
  const [own, setOwn] = useState<Part>()
  const [run, setRun] = useState(false)
  const { playing } = useAuto()
  const film = useFilm()
  const target = useRef<HTMLElement>(null)
  const parts = useRef<Partial<Record<Part, HTMLElement | null>>>({})
  const going = playing || run

  useEffect(() => {
    if (!going) return
    const timer = setTimeout(
      () => {
        const next = stop === undefined ? 0 : stop + 1
        if (next < PARTS.length) return setStop(next)
        setStop(undefined)
        setRun(false)
        if (film) setVersion('Asked for')
        else if (playing) setVersion(version === 'Asked for' ? 'Left alone' : 'Asked for')
      },
      stop === undefined ? 0 : film ? FILM.turn / PARTS.length : STAY
    )
    return () => clearTimeout(timer)
  }, [film, going, playing, stop, version])

  const drawn = stop === undefined ? undefined : PARTS[stop]
  useEffect(() => {
    target.current = drawn ? (parts.current[drawn] ?? null) : null
  }, [drawn])

  const every = version === 'Asked for'
  const part = (name: Part) => ({
    'data-lit': ((drawn ?? own) === name && (every || name === GIVEN)) || undefined,
    onPointerEnter: () => setOwn(name),
    onPointerLeave: () => setOwn(undefined),
    ref: (el: HTMLElement | null) => {
      parts.current[name] = el
    },
  })

  return (
    <DemoFrame
      controls={
        <>
          <Choice label="Version" onChange={setVersion} options={VERSIONS} value={version} />
          <Button disabled={run} onClick={() => setRun(true)} type="button" variant="outline">
            Point at each
          </Button>
        </>
      }
      readout={
        <>
          <Measured good={every}>{every ? PARTS.length : 1}</Measured> of {PARTS.length} answer
        </>
      }
    >
      {/* Drawn, not real: the point of one version is that they don't answer. */}
      <div className="press raised">
        <b>Shared with</b>
        <span className="press-more" {...part('more')}>
          <Ellipsis aria-hidden size={18} />
        </span>
        <span className="press-row" {...part('row')}>
          <i />
          Mina Park
          <ChevronRight aria-hidden size={16} />
        </span>
        <span className="press-chip" {...part('chip')}>
          Can edit
        </span>
        <span className="press-link" {...part('link')}>
          Copy link
        </span>
        <span className="press-main" {...part('main')}>
          Invite
        </span>
        <Pointer on={target} shown={drawn !== undefined} />
      </div>
    </DemoFrame>
  )
}
