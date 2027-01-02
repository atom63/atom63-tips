import type { ExploreFile } from '@/content/explore'

export const explore: ExploreFile = {
  made: '2026-12-23',
  approved: '2026-12-28',
  field: 'motion',
  group: 'Production motion',
  title: 'final, final.',
  line: 'One stack of file versions with the same layout on four surfaces. Each surface moves in its own way.',
  prompt: `Build one interaction for [the component], then give it four surfaces: bold flat colour, editorial type, a physical object, frosted glass.

Keep the same in all four: the layout, the content, the order of events, and where the cursor goes.

Let the surface decide how it moves:
- Bold: a stiff spring with a hard shadow.
- Editorial: it slows into place with no bounce, and the type slides in behind a clean edge.
- Physical: it lifts out of its slot, then settles.
- Glass: a soft spring, while the light behind it drifts.

While it closes, fade the content out before the cards overlap, so no two lines of text sit on top of each other.

Measure the text contrast in the middle of the motion, not only at rest. Anything under 4.5 to 1 gets fixed. Show me all four side by side.`,
  films: [
    {
      file: 'bold',
      name: 'Bold',
      alt: 'Cream cards with hard blue shadows on cobalt. A cursor opens the stack into three versions of one poster file.',
    },
    {
      file: 'editorial',
      name: 'Editorial',
      alt: 'The same stack in black, white and red, with large italic version numbers.',
    },
    {
      file: 'tactile',
      name: 'Tactile',
      alt: 'The same stack as a physical object. The cards lift out of a recessed slot.',
    },
    {
      file: 'glass',
      name: 'Glass',
      alt: 'The same stack in frosted glass over a drifting purple backdrop.',
    },
  ],
}
