import { useState } from 'react'
import { Slider } from '@atom63/ui-react'

import { useAuto } from '@/lib/auto'
import { Choice, DemoFrame, Measured } from '@/components/demo-frame'
import type { TipFile } from '@/content/tips'

export const tip: TipFile = {
  added: '2026-12-28 18:10',
  approved: '2026-12-28',
  field: 'product',
  size: [300, 184],
  film: {
    before: 'Same radius inside and out. The highlight doesn’t fit its panel.',
    after: ['Take the gap off: 24 outside, a gap of 10, so 14 inside.'],
    mark: [52, 38, 56, 56],
  },
  title: 'Take the gap off the inner radius',
  line: 'A highlight with the same corners as its panel looks like it doesn’t fit.',
  why: 'My hover plates touched the edge of their panel and still had round corners of their own. Now a plate either has the exact shape of the panel, or it sits inside with a gap. Then its radius is the panel’s less the gap, so both corners turn around the same point. Drag the gap and watch the corner.',
  prompt: `Fix the corners of every highlight, plate and card that sits inside a rounded surface.

- Inner radius = outer radius - gap, never below 0. With 24px outside and an 8px gap, that is 16px.
- Write it as calc() from the outer radius and the padding, so it follows when either one changes.
- If the plate fills the surface, with no gap, give it exactly the surface’s radius.
- Never let a plate touch the edge with corners of its own.
- List each pair you find: outer radius, gap, inner radius, before and after.`,
}

const CORNERS = ['Same radius', 'Less the gap'] as const
const OUTER = 24
const ROWS = ['Overview', 'Activity', 'Settings']

export function Demo() {
  const [corners, setCorners] = useState<(typeof CORNERS)[number]>('Same radius')
  const [gap, setGap] = useState(10)
  useAuto([() => setCorners('Less the gap'), () => setCorners('Same radius')])

  const follows = corners === 'Less the gap'
  const inner = follows ? OUTER - gap : OUTER

  return (
    <DemoFrame
      controls={
        <>
          <Choice label="Corners" onChange={setCorners} options={CORNERS} value={corners} />
          <div className="demo-slider">
            <span aria-hidden>Gap</span>
            <Slider aria-label="Gap" max={16} min={2} onValueChange={setGap} value={gap} />
          </div>
        </>
      }
      readout={
        <>
          {OUTER} outside, <Measured good={follows}>{inner}</Measured> inside
        </>
      }
    >
      {/* eslint-disable-next-line atom63/no-inline-style -- the gap the reader sets */}
      <div className="nest raised" style={{ borderRadius: OUTER, padding: gap }}>
        {ROWS.map((row, at) => (
          // eslint-disable-next-line atom63/no-inline-style -- the radius this tip is about
          <span data-on={at === 0 || undefined} key={row} style={{ borderRadius: inner }}>
            {row}
          </span>
        ))}
      </div>
    </DemoFrame>
  )
}
