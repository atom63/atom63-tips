/** What the owner has made and given away, with its source. A new one is one more entry here. */
export const TOOLS: Tool[] = [
  {
    group: 'Skills',
    name: 'ui-visual',
    line: 'What comes first on a screen, grouping, spacing, type, colour, every width.',
    url: 'https://github.com/atom63/atom63-tips/tree/main/skills/ui-visual',
    icon: 'look',
  },
  {
    group: 'Skills',
    name: 'ui-interaction',
    line: 'Flow, buttons, forms, states, undo, and the words on them.',
    url: 'https://github.com/atom63/atom63-tips/tree/main/skills/ui-interaction',
    icon: 'press',
  },
  {
    group: 'Skills',
    name: 'ui-motion',
    line: 'Whether something should move, both directions, and values that work.',
    url: 'https://github.com/atom63/atom63-tips/tree/main/skills/ui-motion',
    icon: 'move',
  },
  {
    group: 'Skills',
    name: 'ui-check',
    line: 'Use it, measure it, read the code, before anyone else looks.',
    url: 'https://github.com/atom63/atom63-tips/tree/main/skills/ui-check',
    icon: 'check',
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
    line: 'One token architecture for React.',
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
  /** public/tools/<picture>.jpg, 800 px wide. */
  picture?: string
  /** Drawn in place of a picture. */
  icon?: 'look' | 'press' | 'move' | 'check'
}

export const toolPath = (picture: string) => `tools/${picture}.jpg`
