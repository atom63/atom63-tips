# Dragging, swiping, sheets

First look for a component: the project's own sheet or drawer, or Base UI's Drawer. Build your own only for something they don't cover.

**While the finger is down, the element is the finger.** Its position follows one to one, with no easing, duration or spring. Write `transform` on the
element itself (or a motion value), not React state, and not a CSS variable on a parent, which recalculates every child.

**When it lifts, physics finishes.** Use the `smooth` spring and start it at the speed of the drag, so a flick and a slow drop land differently.

- **Dismiss on distance or on speed.** About 40% of the way, or a quick flick in that direction. A flick back always cancels. A finger that rested before lifting has no speed.
- **Edges resist.** Past the limit it follows at a fraction of the distance, not a hard stop.
- **Catch it mid-flight.** Pressing during the settle picks it up where it is.
- **`pointercancel` is not a release.** The browser took over, usually to scroll. Go back to rest.
- Capture the pointer once the drag starts, ignore a second finger, and set `touch-action` so the page doesn't scroll with it.
- A dismissed element leaves the screen, not only its box. Fade the overlay with the distance.
- Everything a drag does also has a button and a key: Escape closes, arrows move.

Try it on a real phone, or say that you didn't.
