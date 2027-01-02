/** What the owner has made and given away, with its source. A new one is one more entry here. */
export const TOOLS: Tool[] = [
  {
    name: 'Evertake',
    line: 'Your coding agent records a demo of your real web app. You post it.',
    url: 'https://github.com/atom63/evertake',
    picture: 'evertake',
  },
  {
    name: 'Atom63 design system',
    line: 'One token architecture for React.',
    url: 'https://github.com/atom63/atom63-design-system',
    picture: 'design-system',
  },
  {
    name: 'Resume',
    line: 'Write your CV as MDX and get pages that are ready to print.',
    url: 'https://github.com/atom63/resume',
    picture: 'resume',
  },
  {
    name: 'Slides',
    line: 'Presentations written as MDX, so a coding agent can draft them.',
    url: 'https://github.com/atom63/slides',
  },
]

export interface Tool {
  name: string
  line: string
  url: string
  /** public/tools/<picture>.jpg, 800 px wide. */
  picture?: string
}

export const toolPath = (picture: string) => `tools/${picture}.jpg`
