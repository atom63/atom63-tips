import type { ExploreFile } from '@/content/explore'

export const explore: ExploreFile = {
  made: '2026-12-22',
  approved: '2026-12-28',
  field: 'motion',
  group: 'Production motion',
  title: 'Revision meter',
  line: 'An instrument for “one more version”. Past ten, it says you have overcooked it. Press SHIP and it goes back to zero.',
  prompt: `Design an instrument that measures something nobody can measure: [how many times I asked for one more version].

The subject is a joke. The making is not.
- Pick one centre. The screen, the scale printed around it and the knob all share it. Write down each radius.
- Let the scale run off the screen and onto the body, so the UI and the object are one drawing.
- One signal colour, only for the zone where it goes wrong and the lamp it leads to.
- Get the body as a product photo with a blank screen, from an image model. Draw everything that is read or moves in code on top: screen, print, needle, lamp.

Motion:
- Each press adds one, and the presses come faster and faster.
- The needle is a spring that overshoots (damping about 0.3) and never stands quite still.
- One key ends it, and the needle falls back to zero.

Give me a second picture with the construction lines on it.`,
  films: [
    {
      file: 'loop',
      name: 'Loop',
      alt: 'A brushed metal desk instrument with a half-round display. The needle climbs with every press of AGAIN into the orange, then SHIP returns it to zero.',
    },
  ],
}
