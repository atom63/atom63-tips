import type { ComponentType } from 'react'

/*
 * One tip is one file, src/tips/<address>.tsx: what it says, and its demo. The number and the colour come from the
 * order, so nothing else changes when a tip is added.
 *
 * A tip without an `approved` date is a draft: only `pnpm dev` and a build with TIPS_DRAFTS=1 show it.
 */

export const KINDS = ['Vibecoding', 'Product'] as const
export type Kind = (typeof KINDS)[number]

export interface TipFile {
  /** When it was written, as `2026-12-28 05:09`. */
  added: string
  /** The day the owner said yes, as `2026-12-28`. */
  approved?: string
  kind: Kind
  /** The claim, on the back of the card. */
  title: string
  /** The problem in a sentence or two, on the front of the card and in shared links. */
  line: string
  why: string
  prompt: string
  /** The room the demo needs on the wall, width and height in px. It's scaled from there to its tile. */
  size?: [width: number, height: number]
  /** A longer note on the same subject. */
  note?: { title: string; url: string }
}

export interface Tip extends TipFile {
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
    .map(([file, { tip, Demo }], at) => ({
      ...tip,
      id: file.replace(/^.*\/|\.tsx$/g, ''),
      number: at + 1,
      hue: HUES[at % HUES.length] ?? HUES[0],
      Demo,
    }))
    .reverse()
}

const FILES = import.meta.glob<TipFiles[string]>('../tips/*.tsx', { eager: true })

export const visibleTips = (drafts: boolean) => tipsFrom(FILES, drafts)
