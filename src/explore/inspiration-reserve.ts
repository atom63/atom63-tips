import type { ExploreFile } from '@/content/explore'

export const explore: ExploreFile = {
  made: '2026-12-22',
  approved: '2026-12-28',
  field: 'motion',
  group: 'Production motion',
  title: 'Inspiration reserve',
  line: 'A fuel gauge for ideas. Turn the knob from PHONE to CEILING and watch it drain. A shower fills it up.',
  prompt: `Design a wide gauge for [something I run out of], where every control has its own cost.

- Put everything on one midline: the strip display, the scale printed under it and the axis of the knob.
- List three or four things that change the level, and give each a number. Mine were NOTE −4, SKETCH −5 and NAP +4.
- Show each one as its own small spring on the level, so I can see what caused it.
- The knob names what it does to me, not a setting: from [PHONE] to [CEILING].
- Under 10 percent the display admits it in a few words.
- One event nobody can plan fills it up again. It should be the fastest move in the whole thing.

Then settle back to where it started, so it can loop.`,
  films: [
    {
      file: 'loop',
      name: 'Loop',
      alt: 'A wide metal instrument with a long strip display and a large knob. The gauge drains to empty, springs back to full and settles.',
    },
  ],
}
