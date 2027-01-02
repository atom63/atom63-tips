import BLURS from './transitions.blurs.gen.json'
import WORDS from './transitions.json'

export interface Way {
  id: string
  group: string
  name: string
  /** When the cut comes, in seconds. */
  cut: number | null
  length: number
  when: string
  moves: string
  carries: string
  how: string
  /** How, cut into steps, each with the stretch of the film that shows it. */
  steps: { text: string; at?: number[] }[]
  /** What shows that one thing came across: a line along the strip, or the two frames at the cut put together. */
  proof?: string
  /** The measured line, from 0 to 1, one value a frame. */
  line?: number[]
  fails: string
}

/** Nothing is cut in these: the strip stays in one piece. */
const WHOLE = new Set(['take', 'carry', 'turn', 'reveal', 'loop'])

export const WAYS: Way[] = (WORDS as Way[]).map(way => ({
  ...way,
  cut: WHOLE.has(way.id) ? null : way.cut,
}))

export const GROUPS: { id: string; name: string }[] = [
  { id: 'moves', name: 'Something moves' },
  { id: 'space', name: 'Same space' },
  { id: 'alike', name: 'They look alike' },
  { id: 'mood', name: 'Mood changes' },
  { id: 'none', name: 'Other' },
]

/** Where each principle can be seen, one film or two side by side. */
export const SHOWN: (string[] | undefined)[] = [
  ['match', 'hard'],
  undefined,
  ['take', 'turn'],
  undefined,
  ['action'],
  ['hard'],
]

export const PRINCIPLES: [string, string][] = [
  [
    'Connect one thing, or break hard and leave the eye one thing.',
    'Speed, movement, an object, space, light or sound can carry a cut. One that almost connects looks the stiffest.',
  ],
  [
    'Decide what the cut should feel like first.',
    'A smooth join comes after the feeling, the story and the rhythm.',
  ],
  [
    'One thing leads at a time.',
    'The camera, the object, or neither. Decide which before you animate.',
  ],
  ['One main transition per film.', 'Add two others at most.'],
  [
    'Cut inside the movement.',
    'The next shot is already moving when it starts, and its subject is where people were just looking.',
  ],
  [
    'When it stops, keep one thing alive.',
    'Leave time to read the picture while the light or the camera still moves very slowly.',
  ],
]

/** A picture as a few pixels in the page itself, to hold its place. */
export const blurOf = (name: string) => (BLURS as Record<string, string>)[name]

export const FILES = `${import.meta.env.BASE_URL}play/transitions/`

export const wayOf = (id: string) => WAYS.find(way => way.id === id)

/** Its place in the catalog, as 01 to 17. */
export const numberOf = (way: Way) => String(WAYS.indexOf(way) + 1).padStart(2, '0')

/** One entry of the Markdown, for an agent that only needs this way. */
export function sectionOf(markdown: string, way: Way) {
  const from = markdown.indexOf(`### ${way.name}\n`)
  if (from < 0) return ''
  const rest = markdown.slice(from)
  const to = rest.slice(4).search(/^##/m)
  return (to < 0 ? rest : rest.slice(0, to + 4)).trim()
}
