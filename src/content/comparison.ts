/*
 * The page behind the skills on /tools: the same prompt and the same model, with and without them. The numbers are
 * what was measured. They don't change without a new run, and the limits stay on the page beside them.
 */
import promptCheck from './comparison/prompt-check.md?raw'
import promptInteraction from './comparison/prompt-interaction.md?raw'
import promptParts from './comparison/prompt-parts.md?raw'
import reportWith from './comparison/report-with.md?raw'
import reportWithout from './comparison/report-without.md?raw'

/** The pages and pictures of it, in public/. */
export const FILES = `${import.meta.env.BASE_URL}play/skills/`

/** The two runs, as the files are named. */
export const SIDES = ['without', 'with'] as const
export type Side = (typeof SIDES)[number]
export const SIDE_NAMES = { without: 'Without', with: 'With' } as const

/** What it did in a few words, and the rest of it. */
export type Words = [short: string, more?: string]

export interface Part extends Record<Side, Words> {
  /** Its section in one.html, and in the originals, parts-without.html and parts-with.html. */
  id: string
  title: string
  skills: string
  /** The taller of the two in px at its tallest, played or pressed by hand, at a width of 400. */
  height: number
  /** Nothing in it moves. */
  still?: boolean
  /** A play shows it four times slower. */
  slow?: boolean
  hue: string
  /** What is measured on it while it runs: where its lines start, how wide its button is, or how far that drops. */
  ruler?: 'start' | 'width' | 'drop'
}

export const PARTS: Part[] = [
  {
    id: 'p2',
    title: 'List text lines up with its heading',
    skills: 'ui-visual',
    height: 267,
    still: true,
    hue: 'sky',
    ruler: 'start',
    without: ['10px apart', 'The words start to the right of the heading.'],
    with: ['On one line', 'The words start where the heading does.'],
  },
  {
    id: 'p1',
    slow: true,
    title: 'Remove one, the rest close up at once',
    skills: 'ui-motion, ui-interaction',
    height: 287,
    hue: 'lime',
    without: ['A gap, then a jump', 'The row stays empty for 0.27s.'],
    with: ['The gap closes at once', 'While the row fades.'],
  },
  {
    id: 'p3',
    title: 'The label changes, the button doesn’t',
    skills: 'ui-interaction',
    height: 204,
    hue: 'orange',
    ruler: 'width',
    without: ['62, 90, 62px', 'The button follows its label.'],
    with: ['160px throughout', 'One width for every label.'],
  },
  {
    id: 'p4',
    title: 'An error appears, the button stays put',
    skills: 'ui-interaction',
    height: 357,
    hue: 'pink',
    ruler: 'drop',
    without: ['Drops 44px', 'Away from the finger.'],
    with: ['Moves 2px', 'The error takes the place of the hint.'],
  },
  {
    id: 'p5',
    slow: true,
    title: 'A menu grows out of its button',
    skills: 'ui-motion',
    height: 272,
    hue: 'teal',
    without: ['Fades and slides'],
    with: ['Grows from the corner', 'Out of its button, and back into it.'],
  },
]

/** How many runs did it: Haiku without and with, then Opus without and with. */
export const RESULTS: Array<[name: string, ...runs: [string, string, string, string]]> = [
  ['A removed item can be brought back', '0/3', '3/3', '1/1', '1/1'],
  ['The rest close up at once', '0/3', '3/3', '1/1', '1/1'],
  ['Focus survives saving', '0/3', '3/3', '1/1', '1/1'],
  ['The button keeps its width while saving', '0/3', '3/3', '1/1', '1/1'],
  ['An error doesn’t push the button away', '1/3', '3/3', '1/1', '1/1'],
  ['No needless uppercase label', '0/3', '3/3', '1/1', '1/1'],
  ['List text lines up with its heading', '0/3', '3/3', '1/1', '1/1'],
]

export const LIMITS = [
  'The five parts and the 3/3 are Haiku. Opus 5.6 showed no difference on them, one run each.',
  'The samples are small: three runs a side for Haiku, one for everything else. The originals are the third run, not the best one. I drew the parts again so that the two sides differ in one thing only, at the sizes and times I measured.',
  'I ran “with” again after the first round showed a gap. The alignment rule was in the skill but never followed (0/3), and a coloured side stripe turned up twice. I then wrote both rules into the main file. Haiku’s “with” column is from after that, Opus’s from before.',
  'Both sides also had my own general instructions for agents, so “without” is not a blank agent.',
]

/** The tap, drawn again in one.html like the parts. The counts are from the two whole pages. */
export const TAP: Part = {
  id: 'p6',
  title: 'A tap that cancels one delete and opens another',
  skills: 'ui-interaction',
  height: 356,
  hue: 'violet',
  without: ['Another delete opens', 'In 5 of 5 tries on the whole page.'],
  with: ['It just closes', 'In 2 of 2 on the whole page.'],
}

export const REPORTS: Record<Side, { found: string; text: string }> = {
  without: {
    found:
      'It found the tap, and said it “still takes a press on the red button to lose anything”.',
    text: reportWithout,
  },
  with: {
    found:
      'It reproduced the worse case: the tap lands on Try again, and the folder and its 2 articles are gone.',
    text: reportWith,
  },
}

export const PROMPTS = [
  { name: 'The small parts', text: promptParts },
  { name: 'The folders page', text: promptInteraction },
  { name: 'The review', text: promptCheck },
]
