# A screen people work in

A board, list, dashboard, editor or settings page is opened many times a day, so what counts is the next step, not the first impression.
How people move through it (next, back, filters, new data) is [flow.md](../../ui-interaction/references/flow.md) in `ui-interaction`: read that too.

**What leads**
- What waits for the person's decision leads the home screen; what runs by itself comes after, then what is done.
- One solid button, the decision itself. Steps that prepare it are outlines; what is needed now and then sits in a More menu.
- Put everything one decision needs in one view. Nobody should have to remember a value from the last screen.
- Say a thing once: no second heading, status or progress for what the screen already shows.

**Lists, cards, tables**
- A card says only what is still missing ("Cover image left"), not every step that is done.
- Plain text for a sentence; a badge holds one or two words. One notice, above the thing it is about.
- Cards to compare have equal heights, with their buttons on one line. Finished pictures may keep their own proportions.
- Tables: text starts left, numbers end right with the same decimals, the unit in the header. The header and the name column stay while scrolling. Sort by what people look for.

**On a phone**
- A picture keeps one fixed proportion for its kind (16:9, 1:1, 4:5), the same in the whole list and at every width; its height follows from that and is never a share of the
  screen. If that pushes the words or the main action off the first screen, take a flatter proportion, or a small picture beside the
  words. It opens whole on tap, and the crop keeps the subject in view.
- The main action sits at the bottom, within reach of the thumb; a message never covers it.
- A bottom bar adds `env(safe-area-inset-bottom)`, which is 0 without `viewport-fit=cover` in the viewport tag. Full height is `100dvh`, but on iOS that doesn't shrink for the
  keyboard: a bar that must sit above it follows `visualViewport`. The focused field stays visible.

Changing one part of such a screen? Keep its neighbours as they are, and name what else you would change.
