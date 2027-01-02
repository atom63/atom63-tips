import type { ExploreFile } from '@/content/explore'

export const explore: ExploreFile = {
  made: '2026-12-23',
  approved: '2026-12-28',
  field: 'motion',
  group: 'Production motion',
  title: 'MON → FRI',
  line: 'The work week as a boarding pass, in three ways: tear it, flip it, drag it.',
  prompt: `Take one widget, [progress through the work week], and give me three ways to touch it. Keep its layout, type and colours the same in all three.

1. Tear it. The end of the week is a paper stub. The paper curls around a cylinder as it’s pulled, hangs from the cursor with some weight, and leaves along the perforation.
2. Flip it. The days are split-flap letters that turn on their middle, with a small damped bounce at the end.
3. Drag it. The knob moves through time. The clock, the countdown and the light on the card all follow it, and letting go springs it back to now.

For each:
- The action starts within the first two seconds.
- What it uncovers is worth it: something appears that wasn’t there before.
- It comes back to the start by itself.

Tell me which one you would ship, and why.`,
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
