import { type CSSProperties, useState } from 'react'
import { Slider } from '@atom63/ui-react'
import { useAnimationFrame } from 'motion/react'

import { FILM, glide, useAuto, useFilm } from '@/lib/auto'
import { contrastWithWhite, fromHsl, readable, type Rgb, toCss } from '@/lib/tint'
import { DemoFrame, Measured } from '@/components/demo-frame'
import type { TipFile } from '@/content/tips'

export const tip: TipFile = {
  added: '2026-12-28 05:04',
  approved: '2026-12-28',
  field: 'product',
  size: [400, 264],
  film: {
    before: 'Same HSL lightness: fine on blue, hard to read on yellow.',
    after: ['Same luminance: the yellow goes darker until the text reads.'],
    size: [230, 165],
  },
  title: 'Darken a tint by luminance, not lightness',
  line: 'At the same HSL lightness, white text reads well on blue and badly on yellow.',
  why: 'I wanted a card that takes its tint from its own picture. Capping HSL lightness was the obvious move, and it was wrong: a yellow at the same lightness is far brighter than a blue. I cap relative luminance instead, because that’s what contrast is computed from. Drag the hue through yellow.',
  prompt: `This card puts white text over a tint taken from its image. Keep the text readable for every image.

- Take the dominant colour from the bottom third of the image.
- Darken it until its WCAG relative luminance is 0.16 or lower. Keep its hue and saturation. Don’t clamp HSL lightness: equal lightness isn’t equal luminance.
- Fade the tint in from transparent, and make sure it’s solid behind the text.
- Test 12 hues, 30 degrees apart. Print the contrast ratio of white text on each. All of them must be 4.5 or more.`,
}

const SATURATION = 0.85
const LIGHTNESS = 0.34

/** Cut, not rounded: 4.46 is not 4.5. */
const shown = (tint: Rgb) => (Math.floor(contrastWithWhite(tint) * 10) / 10).toFixed(1)

export function Demo() {
  const film = useFilm()
  const [turned, setTurned] = useState(false)
  const [hue, setHue] = useState(film ? 230 : 58)
  const { playing } = useAuto(
    [],
    [...glide(1300, 2700, part => setHue(230 - 172 * part)), [FILM.turn, () => setTurned(true)]]
  )
  useAnimationFrame((_, delta) => {
    if (playing && !film) setHue(before => (before + delta / 40) % 360)
  })

  const lightness = fromHsl(hue, SATURATION, LIGHTNESS)
  const luminance = readable(hue, SATURATION, LIGHTNESS)
  const passes = contrastWithWhite(lightness) >= 4.5

  return (
    <DemoFrame
      controls={
        <div className="demo-slider">
          <span aria-hidden>Hue</span>
          <Slider aria-label="Hue" max={359} min={0} onValueChange={setHue} value={hue} />
        </div>
      }
      readout={
        passes ? (
          <>
            Both pass <Measured good>4.5</Measured>
          </>
        ) : (
          <>
            Left is <Measured good={false}>under 4.5</Measured>
          </>
        )
      }
      sentence={passes ? 'pass' : 'fail'}
    >
      <div className="shots">
        {turned ? null : <Shot hue={hue} name="Same lightness" tint={lightness} />}
        {film && !turned ? null : <Shot hue={hue} name="Same luminance" tint={luminance} />}
      </div>
    </DemoFrame>
  )
}

function Shot({ hue, name, tint }: { hue: number; name: string; tint: Rgb }) {
  const colours = {
    '--picture': toCss(fromHsl(hue, 0.8, 0.55)),
    '--light': toCss(fromHsl(hue, 0.95, 0.78)),
    '--next': toCss(fromHsl((hue + 28) % 360, 0.8, 0.58)),
    '--tint': toCss(tint),
  } as CSSProperties
  return (
    // eslint-disable-next-line atom63/no-inline-style -- colours worked out from the hue the reader sets
    <div className="shot" style={colours}>
      <b>{name}</b>
      <span>Contrast {shown(tint)}</span>
    </div>
  )
}
