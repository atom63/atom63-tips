import { type Ref, useEffect, useRef, useState } from 'react'

import { FILM, useAuto } from '@/lib/auto'
import { Choice, DemoFrame, Measured } from '@/components/demo-frame'
import type { TipFile } from '@/content/tips'

export const tip: TipFile = {
  added: '2026-12-28 05:02',
  approved: '2026-12-28',
  kind: 'Vibecoding',
  size: [324, 233],
  film: {
    before: 'Which box makes a bad gap? You can’t see any of them.',
    after: ['One shortcut outlines every box, and the layout doesn’t move.'],
  },
  title: 'Turn on outlines to see what the agent built',
  line: 'Most boxes on a page are invisible, so you can’t see which one makes a bad gap.',
  why: 'I keep a debug mode one shortcut away. It has to be outline and not border. A border takes up space, so the layout moves the moment you look at it.',
  prompt: `Add a debug mode to this project, for development only.

- Outline every element by type: buttons red, links blue, inputs orange, flex and grid containers amber.
- Use outline, not border, so nothing moves.
- Toggle it with Ctrl+Shift+D, or Cmd+Shift+D on a Mac, and keep it on when I change pages.

Then turn it on, look at the main page, and tell me about any empty boxes or uneven gaps.`,
  note: { title: 'Why I build my own tools', url: 'https://notes.atom63.io/build-the-tool' },
}

const DEBUGS = ['Off', 'border', 'outline'] as const

export function Demo() {
  const [debug, setDebug] = useState<(typeof DEBUGS)[number]>('Off')
  const [grew, setGrew] = useState(0)
  const card = useRef<HTMLDivElement>(null)
  const twin = useRef<HTMLDivElement>(null)
  useAuto(
    [() => setDebug('border'), () => setDebug('outline'), () => setDebug('Off')],
    [[FILM.turn, () => setDebug('outline')]]
  )

  useEffect(() => {
    if (!card.current) return
    const resized = new ResizeObserver(() =>
      setGrew((card.current?.offsetHeight ?? 0) - (twin.current?.offsetHeight ?? 0))
    )
    resized.observe(card.current)
    return () => resized.disconnect()
  }, [])

  return (
    <DemoFrame
      controls={<Choice label="Debug" onChange={setDebug} options={DEBUGS} value={debug} />}
      readout={
        debug === 'Off' ? (
          'What’s holding this together?'
        ) : (
          <>
            The card grew <Measured good={debug === 'outline'}>{grew}px</Measured>
          </>
        )
      }
      sentence={debug === 'Off' ? 'hint' : 'grew'}
    >
      <div className="profile-place">
        <Profile debug={debug} ref={card} />
        {/* The same card with nothing on it, to measure against. */}
        <div aria-hidden className="profile-twin">
          <Profile debug="Off" ref={twin} />
        </div>
      </div>
    </DemoFrame>
  )
}

function Profile({ debug, ref }: { debug: string; ref: Ref<HTMLDivElement> }) {
  return (
    <div className="profile raised" data-debug={debug} ref={ref}>
      <div className="profile-head">
        <i />
        <div>
          <b>Mina Park</b>
          <span className="muted">Product designer</span>
        </div>
      </div>
      <p>Draws icons, then argues about half a pixel.</p>
      <div className="profile-actions">
        <span>Message</span>
        <span>Follow</span>
      </div>
    </div>
  )
}
