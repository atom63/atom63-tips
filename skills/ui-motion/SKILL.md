---
name: ui-motion
description: "Motion in a product's interface: whether something should move, both directions, curve, duration, spring, interruption, reduced motion. Use when building or fixing UI animation (界面动效, 过渡, 动画很硬, 闪, 卡), or when a view, panel, list or control changes state with a hard cut. Not for a film, loop or reel."
---

# UI motion

**House rules:** if `~/.agents/house-rules/ui-motion.md` exists, read it before the rest. It holds the user's own additions, and wins over this file.

Motion is feedback, not decoration. It confirms an action, shows where something came from or went, or points at a change. If the
interface is as clear without it, leave it out.

When agents build motion, it usually comes back for the same reasons: it is stiff, it flickers, or it was only designed one way. So the way
back gets the same care as the way there, and nobody calls it done from code alone.

## 1. Look first

- Find the motion the project already has: tokens, a shared component, the nearest similar transition. Use that before adding anything.
- With a design system, use its motion tokens, not the numbers in section 4. Check whether the component already does this; many do.
- Write one line for each thing that will move: what triggers it, what it explains, how often a person sees it, what the way back is.

## 2. Should it move?

| Seen | Then |
| --- | --- |
| All day: typing, arrow keys | No motion. It changes at once |
| Opened with a shortcut: command menu, search | A fade on `fast`, in and out. It doesn't move, and typing works from the first frame |
| Often: hover, switching tabs, selecting rows | `fast`. On hover a card lifts, a row gets a plate, a solid button changes colour (section 4). A small indicator may slide |
| Sometimes: dialog, sheet, menu, toast | A normal entry and exit |
| Rarely: first run, success, a page that introduces something | Room for one moment with character |

Move the smallest thing that tells the story: the icon, not its button; the indicator, not the row.

## 3. Design both directions

Go element by element, and fill in this table before writing code. An empty cell is a hard cut, and someone will see it.

| Element | Arrives | Leaves | Interrupted halfway |
| --- | --- | --- | --- |

- **Leaving** is short and does not stagger: a fade on `fast`. Get out of the way.
- **Arriving** fades in with a small move (about 4px up), or grows: a menu from 0.95, a dialog from 0.98. Never from `scale(0)`. Groups may stagger 30 to 60ms, capped, so
  the last one doesn't wait.
- **Overlap them.** The old view stays as a layer while the new one comes in. An empty frame between two views reads as loading.
- **One text for another** (a label, a number, Save to Saved): the old one goes first, the new one follows, both through a small blur (about 2px) so the change reads as
  one. Two texts are never readable on top of each other.
- **An item taken out of a list or row gives up its room at once.** Its neighbours close up while it fades, not after; waiting reads as two steps. In Motion: `AnimatePresence mode="popLayout"`, `layout="position"` on
  the items, a positioned parent, and a `ref` passed on by an item that is your own component.
- **Back is the same path reversed.** A panel from the right leaves to the right; a detail shrinks into the row it came from. Something that
  travels back takes `normal`, not `fast`; only what fades on the spot is `fast`.
- **From its trigger.** A menu or popover grows from the button that opened it (`transform-origin`; Base UI gives `var(--transform-origin)`). A dialog
  grows from its centre.
- **Nothing is cut off on the way.** When a card grows into a panel, the words and the picture that travel with it stay inside its edge in every frame.
  Look at a few frames of the first 200ms: a name that loses its first letter there is a fault.
- **A panel, then its content.** The panel slides in, and its content follows from about halfway, one group after another (8px up, 60ms apart, capped). It all leaves
  together with the panel. Text that someone has to read or type in at once doesn't wait.

## 4. Values

If the project has motion tokens, match these roles to them and use its values. If it has none, define these once, under these names, and use no others.

| For | Duration | Curve |
| --- | --- | --- |
| Colour, opacity, press, exits | `fast` 150ms | `standard` `cubic-bezier(0.2, 0, 0, 1)` |
| Menu, popover, small entry | `normal` 250ms | `standard` |
| Dialog, sheet, large panel | `overlay` 450ms | `overlay` `cubic-bezier(0.22, 1, 0.36, 1)` |
| A large change people watch | `slow` 500ms | `emphasized` `cubic-bezier(0.3, 0, 0, 1)` |
| Progress, a constant loop | its own | `linear` |

| Spring | `visualDuration`, `bounce` | For |
| --- | --- | --- |
| `snappy` | 0.25, 0 | A toggle thumb, a segment indicator, the hover plate of a list |
| `springy` | 0.25, 0.25 | A nav indicator |
| `smooth` | 0.45, 0 | A panel, a layout change, a released drag |
| `bouncy` | 0.45, 0.2 | A playful arrival. Rare |

- Never `ease-in`: it is slowest at the moment people are watching.
- If it feels stiff, the curve is usually too weak or the exit is missing; try those before a longer duration.
- Press feedback is `scale(0.97)`.
- A card that can be opened lifts 4px on hover and on keyboard focus, with a soft shadow, and settles to 2px while pressed. Keep the hover area still and lift what is inside it, or the lower edge flickers under the pointer.

- Rows, menu items and quiet (ghost) buttons get a hover plate: a soft fill behind the content, 4px inside the edges, that fades in on `fast` while it grows from 0.96 on `normal`. What
  lies on it stays still, and keyboard focus shows it too. The plate
  replaces the component's own hover fill or underline; under reduced motion it only fades.
- **A list of the same kind of thing (a sidebar, a menu, a row of tabs) shares one hover plate, and it follows the pointer.** It appears in place on the first item the pointer meets, travels to the next one on `snappy` while its size changes to fit, and fades where it is when the pointer leaves the list. Coming back, it appears on the new item and never flies in from the old one. A change of direction continues from where the plate is. The selected item keeps its own fill, which stays put. A button on its own keeps its own plate. Under reduced motion the plate changes place at once.

## 5. Build it so it can't break

- **Anything a person can reverse or repeat** uses a transition or a spring, because those continue from where they are. `@keyframes` start over, so they
  are for loops and one-time entries.
- **CSS first.** Entries with `@starting-style` or the library's `[data-starting-style]`, exits with `[data-ending-style]` (Base UI). A native `<dialog>` or popover leaves with `transition-behavior: allow-discrete` on `display` and `overlay`; where `overlay`
  isn't supported, fade first and call `close()` on a timer. Use Motion (`motion/react`) for what CSS can't
  do: shared elements, layout changes, springs, exits of things React has removed (`AnimatePresence`).
- **Animate `transform` and `opacity`.** Exceptions: `clip-path`, a measured height on an accordion, a small blur in a crossfade. Name the properties;
  `transition: all` picks up things nobody meant.
- **The state changes at the press,** and the movement follows it. Never ignore a press because something is still moving (`isAnimating`), and never wait for an animation before the next step.
- **Closed is gone.** What stays in the page after closing gets `visibility: hidden`, or it can still be pressed and tabbed to. Put `visibility` in the transition too, for as long as the fade, or the exit is cut off. The overlay stops taking presses (`pointer-events: none`) the moment closing starts, not when it ends.
- **A leftover `transform` on a parent** makes `position: fixed` inside it stick to that parent. An entry with `@keyframes` uses `backwards`, not `forwards` or `both`.
- **The first tooltip waits, the next one doesn't.** Moving along a toolbar shows each at once and without movement (Base UI: `Tooltip.Provider`, `data-instant`).
- **New data is not an entry.** A list that refreshes doesn't play its arrival again.
- **Taking a movement out** takes its hidden start (`opacity: 0`), its timers and its waiting code with it.
- **Don't let the page jump.** Reserve the space, and keep `layout` animations away from text that reflows.
- **Hover motion** goes inside `@media (hover: hover) and (pointer: fine)`, or a tap on a phone leaves the card lifted.
- **Reduced motion:** movement goes to 0, loops stop or slow down, a whole view changes at once, and small fades and colours stay on `fast`. Check both CSS and
  JavaScript: a media query doesn't reach a spring written in code. End a
  phase on a timer, not on `animationend`, which never comes when nothing plays.
- **Dragging, swiping, sheets:** read [references/drag.md](references/drag.md). **It stutters:** [references/slow.md](references/slow.md).

## 6. Look at it, then call it done

Record it, or take frames every 50ms or so, and look at them. One screenshot of each end proves nothing.

- [ ] Forward and back, and no frame where the container is empty or something pops
- [ ] Turned back early (about 30%) and late (about 70%), by pointer and with Escape, and triggered five times fast: it continues from where it is, nothing stuck
- [ ] After closing: what was under it can be pressed, and Tab doesn't land in it
- [ ] With reduced motion on: everything still arrives
- [ ] Something taken out of the middle of a list: no gap that waits
- [ ] In light and dark, at phone width, and with the longest real content
- [ ] No value that isn't a token, in a project that has them
- [ ] Every row of the table in section 3 is filled

Say which of these you could not run. In a review, report what you saw as a table: where, what happens, what it should do.

## Sources

The values and the two-way rule come from the Atom63 design system. Ideas reworded from [emilkowalski/skills](https://github.com/emilkowalski/skills) by Emil Kowalski (MIT): how often, origin, interruption,
removed items, drag, stutter. The shape of this file follows [thecuvii/skills](https://github.com/thecuvii/skills) by cuvii (MIT). Licences and what was taken from where: [THIRD_PARTY_NOTICES.md](https://github.com/atom63/atom63-tips/blob/main/skills/THIRD_PARTY_NOTICES.md).
