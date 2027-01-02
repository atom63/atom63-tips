import { useCallback, useEffect, useRef, useState } from 'react'

import { FILM, glide, useAuto } from '@/lib/auto'
import { Choice, DemoFrame, Measured } from '@/components/demo-frame'
import type { TipFile } from '@/content/tips'

export const tip: TipFile = {
  added: '2026-12-28 18:16',
  approved: '2026-12-28',
  field: 'product',
  size: [320, 236],
  film: {
    before: 'More rows, so a scrollbar shows up. It pushes every price 15px.',
    after: ['Now it floats on top of the list. Nothing moves.'],
  },
  title: 'Float the scrollbar over the content',
  line: 'A scrollbar that takes a track pushes everything when it shows up.',
  why: 'My page jumped sideways every time a card opened, because the scrollbar went away and gave its width back. You may never see it on a Mac trackpad, but it’s there with a mouse and on Windows. Now the bar floats over the content, shows while I scroll or point at the area, and takes no width at all.',
  prompt: `Replace the scrollbars in this app with ones that take no width.

- The bar floats over the content. It shows while scrolling or when the pointer is over the area, and fades out about 800ms later.
- Use the ScrollArea of our design system if it has one. Keep native scrolling underneath: wheel, touch, keyboard and find in page still work.
- The thumb is 6px, 10px under the pointer, and can be dragged.
- Opening a dialog that locks the page must not move anything sideways.
- Test in Chromium with classic scrollbars on, not only with overlay ones. Measure the left edge of one element before and after content grows and a dialog opens. The difference must be 0.`,
}

const BARS = ['Takes a track', 'Floats'] as const
const AMOUNTS = ['3 rows', '9 rows'] as const
const ROWS = [
  ['Coffee', '4.50'],
  ['Train', '12.00'],
  ['Notebook', '8.20'],
  ['Lunch', '14.80'],
  ['Stamps', '6.60'],
  ['Flowers', '18.00'],
  ['Film', '11.40'],
  ['Bread', '5.10'],
  ['Tickets', '24.00'],
]
/** The width a classic scrollbar takes on Windows, in px. */
const TRACK = 15
/** How long the floating bar stays after the last scroll, in ms. */
const LINGER = 800

export function Demo() {
  const [bar, setBar] = useState<(typeof BARS)[number]>('Takes a track')
  const [amount, setAmount] = useState<(typeof AMOUNTS)[number]>('3 rows')
  const [near, setNear] = useState(false)
  const [scrolls, setScrolls] = useState(0)
  const [recent, setRecent] = useState(false)
  const [thumb, setThumb] = useState({ top: 0, size: 1 })
  const area = useRef<HTMLDivElement>(null)
  const { auto } = useAuto(
    [
      () => setAmount('9 rows'),
      () => setAmount('3 rows'),
      () => setBar('Floats'),
      () => setAmount('9 rows'),
      () => scroll(),
      () => setAmount('3 rows'),
      () => setBar('Takes a track'),
    ],
    [
      [1200, () => setAmount('9 rows')],
      [2300, () => setAmount('3 rows')],
      [3200, () => setAmount('9 rows')],
      [
        FILM.turn,
        () => {
          setBar('Floats')
          setAmount('3 rows')
        },
      ],
      [FILM.turn + 900, () => setAmount('9 rows')],
      ...glide(FILM.turn + 1700, FILM.turn + 4200, part =>
        area.current?.scrollTo({ top: 200 * part })
      ),
    ]
  )

  const scroll = () => area.current?.scrollTo({ behavior: 'smooth', top: 200 })
  const measure = useCallback(() => {
    const el = area.current
    if (!el) return
    setThumb({ top: el.scrollTop / el.scrollHeight, size: el.clientHeight / el.scrollHeight })
    setScrolls(before => before + 1)
  }, [])

  useEffect(() => {
    area.current?.scrollTo({ top: 0 })
    measure()
  }, [amount, measure])

  useEffect(() => {
    if (!scrolls) return
    setRecent(true)
    const timer = setTimeout(() => setRecent(false), LINGER)
    return () => clearTimeout(timer)
  }, [scrolls])

  const floats = bar === 'Floats'
  const needed = amount === '9 rows'
  const moved = needed && !floats ? TRACK : 0

  return (
    <DemoFrame
      controls={
        <>
          <Choice label="Scrollbar" onChange={setBar} options={BARS} value={bar} />
          <Choice label="Rows" onChange={setAmount} options={AMOUNTS} value={amount} />
        </>
      }
      readout={
        <>
          Amounts moved <Measured good={moved === 0}>{moved}px</Measured>
        </>
      }
    >
      <div
        className="spend raised"
        onPointerEnter={() => setNear(true)}
        onPointerLeave={() => setNear(false)}
      >
        <div
          aria-label="Spending"
          className="spend-area"
          data-track={(needed && !floats) || undefined}
          onScroll={measure}
          ref={area}
          role="region"
          tabIndex={auto ? undefined : 0}
        >
          {ROWS.slice(0, needed ? 9 : 3).map(([name, price]) => (
            <div key={name}>
              <span>{name}</span>
              <b>{price}</b>
            </div>
          ))}
        </div>
        {needed ? (
          <i
            aria-hidden
            className="spend-bar"
            data-floats={floats || undefined}
            data-shown={!floats || near || recent || undefined}
          >
            <i
              // eslint-disable-next-line atom63/no-inline-style -- where the content is scrolled to
              style={{ blockSize: `${thumb.size * 100}%`, insetBlockStart: `${thumb.top * 100}%` }}
            />
          </i>
        ) : null}
      </div>
    </DemoFrame>
  )
}
