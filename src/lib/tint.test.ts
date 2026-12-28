import { expect, it } from 'vitest'

import { contrastWithWhite, fromHsl, luminance, readable } from './tint'

it('measures luminance as WCAG does', () => {
  expect(luminance(fromHsl(0, 0, 1))).toBeCloseTo(1)
  expect(contrastWithWhite(fromHsl(0, 0, 0))).toBeCloseTo(21)
})

it('holds white text at 4.5 on every hue, where the same lightness does not', () => {
  const hues = Array.from({ length: 360 }, (_, hue) => hue)
  for (const hue of hues) {
    expect(contrastWithWhite(readable(hue, 0.85, 0.34)), `hue ${hue}`).toBeGreaterThanOrEqual(4.5)
  }
  expect(hues.some(hue => contrastWithWhite(fromHsl(hue, 0.85, 0.34)) < 4.5)).toBe(true)
})
