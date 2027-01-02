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

export interface Part extends Record<Side, string> {
  /** Its section in parts-without.html and parts-with.html. */
  id: string
  title: string
  skills: string
  /** The taller of the two in px at its tallest, played or pressed by hand, at a width of 400. */
  height: number
  /** Nothing in it moves. */
  still?: boolean
}

export const PARTS: Part[] = [
  {
    id: 'p2',
    title: 'List text lines up with its heading',
    skills: 'ui-visual',
    height: 318,
    still: true,
    without: 'The words sit 10px to the right of the heading.',
    with: 'Words and heading start on one line. The plate hangs outside.',
  },
  {
    id: 'p1',
    title: 'Remove one, the rest close up at once',
    skills: 'ui-motion, ui-interaction',
    height: 381,
    without: 'An empty gap for 0.27s, then a jump. No way back.',
    with: 'It fades while the gap closes, with Undo.',
  },
  {
    id: 'p3',
    title: 'The label changes, the button doesn’t',
    skills: 'ui-interaction',
    height: 217,
    without: '62px wide, then 90, then 62. Keyboard focus is lost after saving.',
    with: '160px throughout. Focus stays on the button.',
  },
  {
    id: 'p4',
    title: 'An error appears, the button stays put',
    skills: 'ui-interaction',
    height: 373,
    without: 'The button drops 44px, away from the finger.',
    with: 'It moves 2px.',
  },
  {
    id: 'p5',
    title: 'A menu grows out of its button',
    skills: 'ui-motion',
    height: 261,
    without: 'It fades and slides.',
    with: 'It grows from the button’s corner, and goes back into it.',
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
  'The samples are small: three runs a side for Haiku, one for everything else. The parts shown are the third run, not the best one. I only added a script that plays them.',
  'I ran “with” again after the first round showed a gap. The alignment rule was in the skill but never followed (0/3), and a coloured side stripe turned up twice. I then wrote both rules into the main file. Haiku’s “with” column is from after that, Opus’s from before.',
  'Both sides also had my own general instructions for agents, so “without” is not a blank agent.',
]

export const TAPS: Record<Side, { stills: [string, string]; result: string }> = {
  without: {
    stills: [
      'The dialog asks about Recipes. The finger taps outside it, over the Delete of another folder.',
      'Now the dialog asks about that other folder.',
    ],
    result: 'Another folder’s delete dialog opened in 5 of 5 tries.',
  },
  with: {
    stills: [
      'The dialog asks about Recipes. The finger taps outside it, over the Delete of another folder.',
      'The dialog is closed, and nothing else opened.',
    ],
    result: 'It closed normally in 2 of 2.',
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
