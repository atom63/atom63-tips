# Reading interface code

What to look for in a diff. The building skills own the rules and the values: `ui-interaction`, `ui-motion`, `ui-visual`. A repo's own rule
wins over this page. A hit is a lead: prove it on the screen before you report it; if it can't be opened, mark it unverified.

## Almost always wrong

| In the code | What a person runs into |
| --- | --- |
| `onClick` on a `div` or `span` | No keyboard, no name for a screen reader |
| An icon button without an accessible name | Nobody knows what it does |
| `outline: none` with nothing in its place | The keyboard user is lost |
| A main action that only appears on hover | It doesn't exist on a phone |
| A dialog that doesn't give focus back to what opened it | The keyboard starts again from the top |
| Enter sends, without `isComposing \|\| keyCode === 229` (Safari needs the second) | Choosing a Chinese word sends the message |
| A field under 16px on a phone | iOS zooms the page |
| `transition: all`, or moving `width`, `height`, `top`, `margin` | It stutters, and moves things nobody asked to move |
| `@keyframes` on something that can be reversed halfway | It jumps back to the start |
| Movement with no reduced-motion version, in CSS or in JS | It makes some people ill |
| Movement on typing or arrow keys | The app feels slow |
| A font weight that changes on hover or selection | The text shifts by a pixel |
| Numbers that change without `tabular-nums` | They shake |
| A picture without a size or a ratio | The page jumps when it arrives |
| An error that is caught and not shown | The button seems dead |
| A button that can be pressed again while it works | It is sent twice |
| A literal colour, length or duration where a token exists | It breaks in the next theme |
| No `font-synthesis: none`, and a weight the font doesn't have | A smeared fake bold, most often in Chinese |
| `z-index: 9999` | The next one needs 10000 |

## Needs a look on the screen

- **Touch:** 44 px to press, and the areas don't overlap. A drag ends cleanly when it is interrupted.
- **Contrast:** text 4.5:1, large text 3:1, in every theme and on hover, selected and disabled. Field borders only where the project has to meet WCAG (3:1).
- **Meaning:** never in colour alone.
- **Headings and landmarks** in order; labels tied to their fields; an error announced, not only drawn.
- **Long lists:** smooth with the largest real number. Virtualize only when they aren't.
- **Speed:** pictures at the size they are shown; no state update per frame.
- **Right to left:** only when the product ships it.

## A new shared part

- The system doesn't have it already. If it does, name it.
- Parts that are put together, not a row of true/false props.
- The usual case is one line, and it is hard to use wrongly.
- All its states exist: rest, hover, focus, pressed, disabled, busy, error, empty.
