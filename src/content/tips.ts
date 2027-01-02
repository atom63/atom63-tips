import type { ComponentType } from 'react'

import type { Place } from './fields'

/*
 * One tip is one file, src/tips/<address>.tsx: what it says, and its demo. The number and the colour come from the
 * order, so nothing else changes when a tip is added.
 *
 * A tip without an `approved` date is a draft: only `pnpm dev` and a build with TIPS_DRAFTS=1 show it.
 */

interface TipWords {
  /** When it was written, as `2026-12-28 05:09`. */
  added: string
  /** The day the owner said yes, as `2026-12-28`. */
  approved?: string
  /** The claim, on the back of the card. */
  title: string
  /** The problem in a sentence or two, on the front of the card and in shared links. */
  line: string
  why: string
  prompt: string
  /** The room the demo needs on a door of the home page, width and height in px. It's scaled from there to its place. */
  size?: [width: number, height: number]
  /** The film to post, for someone who has never seen the site: what goes wrong, then each step that puts it right. */
  film: {
    before: string
    /** One for each step the demo takes. */
    after: string[]
    /** What to look at in both, in the px of the demo: its middle and its size. */
    mark?: [x: number, y: number, width: number, height: number]
    /** The room it needs there, when that isn't the door's. */
    size?: [width: number, height: number]
  }
  /** A longer note on the same subject. */
  note?: { title: string; url: string }
}

export type TipFile = TipWords & Place

export type Tip = TipFile & {
  kind: 'Tip'
  /** The address of its page, from the name of its file. Never changes once the tip is out. */
  id: string
  /** The first tip is 1, and a new one never moves the others. */
  number: number
  hue: string
  Demo: ComponentType
}

export type TipFiles = Record<string, { tip: TipFile; Demo: ComponentType }>

/** The colours in turn, so that neighbours never share one. */
export const HUES = [
  'rose',
  'orange',
  'sky',
  'lime',
  'teal',
  'pink',
  'violet',
  'blue',
  'amber',
] as const

/** By approval, then by when it was written. Drafts come after everything that is out. */
const order = ({ approved = 'draft', added }: TipFile) => `${approved} ${added}`

/** The tips to show, newest first. */
export function tipsFrom(files: TipFiles, drafts: boolean): Tip[] {
  return Object.entries(files)
    .filter(([, { tip }]) => drafts || tip.approved)
    .sort(([, a], [, b]) => (order(a.tip) < order(b.tip) ? -1 : 1))
    .map(([file, { tip, Demo }], at): Tip => ({
      ...tip,
      kind: 'Tip',
      id: file.replace(/^.*\/|\.tsx$/g, ''),
      number: at + 1,
      hue: HUES[at % HUES.length] ?? HUES[0],
      Demo,
    }))
    .reverse()
}

const FILES = import.meta.glob<TipFiles[string]>('../tips/*.tsx', { eager: true })

export const visibleTips = (drafts: boolean) => tipsFrom(FILES, drafts)
