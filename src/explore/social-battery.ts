import type { ExploreFile } from '@/content/explore'

export const explore: ExploreFile = {
  made: '2026-12-22',
  approved: '2026-12-28',
  field: 'motion',
  group: 'Production motion',
  title: 'Social battery',
  line: 'Small talk uses it up one cell at a time. At zero a lamp says GO HOME, and it recharges alone.',
  prompt: `Design a gauge for [a feeling that runs out], where how it empties tells the story.

- Use separate cells, not a smooth bar: about 20 around a round screen. Losing one should be noticed.
- They go out at uneven intervals, the way it happens. Each one blinks twice before it goes dark.
- Under 20 percent the last cells turn to the one signal colour. At zero a lamp blinks with a short order: [GO HOME].
- Filling up is the opposite: one slow, even move with nothing blinking.
- The pointer follows on a damped spring, a little behind the cells.

Line up the cells, the pointer, the printed scale and the number on one centre. Show me a still at 100, at 15 and at 0, so I can judge it before it moves.`,
  films: [
    {
      file: 'loop',
      name: 'Loop',
      alt: 'A round metal instrument on a lanyard. Twenty cells around its screen switch off one by one, then fill up again.',
    },
  ],
}
