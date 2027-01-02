import type { ExploreFile } from '@/content/explore'

export const explore: ExploreFile = {
  made: '2026-12-22',
  approved: '2026-12-28',
  field: 'motion',
  group: 'Production motion',
  title: 'Unread pressure',
  line: 'Messages arrive faster and faster and the needle runs into the orange. One lever marks them all as read.',
  prompt: `Design a pressure gauge for [messages I haven’t read].

- Let them arrive faster and faster, and drive everything from that one list of arrival times.
- Count with mechanical number wheels. A wheel only turns when the one to its right passes nine, and it rolls instead of switching.
- The needle follows the count with some weight: it lags, overshoots a little and trembles near the top.
- One lever clears everything. It turns around its own hub on a spring, and only then do the needle and the wheels go back.
- Let the lever sink back slowly, while the first new messages come in.

If a part of a photo has to move, cut it out by its shape, not by its colour, and give it a shadow of its own. Look at its edges at 200 percent through the whole turn.`,
  films: [
    {
      file: 'loop',
      name: 'Loop',
      alt: 'A tall metal wall gauge with a mechanical counter and an orange lever. The counter rolls up, the lever is pulled, and both return to zero.',
    },
  ],
}
