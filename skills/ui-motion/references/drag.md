# Dragging, swiping, sheets

First look for a component: the project's own sheet or drawer, or Base UI's Drawer. Build your own only for something they don't cover.

**While the finger is down, the element is the finger.** Its position follows one to one, with no easing, duration or spring. Write `transform` on the
element itself (or a motion value), not React state, and not a CSS variable on a parent, which recalculates every child.

- **It doesn't jump when grabbed.** Start from where it is on the screen now, also in the middle of a movement, and keep the distance between the finger and the edge it grabbed.
- **Decide the direction after about 10px,** then keep to it: a sideways swipe or a scroll, not both.

**When it lifts, physics finishes.** Use the `smooth` spring and start it at the speed of the drag, so a flick and a slow drop land differently.

- **Dismiss on distance or on speed.** About 40% of the way, or a quick flick in that direction. A flick back always cancels. Take the speed from the last moves, not the whole drag, and count it as 0 when the finger rested for 50ms before lifting. Motion's `info.velocity` is an average over 100ms, so a flick back can still read as forward.
- **Edges resist.** Past the limit it follows at a fraction of the distance, not a hard stop.
- **Catch it mid-flight.** Pressing during the settle picks it up where it is.
- **`pointercancel` is not a release.** The browser took over, usually to scroll. Go back to rest. Motion calls `onDragEnd` for it too: look at `event.type`.
- **Several resting places:** go to the one nearest to where the speed would carry it, not nearest to the finger.
- Capture the pointer once the drag starts, ignore a second finger, and set `touch-action` so the page doesn't scroll with it.
- A dismissed element leaves the screen, not only its box. Fade the overlay with the distance.
- Everything a drag does also has a button and a key: Escape closes, arrows move.

**Base UI's Drawer** does most of this. Turn its transition off while `data-swiping` is there, and put `data-base-ui-swipe-ignore` on a slider inside it; on a sideways carousel give it the value `x`, so that a swipe down still closes the sheet.

**Hold to confirm:** the fill is linear, a timer decides when it is done (not the end of the transition), and lifting or sliding off runs it back quickly. On touch `pointerleave` doesn't come while the finger is down: check in `pointermove` that it is still inside. It needs another way in by keyboard.

Try it on a real phone, or say that you didn't.
