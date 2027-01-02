import type { ExploreFile } from '@/content/explore'

export const explore: ExploreFile = {
  made: '2027-01-01',
  approved: '2027-01-01',
  field: 'motion',
  group: 'UI motion',
  title: 'Lead type input method',
  line: 'A Chinese input method where every candidate is a piece of lead type. Pick one, and it gets inked and printed: 2027, happy new year.',
  prompt: `Take one everyday control, [the candidate window of a Chinese input method], and make its parts out of a real material, [lead type].

- Draw the metal and the print from one outline: mirrored on the metal, the right way round on paper.
- Show the cause of every step. A key press picks the piece, and only then does it rise. A roller inks it, and only what the roller has passed turns red.
- Give each colour one job: red is ink, blue is the interface.
- Put the text, the pieces and the window on one grid, so a piece lands exactly where its character belongs.
- Keep the piece low and bring it in from below, so it hides as little of the text as it can.
- Wet ink is deep with a small warm highlight. Let it dry to matt while nothing else moves.
- Start the loop again for a reason: the finished sheet is pulled away, and the next one is already waiting.

Show me a rough with the real timing before you render the final. Then go through it frame by frame: does the roller turn the right way, does anything jump when a move starts, and do the last frame and the first one meet?`,
  films: [
    {
      file: 'loop',
      name: 'Loop',
      alt: 'The letters l and e are typed after 2027 and three Chinese characters. A window of four metal types slides in, one rises, a roller covers it in red ink, and it prints the last character of happy new year.',
    },
  ],
}
