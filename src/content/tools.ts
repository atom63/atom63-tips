/** What the owner has made and given away, with its source. A new one is one more entry here. */
export const TOOLS: Tool[] = [
  {
    group: 'Skills',
    name: 'ui-visual',
    line: 'How a screen looks: what comes first, spacing, type and colour, on a phone and a desktop.',
    url: 'https://github.com/atom63/atom63-tips/tree/main/skills/ui-visual',
  },
  {
    group: 'Skills',
    name: 'ui-interaction',
    line: 'How it behaves: the flow, buttons, forms, states, undo, and the words on them.',
    url: 'https://github.com/atom63/atom63-tips/tree/main/skills/ui-interaction',
  },
  {
    group: 'Skills',
    name: 'ui-motion',
    line: 'When something should move, there and back, with durations and curves to use.',
    url: 'https://github.com/atom63/atom63-tips/tree/main/skills/ui-motion',
  },
  {
    group: 'Skills',
    name: 'ui-check',
    line: 'Your agent uses the screen, measures it and reads its code before it shows you.',
    url: 'https://github.com/atom63/atom63-tips/tree/main/skills/ui-check',
  },
  {
    group: 'Projects',
    name: 'Evertake',
    command: 'npx evertake init',
    line: 'Your coding agent records a demo of your real web app. You post it.',
    url: 'https://github.com/atom63/evertake',
    picture: 'evertake',
  },
  {
    group: 'Projects',
    name: 'Atom63 design system',
    command: 'npm create @atom63 my-site',
    line: 'React components that take every colour, space and radius from one set of tokens.',
    url: 'https://github.com/atom63/atom63-design-system',
    picture: 'design-system',
  },
  {
    group: 'Projects',
    name: 'Resume',
    command: 'npm create @atom63/resume',
    line: 'Write your CV as MDX and get pages that are ready to print.',
    url: 'https://github.com/atom63/resume',
    picture: 'resume',
  },
  {
    group: 'Projects',
    name: 'Slides',
    command: 'npm create @atom63/deck',
    line: 'Presentations written as MDX, so a coding agent can draft them.',
    url: 'https://github.com/atom63/slides',
    picture: 'slides',
    shows: 'start',
  },
]

/** The parts of the page, in order. */
export const TOOL_GROUPS = ['Skills', 'Projects'] as const

/** Gets every skill in skills/ at once: they send you to each other. config/skills.ts puts them at this address. */
export const INSTALL = 'npx skills add skills.atom63.io'

export interface Tool {
  group: (typeof TOOL_GROUPS)[number]
  name: string
  line: string
  url: string
  /** Starts with it from npm. */
  command?: string
  /** public/tools/<picture>.jpg, 420 px high. */
  picture?: string
  /** Which end of the picture a narrow crop keeps, when its middle cuts through something. */
  shows?: 'start'
}

export const toolPath = (picture: string) => `tools/${picture}.jpg`
