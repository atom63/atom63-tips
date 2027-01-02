import { useEffect, useRef, useState } from 'react'
import { Download, Pencil, Plus, Trash2 } from 'lucide-react'

import { FILM, useAuto } from '@/lib/auto'
import { Choice, DemoFrame, Measured } from '@/components/demo-frame'
import type { TipFile } from '@/content/tips'

export const tip: TipFile = {
  added: '2026-12-28 05:06',
  approved: '2026-12-28',
  field: 'product',
  size: [230, 100],
  film: {
    before: 'My thumb lands just outside the icon. Nothing happens.',
    after: ['An invisible 44px area takes the tap. The icon stays the same size.'],
  },
  title: 'Give touch a bigger target, not a bigger button',
  line: '32px buttons look right in a toolbar. A thumb needs 44px.',
  why: 'I used to grow the controls on a touch screen, and the whole layout changed with them. Now the button stays 32px and an invisible area around it takes the tap. Turn it on and tap just outside an icon.',
  prompt: `Make every small control in this UI easy to tap without changing how it looks.

- Find controls under 44x44px on touch screens.
- Keep their visual size. Add the missing area with an ::after that has a negative inset, for example inset: -6px on a 32px button.
- Neighbouring areas must not overlap. If they would, increase the gap instead.
- Then test it: for each control, tap 5px outside each visible edge in the browser and tell me which control answered.`,
}

const TARGETS = ['32px', '44px'] as const
const TOOLS = [
  { label: 'Add', Icon: Plus },
  { label: 'Edit', Icon: Pencil },
  { label: 'Download', Icon: Download },
  { label: 'Delete', Icon: Trash2 },
]

interface Tap {
  id: number
  x: number
  y: number
  hit: boolean
}

export function Demo() {
  const [target, setTarget] = useState<(typeof TARGETS)[number]>('32px')
  const [taps, setTaps] = useState<Tap[]>([])
  const stage = useRef<HTMLDivElement>(null)
  const tap = (name: string, hit: boolean) => {
    const el = stage.current
    const tool = el?.querySelector<HTMLElement>(`[aria-label="${name}"]`)
    if (!el || !tool) return
    const box = el.getBoundingClientRect()
    const at = tool.getBoundingClientRect()
    const scale = box.width / el.offsetWidth
    const x = (at.left + at.width / 2 - box.left) / scale
    const y = (at.bottom - box.top) / scale + 3
    setTaps(all => [...all, { id: all.length, x, y, hit }])
  }
  useAuto(
    [() => setTarget('44px'), () => setTarget('32px')],
    [
      [1100, () => tap('Edit', false)],
      [2700, () => tap('Download', false)],
      [FILM.turn, () => setTarget('44px')],
      [FILM.turn + 700, () => tap('Edit', true)],
      [FILM.turn + 2100, () => tap('Download', true)],
    ]
  )

  // On the stage itself, so a tap that misses counts too.
  useEffect(() => {
    const el = stage.current
    if (!el) return
    const tapped = (event: PointerEvent) => {
      const box = el.getBoundingClientRect()
      // The stage may be drawn larger than it is.
      const scale = box.width / el.offsetWidth
      const hit = event.target instanceof Element && event.target.closest('.tool') !== null
      setTaps(all => [
        ...all,
        {
          id: all.length,
          x: (event.clientX - box.left) / scale,
          y: (event.clientY - box.top) / scale,
          hit,
        },
      ])
    }
    el.addEventListener('pointerdown', tapped)
    return () => el.removeEventListener('pointerdown', tapped)
  }, [])

  const hits = taps.filter(tap => tap.hit).length
  const last = taps.at(-1)

  return (
    <DemoFrame
      controls={
        <Choice
          label="Target"
          onChange={next => {
            setTarget(next)
            setTaps([])
          }}
          options={TARGETS}
          value={target}
        />
      }
      readout={
        last ? (
          <>
            <Measured good>{hits} hit</Measured>,{' '}
            <Measured good={false}>{taps.length - hits} missed</Measured>
          </>
        ) : (
          'Tap near the icons'
        )
      }
      sentence={last ? 'taps' : 'hint'}
      stageRef={stage}
    >
      <div className="tools raised" data-target={target}>
        {TOOLS.map(({ label, Icon }) => (
          // eslint-disable-next-line atom63/no-raw-control -- the tip is about the target of a bare button
          <button aria-label={label} className="tool" key={label} type="button">
            <Icon aria-hidden size={17} />
          </button>
        ))}
      </div>
      {last ? (
        <i
          className="tap"
          data-good={last.hit}
          key={last.id}
          // eslint-disable-next-line atom63/no-inline-style -- where the reader tapped
          style={{ left: last.x, top: last.y }}
        />
      ) : null}
    </DemoFrame>
  )
}
