import { existsSync, readFileSync, statSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

import {
  blurOf,
  type ExploreFile,
  exploreFrom,
  filmPath,
  pagePath,
  visibleExplore,
} from './explore'
import { FIELDS } from './fields'
import { mix } from './pieces'
import { WAYS } from './transitions'
import { visibleTips } from './tips'

/** What a film may weigh, in bytes, as scripts/film.mjs makes them. */
const MOST = 1_000_000

const file = (made: string, approved?: string): { explore: ExploreFile } => ({
  explore: {
    field: 'product',
    made,
    ...(approved ? { approved } : {}),
    title: '',
    line: '',
    prompt: '',
    films: [{ file: 'loop', name: 'Loop', alt: '' }],
  },
})

describe('the pieces of Explore', () => {
  it('have words, and films that are there and light', () => {
    const all = visibleExplore(true)
    expect(all.length).toBeGreaterThan(0)
    for (const { id, made, title, line, films } of all) {
      expect(id).toMatch(/^[a-z]+(-[a-z]+)*$/)
      expect(made).toMatch(/^\d{4}-\d\d-\d\d$/)
      for (const text of [title, line, ...films.map(film => film.alt)]) expect(text).not.toBe('')
      for (const film of films) {
        expect(existsSync(`public/${filmPath(id, film, 'jpg')}`), `${id} ${film.file}`).toBe(true)
        expect(blurOf(id, film), `${id} ${film.file}`).toMatch(/^data:image/)
        expect(statSync(`public/${filmPath(id, film, 'mp4')}`).size).toBeLessThanOrEqual(MOST)
      }
    }
  })

  it('name a page that has its words in Markdown, for an agent', () => {
    for (const { page } of visibleExplore(true)) {
      if (!page) continue
      const markdown = readFileSync(`public/${pagePath(page)}/${page.name}.md`, 'utf8')
      expect(markdown, page.name).toMatch(/^# /m)
    }
  })

  it('has all seventeen transitions, whose addresses were shared and stay', () => {
    const ids =
      'click action carry through take reveal turn match swap edge hard light sound back split loop speed'
    expect(WAYS.map(({ id }) => id)).toEqual(ids.split(' '))
    for (const { id } of WAYS)
      for (const file of [
        `way-${id}.mp4`,
        `start-${id}.jpg`,
        `strip-${id}.jpg`,
        `splice-${id}.jpg`,
      ])
        expect(existsSync(`public/play/transitions/${file}`), file).toBe(true)
  })

  it('share no address with a tip or a field', () => {
    const tips = new Set([...visibleTips(true), ...FIELDS].map(({ id }) => id))
    expect(visibleExplore(true).filter(({ id }) => tips.has(id))).toEqual([])
  })

  it('stay out of the live site until they are approved, and go newest first', () => {
    const files = {
      'old.ts': file('2026-01-01', '2026-01-09'),
      'new.ts': file('2026-01-02', '2026-01-09'),
      'draft.ts': file('2026-01-03'),
    }
    expect(exploreFrom(files, false).map(({ id }) => id)).toEqual(['new', 'old'])
    expect(exploreFrom(files, true)).toHaveLength(3)
  })

  it('come first and stand between the tips, which keep their order', () => {
    const tips = visibleTips(true)
    const explore = visibleExplore(true).slice(0, 2)
    const wall = mix(tips, explore)
    expect(wall.filter(piece => piece.kind !== 'Explore')).toEqual(tips)
    expect(wall[0]).toBe(explore[0])
    expect(mix(tips, [])).toEqual(tips)
    expect(wall.at(-1)?.kind).not.toBe('Explore')
  })
})
