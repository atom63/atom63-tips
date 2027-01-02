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
  /** Its section in parts-without.html and parts-with.html. */
  id: string
  title: string
  skills: string
  /** The taller of the two in px at its tallest, played or pressed by hand, at a width of 400. */
  height: number
  /** Nothing in it moves. */
  still?: boolean
  /** The ground of the side with the skills. */
  hue: string
  /** What is measured on it while it runs: where its lines start, how wide its button is, or how far that drops. */
  ruler?: 'start' | 'width' | 'drop'
}

export const PARTS: Part[] = [
  {
    id: 'p2',
    title: 'List text lines up with its heading',
    skills: 'ui-visual',
    height: 318,
    still: true,
    hue: 'sky',
    ruler: 'start',
    without: ['10px apart', 'The words sit to the right of the heading.'],
    with: ['On one line', 'Words and heading start together. The plate hangs outside.'],
  },
  {
    id: 'p1',
    title: 'Remove one, the rest close up at once',
    skills: 'ui-motion, ui-interaction',
    height: 381,
    hue: 'lime',
    without: ['A gap, then a jump', 'It stays empty for 0.27s. No way back.'],
    with: ['The gap closes at once', 'It fades meanwhile, with Undo.'],
  },
  {
    id: 'p3',
    title: 'The label changes, the button doesn’t',
    skills: 'ui-interaction',
    height: 217,
    hue: 'orange',
    ruler: 'width',
    without: ['62, 90, 62px', 'Keyboard focus is lost after saving.'],
    with: ['160px throughout', 'Focus stays on the button.'],
  },
  {
    id: 'p4',
    title: 'An error appears, the button stays put',
    skills: 'ui-interaction',
    height: 373,
    hue: 'pink',
    ruler: 'drop',
    without: ['Drops 44px', 'Away from the finger.'],
    with: ['Moves 2px'],
  },
  {
    id: 'p5',
    title: 'A menu grows out of its button',
    skills: 'ui-motion',
    height: 261,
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
  'The samples are small: three runs a side for Haiku, one for everything else. The parts shown are the third run, not the best one. I only added the red lines and a script that plays them.',
  'I ran “with” again after the first round showed a gap. The alignment rule was in the skill but never followed (0/3), and a coloured side stripe turned up twice. I then wrote both rules into the main file. Haiku’s “with” column is from after that, Opus’s from before.',
  'Both sides also had my own general instructions for agents, so “without” is not a blank agent.',
]

export const TAPS: Record<Side, { stills: [string, string]; result: Words }> = {
  without: {
    stills: [
      'The dialog asks about Recipes. The finger taps outside it, over the Delete of another folder.',
      'Now the dialog asks about that other folder.',
    ],
    result: ['Another delete opens', 'The dialog of another folder, in 5 of 5 tries.'],
  },
  with: {
    stills: [
      'The dialog asks about Recipes. The finger taps outside it, over the Delete of another folder.',
      'The dialog is closed, and nothing else opened.',
    ],
    result: ['It just closes', 'Normally, in 2 of 2.'],
  },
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
