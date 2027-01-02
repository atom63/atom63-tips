# Why it jumps, and the fix

Don't start with the thing that moved: something next to it or over it took more or less room than before. Find that, fix it once in the shared component, and the ten places that moved are fixed together. Hiding the page until it is ready, or fading the jump, only covers it.

Movement right after a press, that the person asked for, is fine. An answer that lands a second later and pushes things is a jump: take the final size at the press.

## The first frame is wrong, then corrected

The server sends one thing, the browser knows better and redraws. This moves the frame itself, on every load, and a skeleton doesn't help.

| What people see | Cause | Fix |
| --- | --- | --- |
| "Log in" turns into a photo | Who is signed in is only read in the browser | Read the session on the server. Where that can't be, a placeholder the size of the photo, never the signed-out button |
| The sidebar opens wide, then folds | Its state is in `localStorage` | Keep it in a cookie, and draw it right on the server |
| A flash of the light theme | The theme is set after the first paint | A cookie, or a small blocking script in `<head>` |
| The phone layout turns into the desktop one | `useMediaQuery` chooses the layout | CSS media or container queries. JavaScript only for what isn't layout |
| A part is missing, then pushes in | `if (!mounted) return null`, `fallback={null}`, a lazy part with no placeholder | Something of the same size in its place |
| A date or price changes its width | The server's language or time zone | Format with the person's own, known on the server, or hold the room |

## Something comes late

| What people see | Cause | Fix |
| --- | --- | --- |
| Text moves as the font arrives | The fallback has other measures | `size-adjust` and the `ascent-`, `descent-` and `line-gap-override`, worked out from the font file by a tool (`next/font` does it), not guessed |
| A picture opens a gap | No size before it loads | `width` and `height`, or `aspect-ratio`. An avatar's size sits on its shell, so the photo and the initials fill the same circle |
| An icon is huge for a moment | An SVG sized only by CSS that isn't there yet | `width` and `height` on the SVG |
| The list goes empty and comes back | A new filter or page throws the old data away | Keep the old rows until the new ones are here |
| What you were reading moves down | Rows are added above it | Offer "3 new", or keep the place. The browser does this by itself (`overflow-anchor`; Safari from 27); a list that draws only visible rows needs its own |
| Back lands in the wrong place | The scroll is restored before the rows are there | Rows from the cache first, then the scroll |

## It moves when it is used

| What people see | Cause | Fix |
| --- | --- | --- |
| The neighbours shift from 9 to 10 | `tabular-nums` keeps a digit's width, not the number of digits | `min-width` in `ch` for the longest usual value, aligned to the end |
| A button changes width with its label | Each label has its own width | All its labels in one grid cell, only the current one visible and read out |
| The page jumps sideways under a dialog | Locking the scroll removes the scrollbar | `scrollbar-gutter: stable`. Test with scrollbars always shown: a Mac hides them |
| A tab gets wider when selected | Bold, or a border that wasn't there | Change the colour, or hold the bold width; a border is there from the start, transparent |
| A phone page jumps as the address bar folds | `100vh`, or `dvh` on a page that scrolls | `svh` for a first screen, `dvh` only for an app shell that fills the window |
| A sticky bar shrinks and the page jumps | Its height in the page changes | Keep the room it takes, and shrink what is inside |
