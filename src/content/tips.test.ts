import { existsSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

import { type TipFile, tipsFrom, visibleTips } from './tips'

const file = (added: string, approved?: string) => ({
  tip: {
    added,
    ...(approved ? { approved } : {}),
    field: 'product',
    title: '',
    line: '',
    why: '',
    prompt: '',
    film: { before: '', after: [] },
  } satisfies TipFile,
  Demo: () => null,
})
const numbers = (tips: ReturnType<typeof tipsFrom>) =>
  Object.fromEntries(tips.map(tip => [tip.id, tip.number]))

describe('the tips', () => {
  it('have an address that can be typed, a problem, a claim, a prompt and a film', () => {
    const tips = visibleTips(true)
    expect(tips.length).toBeGreaterThan(0)
    for (const tip of tips) {
      expect(tip.id).toMatch(/^[a-z]+(-[a-z]+)*$/)
      expect(tip.added).toMatch(/^\d{4}-\d\d-\d\d \d\d:\d\d$/)
      expect(tip.approved ?? '2026-01-01').toMatch(/^\d{4}-\d\d-\d\d$/)
      expect(tip.film.after.length).toBeGreaterThan(0)
      for (const text of [
        tip.title,
        tip.line,
        tip.why,
        tip.prompt,
        tip.film.before,
        ...tip.film.after,
      ])
        expect(text).not.toBe('')
    }
  })

  it('stay out of the live site until they are approved', () => {
    const files = {
      '../tips/out.tsx': file('2026-01-02 00:00', '2026-01-03'),
      'draft.tsx': file('2026-01-01 00:00'),
    }
    expect(numbers(tipsFrom(files, false))).toEqual({ out: 1 })
    expect(numbers(tipsFrom(files, true))).toEqual({ draft: 2, out: 1 })
  })

  it('keep their number when an older draft is approved later', () => {
    const out = {
      'a.tsx': file('2026-01-02 00:00', '2026-01-03'),
      'b.tsx': file('2026-01-03 00:00', '2026-01-03'),
    }
    const later = { ...out, 'old.tsx': file('2026-01-01 00:00', '2026-01-09') }
    expect(numbers(tipsFrom(later, false))).toEqual({ ...numbers(tipsFrom(out, false)), old: 3 })
  })

  it('have a picture for shared links once they are out', () => {
    for (const { id } of visibleTips(false)) {
      expect(existsSync(`public/share/${id}.png`), `run \`pnpm share ${id}\``).toBe(true)
    }
  })
})
