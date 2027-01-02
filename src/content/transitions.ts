import BLURS from './transitions.blurs.gen.json'
import WORDS from './transitions.json'

export type Lang = 'en' | 'zh'
export type Words = Record<Lang, string>

export interface Way {
  id: string
  group: string
  name: Words
  /** When the cut comes, in seconds. */
  cut: number | null
  length: number
  when: Words
  moves: Words
  carries: Words
  how: Words
  /** How, cut into steps, each with the stretch of the film that shows it. */
  steps: (Words & { at?: number[] })[]
  /** What shows that one thing came across: a line along the strip, or the two frames at the cut put together. */
  proof?: string
  /** The measured line, from 0 to 1, one value a frame. */
  line?: number[]
  fails: Words
}

/** Nothing is cut in these: the strip stays in one piece. */
const WHOLE = new Set(['take', 'carry', 'turn', 'reveal', 'loop'])

export const WAYS: Way[] = (WORDS as Way[]).map(way => ({
  ...way,
  cut: WHOLE.has(way.id) ? null : way.cut,
}))

export const GROUPS: { id: string; name: Words }[] = [
  { id: 'moves', name: { en: 'Something moves', zh: '有东西在动' } },
  { id: 'space', name: { en: 'Same space', zh: '同一个空间' } },
  { id: 'alike', name: { en: 'They look alike', zh: '长得像' } },
  { id: 'mood', name: { en: 'Mood changes', zh: '情绪变了' } },
  { id: 'none', name: { en: 'Other', zh: '都不是' } },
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

export const PRINCIPLES: [Words, Words][] = [
  [
    {
      en: 'Connect one thing, or break hard and leave the eye one thing.',
      zh: '要顺，就连上一样；要断，就断到底，但给眼睛留一样。',
    },
    {
      en: 'Speed, movement, an object, space, light or sound can carry a cut. One that almost connects looks the stiffest.',
      zh: '能连的有速度、动作、物件、空间、光、声音。差一点没接上的最僵。',
    },
  ],
  [
    { en: 'Decide what the cut should feel like first.', zh: '先想这一刀要人感到什么。' },
    {
      en: 'A smooth join comes after the feeling, the story and the rhythm.',
      zh: '接得顺，排在情绪、故事和节奏后面。',
    },
  ],
  [
    { en: 'One thing leads at a time.', zh: '一次只让一样当主角。' },
    {
      en: 'The camera, the object, or neither. Decide which before you animate.',
      zh: '镜头、物体，或者都不动。动手前先定。',
    },
  ],
  [
    { en: 'One main transition per film.', zh: '一部片子一种主转场。' },
    { en: 'Add two others at most.', zh: '最多再配两种。' },
  ],
  [
    { en: 'Cut inside the movement.', zh: '切在动作里。' },
    {
      en: 'The next shot is already moving when it starts, and its subject is where people were just looking.',
      zh: '后一镜一开场就在动，主体就在观众刚才看的地方。',
    },
  ],
  [
    { en: 'When it stops, keep one thing alive.', zh: '停了别死。' },
    {
      en: 'Leave time to read the picture while the light or the camera still moves very slowly.',
      zh: '留出看清的时间，同时让光或镜头很慢地动。',
    },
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
  const from = markdown.indexOf(`### ${way.name.en}\n`)
  if (from < 0) return ''
  const rest = markdown.slice(from)
  const to = rest.slice(4).search(/^##/m)
  return (to < 0 ? rest : rest.slice(0, to + 4)).trim()
}
