/** Red, green and blue, 0 to 1. */
export type Rgb = [number, number, number]

/** The most a tint may shine for white text on it to reach 4.5:1. */
export const MAX_LUMINANCE = 0.16

export function fromHsl(hue: number, saturation: number, lightness: number): Rgb {
  const channel = (n: number) => {
    const k = (n + hue / 30) % 12
    return (
      lightness -
      saturation * Math.min(lightness, 1 - lightness) * Math.max(-1, Math.min(k - 3, 9 - k, 1))
    )
  }
  return [channel(0), channel(8), channel(4)]
}

/** WCAG relative luminance. */
export function luminance(rgb: Rgb): number {
  const [r, g, b] = rgb.map(v => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)) as Rgb
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

export const contrastWithWhite = (rgb: Rgb) => 1.05 / (luminance(rgb) + 0.05)

/** The colour, darkened only as far as white text needs. Hue and saturation stay. */
export function readable(hue: number, saturation: number, lightness: number): Rgb {
  let l = lightness
  while (luminance(fromHsl(hue, saturation, l)) > MAX_LUMINANCE) l -= 0.004
  return fromHsl(hue, saturation, l)
}

export const toCss = (rgb: Rgb) => `rgb(${rgb.map(v => Math.round(v * 255)).join(' ')})`
