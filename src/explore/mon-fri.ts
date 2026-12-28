import type { ExploreFile } from '@/content/explore'

export const explore: ExploreFile = {
  made: '2026-12-23',
  approved: '2026-12-28',
  title: 'MON → FRI',
  line: 'The work week as a boarding pass, in three ways: tear it, flip it, drag it.',
  films: [
    {
      file: 'tear',
      name: 'Tear',
      alt: 'A dark card reads MON to FRI. When the week ends, a cursor tears off the paper stub and the slot behind it lights up.',
    },
    {
      file: 'flap',
      name: 'Flip',
      alt: 'The same card with split-flap letters, like an airport board. It flips from MON to FRI to SAT to SUN.',
    },
    {
      file: 'drag',
      name: 'Drag',
      alt: 'The same card. A cursor drags the orange bar through the week, and the clock and the countdown follow.',
    },
  ],
}
