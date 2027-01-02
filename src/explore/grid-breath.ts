import type { ExploreFile } from '@/content/explore'

export const explore: ExploreFile = {
  made: '2026-12-18',
  approved: '2026-12-28',
  field: 'motion',
  group: 'Production motion',
  title: 'Grid breath',
  line: 'A 1-bit desktop of 21 windows that keep making room for each other. One loop makes a print, the other answers a message.',
  prompt: `Build a tiled layout of [windows, photos, cards] that keeps moving and never overlaps.

- Start with one rectangle and cut it in two. Cut each half again, until there are enough cells. Keep that tree fixed.
- Animate only where each cut sits, never the cells themselves. When one cut moves, everything on both sides makes room.
- Take the gap out of the parent before splitting it, so every gap stays the same width.
- On each beat, give every cut a new position and let it spring there. Add a slow drift between beats, so it never stands still.
- Set a smallest size per cell, and shorten or hide the text that no longer fits.

If it loops, everything that changes is undone before the end: what opens closes, what is dragged goes back.

Check every frame for overlaps and for text outside its cell, and report how many you found.`,
  films: [
    {
      file: 'black',
      name: 'Black',
      alt: 'A black and white pixel desktop. Its windows tile the screen and resize without overlapping while a message comes in and is answered.',
    },
    {
      file: 'blue',
      name: 'Blue',
      alt: 'The same desktop in blue and cream. A cursor drags in a photo, picks an ink, chooses a paper size and prints it.',
    },
  ],
}
