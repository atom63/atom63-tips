/*
 * One piece of work is one file, src/explore/<address>.ts: something made to try an idea, or a handbook, shown as it is. It makes no
 * claim, so it takes no number. Its prompt hands on how it was made.
 *
 * `pnpm film` makes its films. Like a tip, a piece without an `approved` date is a draft.
 */

import blurs from './blurs.gen.json'
import type { Place } from './fields'

export const EXPLORE = 'Explore'

export interface Film {
  /** The film is public/explore/<address>-<film>.mp4, and its first frame the .jpg beside it. */
  file: string
  /** On the switch, where a piece has more than one film. */
  name: string
  /** What happens in it, for people who can't see it. */
  alt: string
}

interface ExploreWords {
  /** The day it was made, as `2026-12-15`. */
  made: string
  /** The day the owner said yes, as `2026-12-28`. */
  approved?: string
  title: string
  /** What it is, in a sentence or two. */
  line: string
  /** The first one is in the lists and in shared links. */
  films: readonly [Film, ...Film[]]
  /** A page of its own that the piece opens, public/play/<name>.html, and the words on its button. It makes the piece a handbook. */
  page?: { name: string; label: string }
  /** How it was really made, as a prompt that makes something else the same way. */
  prompt: string
}

export type ExploreFile = ExploreWords & Place

export type Explore = ExploreFile & {
  id: string
  kind: typeof EXPLORE
}

export type ExploreFiles = Record<string, { explore: ExploreFile }>

/** The pieces to show, newest first. Two of one day go by their address. */
export function exploreFrom(files: ExploreFiles, drafts: boolean): Explore[] {
  return Object.entries(files)
    .filter(([, { explore }]) => drafts || explore.approved)
    .map(([file, { explore }]): Explore => ({
      ...explore,
      id: file.replace(/^.*\/|\.ts$/g, ''),
      kind: EXPLORE,
    }))
    .sort((a, b) => b.made.localeCompare(a.made) || a.id.localeCompare(b.id))
}

export const filmPath = (id: string, { file }: Film, type: 'mp4' | 'jpg') =>
  `explore/${id}-${file}.${type}`

/** No slash at the end: Vercel would send the reader on once more. */
export const pagePath = ({ name }: { name: string }) => `play/${name}`

const BLURS: Record<string, string | undefined> = blurs

/** The first frame in a few pixels, which is in the page itself and holds its place until the frame is there. */
export const blurOf = (id: string, { file }: Film) => BLURS[`${id}-${file}`]

const FILES = import.meta.glob<ExploreFiles[string]>('../explore/*.ts', { eager: true })

export const visibleExplore = (drafts: boolean) => exploreFrom(FILES, drafts)
