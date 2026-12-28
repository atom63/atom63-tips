import type { ExploreFile } from '@/content/explore'

export const explore: ExploreFile = {
  made: '2026-12-15',
  approved: '2026-12-28',
  title: 'Cuts that melt',
  line: 'One board of pieces whose cuts drift, melt and close again. The same shapes, drawn in four materials.',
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
