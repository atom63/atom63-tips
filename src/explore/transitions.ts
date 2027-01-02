import type { ExploreFile } from '@/content/explore'

export const explore: ExploreFile = {
  made: '2027-01-01',
  approved: '2027-01-01',
  field: 'motion',
  group: '3D motion',
  title: '17 ways to cut a product film',
  line: 'Seventeen ways to get from one shot to the next, all on the same grey scene. The full page plays them side by side, with how to do each one and how it fails.',
  page: { name: 'transitions', label: 'Open the pattern' },
  prompt: `Plan the cuts of [my product film], and show them to me in grey before anything is finished.

Read this guide first. It has 17 transitions, a table to pick from, timings and checks: https://tips.atom63.io/play/transitions/transitions.md
If you can’t open it, say so and I’ll paste it.

- List every join: what it goes from and to, what carries over, and who moves, the camera or the object.
- Pick one main transition for the film, and two others at most.
- Build one plain grey scene with one accent colour, and no materials or motion blur.
- Show me 2 to 4 options for the main join on that same scene. Give them the same length and the cut at the same moment, and play them side by side.
- Add materials, light and music only after I’ve picked.

Look at the 6 frames on each side of every cut. Nothing jumps or flashes, and the next shot is already moving in its first two frames. Report what you changed.`,
  films: [
    {
      file: 'wall',
      name: 'Wall',
      alt: 'Nine grey clips in a grid, most going from a round timer to a handheld remote, each in its own way: a click, a carried ball, a spin, a hole, a turntable, a split screen.',
    },
  ],
}
