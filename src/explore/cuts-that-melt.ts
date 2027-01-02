import type { ExploreFile } from '@/content/explore'

export const explore: ExploreFile = {
  made: '2026-12-15',
  approved: '2026-12-28',
  field: 'motion',
  group: 'Production motion',
  title: 'Cuts that melt',
  line: 'One board of pieces whose cuts drift, melt and close again. The same shapes, drawn in four materials.',
  prompt: `Build one motion, then draw it in four materials.

The motion: a board cut into pieces by about five curved cut lines that drift slowly.
- Treat each cut as a distance field and join them with a smooth minimum, so where two cuts meet the gap swells and the corners melt instead of coming to a point.
- Colour each piece by which side of every cut it is on, odd or even. A piece changes colour only when a cut passes over it.
- Everything repeats a whole number of times per loop, so the last frame meets the first.

Then keep the shapes and change what the pieces are made of: [liquid metal, thermal camera, LED dots, contour map].
- Each material gets its own timing and its own colours. Metal pulls slowly and snaps back. LEDs jump on a beat.
- A new texture on the same surface doesn’t count as a new material.

Compare the first and last frame pixel by pixel, and look for single frames that flash. Report both.`,
  films: [
    {
      file: 'metal',
      name: 'Metal',
      alt: 'Gold and rose-gold blobs on a dark ground, pulled apart by drifting cuts, then snapping back together.',
    },
    {
      file: 'heat',
      name: 'Heat',
      alt: 'The pieces as a thermal camera sees them, in icy blues. A heat wave crosses the board and the cuts swell where it passes.',
    },
    {
      file: 'lights',
      name: 'Lights',
      alt: 'An amber LED wall. The pieces are made of lit dots that jump to a new shape on every beat.',
    },
    {
      file: 'contour',
      name: 'Contour',
      alt: 'A contour map on cream. Outlined islands drift apart and back while the lines flow outward.',
    },
  ],
}
