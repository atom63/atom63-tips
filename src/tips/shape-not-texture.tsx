import { type CSSProperties, useState } from 'react'
import { Slider } from '@atom63/ui-react'

import { useAuto } from '@/lib/auto'
import { Choice, DemoFrame, Measured } from '@/components/demo-frame'
import type { TipFile } from '@/content/tips'

export const tip: TipFile = {
  added: '2026-12-28 18:14',
  approved: '2026-12-28',
  field: 'product',
  size: [320, 210],
  film: {
    before: 'I asked for a paper ticket. The agent added paper grain.',
    after: ['A thick edge, real holes and one shadow. No texture needed.'],
  },
  title: 'Make it physical with shape, not texture',
  line: 'Ask for a paper ticket and the agent adds paper grain.',
  why: 'I like interfaces that feel like real things, but I didn’t like the paper texture that came with them. What makes a ticket feel like a ticket is its shape. I keep the surface clean and ask for an edge with thickness, holes that show what’s behind, and one shadow that follows the outline.',
  prompt: `Make this card feel like a real ticket, without any texture.

- No noise, grain, fibres, creases or paper photos. The surface is one flat token colour.
- Cut real holes with a mask: a row of perforations, and a notch at each end of it. What’s behind must show through.
- Give it thickness: a 2 to 4px edge along the bottom, a darker mix of the same colour, that follows the cut outline.
- One soft shadow with filter: drop-shadow, so it follows the holes too. Not box-shadow.
- One light direction for the edge and the shadow.
- Check that the text keeps the same contrast it had on the plain card.`,
}

const LOOKS = ['Paper grain', 'Shape'] as const

export function Demo() {
  const [look, setLook] = useState<(typeof LOOKS)[number]>('Paper grain')
  const [edge, setEdge] = useState(4)
  useAuto([() => setLook('Shape'), () => setLook('Paper grain')])
  const shape = look === 'Shape'

  return (
    <DemoFrame
      controls={
        <>
          <Choice label="Look" onChange={setLook} options={LOOKS} value={look} />
          <div className="demo-slider">
            <span aria-hidden>Edge</span>
            <Slider
              aria-label="Edge"
              disabled={!shape}
              max={8}
              min={0}
              onValueChange={setEdge}
              value={shape ? edge : 0}
            />
          </div>
        </>
      }
      readout={
        shape ? (
          <>
            <Measured good={edge > 0}>{edge}px</Measured> thick, no texture
          </>
        ) : (
          <>
            <Measured good={false}>0px</Measured> thick, all texture
          </>
        )
      }
      sentence={look}
    >
      <div
        className="ticket"
        data-look={look}
        // eslint-disable-next-line atom63/no-inline-style -- the thickness the reader sets
        style={{ '--edge': `${shape ? edge : 0}px` } as CSSProperties}
      >
        <i aria-hidden className="ticket-edge" />
        <div className="ticket-face">
          <svg aria-hidden className="ticket-grain">
            <filter id="grain">
              <feTurbulence
                baseFrequency="0.7"
                numOctaves="3"
                stitchTiles="stitch"
                type="fractalNoise"
              />
              <feColorMatrix type="saturate" values="0" />
            </filter>
            <rect filter="url(#grain)" height="100%" width="100%" />
          </svg>
          <div>
            <span>Admit one</span>
            <b>Night Swim</b>
            <span>Pool 2, lane 4</span>
          </div>
          <div>
            <span>Doors</span>
            <b>21:30</b>
          </div>
        </div>
      </div>
    </DemoFrame>
  )
}
