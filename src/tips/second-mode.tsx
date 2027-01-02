import { useEffect, useRef, useState } from 'react'

import { useAuto } from '@/lib/auto'
import { luminance, type Rgb } from '@/lib/tint'
import { Choice, DemoFrame, Measured } from '@/components/demo-frame'
import type { TipFile } from '@/content/tips'
import cat from '@/pictures/cat.webp'

export const tip: TipFile = {
  added: '2026-12-28 18:13',
  approved: '2026-12-28',
  field: 'product',
  size: [320, 230],
  film: {
    before: 'Black crayon lines disappear on a black page.',
    after: ['So my second mode is coffee, a warm paper. Every line shows.'],
    mark: [100, 117, 88, 42],
  },
  title: 'Your second mode doesn’t have to be dark',
  line: 'My drawings were made for paper. On black, their lines disappeared.',
  why: 'My notes site had a dark mode. But its pictures are crayon drawings with no background, and a black page swallowed their lines. So I replaced dark with coffee, a warm paper that is darker than white. The drawings still work on it, and it feels like the rest of the site.',
  prompt: `Before you add a dark mode to this site, check whether its pictures survive it.

- List the pictures with a transparent background. For each one, measure the contrast of its darkest lines against the light page and against a dark page.
- If the lines fall under 3:1 on dark, don’t invert or outline the pictures. Propose a warm second mode instead.
- Build it from tokens: a cream page, a slightly darker panel, dark brown text. Body text at least 7:1, secondary text at least 4.5:1.
- Name it for what it is, and remember what the reader chose.
- Show me the same page in light, dark and the warm mode, side by side.`,
}

const MODES = ['Light', 'Dark', 'Coffee'] as const
/** The crayon’s line, measured in the picture. */
const LINE: Rgb = [29 / 255, 27 / 255, 27 / 255]

/** What the page's colour comes to on a screen, whatever it's written in. */
function painted(colour: string): Rgb {
  const brush = new OffscreenCanvas(1, 1).getContext('2d')
  if (!brush) return [1, 1, 1]
  brush.fillStyle = colour
  brush.fillRect(0, 0, 1, 1)
  const [red = 0, green = 0, blue = 0] = brush.getImageData(0, 0, 1, 1).data
  return [red / 255, green / 255, blue / 255]
}

export function Demo() {
  const [mode, setMode] = useState<(typeof MODES)[number]>('Dark')
  const [contrast, setContrast] = useState(1)
  const swatch = useRef<HTMLElement>(null)
  useAuto([() => setMode('Coffee'), () => setMode('Light'), () => setMode('Dark')])

  useEffect(() => {
    if (!swatch.current) return
    const page = luminance(painted(getComputedStyle(swatch.current).backgroundColor))
    const line = luminance(LINE)
    setContrast((Math.max(page, line) + 0.05) / (Math.min(page, line) + 0.05))
  }, [mode])

  return (
    <DemoFrame
      controls={<Choice label="Mode" onChange={setMode} options={MODES} value={mode} />}
      readout={
        <>
          Lines at <Measured good={contrast >= 3}>{contrast.toFixed(1)}:1</Measured>
        </>
      }
    >
      <div className="paper" data-mode={mode}>
        {/* The page's colour with no transition on it, to measure. */}
        <i aria-hidden className="paper-swatch" ref={swatch} />
        <img
          alt="A crayon drawing of a cat in glasses, with blocks and a bird on its head"
          height={518}
          src={cat}
          width={440}
        />
        <div>
          <b>A cat at work</b>
          <span>Drawn in crayon, with no background.</span>
        </div>
      </div>
    </DemoFrame>
  )
}
