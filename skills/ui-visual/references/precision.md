# Precision: alignment, spacing, corners

Nobody should have to ask for this polish. Build it in; `ui-check` measures it afterwards.

A good component library already does most of this. Use its parts as they are, and apply the rest to what you draw yourself.

**The test for all three:** people see near misses. Two edges 4px apart are a mistake, 40px apart are a layout. So make two things the same, or clearly different.

## Optical alignment

Numbers first, then the eye. Line up what is seen, the ink, not the box around it.

| What looks off | Why | Fix |
| --- | --- | --- |
| A ghost or icon button at a container's edge looks pushed in | Its own padding | Pull it out by that padding, so the icon stands on the edge. A button or tab row with a plate that is always visible lines up by the plate |
| A text button, tab, link or list row looks pushed in under a heading | Its hit target or hover plate has padding, and that padding was lined up instead of the words | The words stand on the page's line; the padding hangs outside it: `margin-inline: calc(-1 * <its padding>)`. The target stays as large, the plate shows only on hover. Keep 4px to the screen's edge, and check that no parent cuts it off |
| An icon beside two lines of text floats between them | It is centred on the block | Centre it on the first line: a slot one line tall (`1lh`) |
| A play triangle or a send arrow looks off in its circle | Its weight is on one side | Centre the shape's weight, not its box: about 1 to 2px at 24px, towards the point. Fix it in the icon, once |
| An icon or a label in a pill | The curve eats the corner | Icon: the same distance to the end as to the top, (height − icon) ÷ 2. Label: a little more room than in a square button |
| Small text beside big text | Two sizes, centred | On one baseline |
| Numbers in a column | Digits of different widths | End-aligned, `tabular-nums`, the unit in the same place |
| A title in large type starts right of the text under it | The space inside the first letter | Leave it below 40px. From 40px, pull it out until the strokes line up |

One alignment per section. Icons in a list sit in a slot of one width, so every label starts on the same line.

A nudge inside an icon may be 1 or 2px. A correction between boxes is a whole 4px step, with the reason in a comment. Two exceptions from the table: a button's own padding, and the first letter of a large title.

## Spacing

The steps are in `ui-visual`'s `SKILL.md`, section 3. What goes wrong after picking them:

- **Inside is smaller than outside.** The room around a group is larger than the room in it. Plates 8px apart with 13px inside them read as one strip.
- **Same role, same gap,** on every screen and in every state. Compare with the neighbours, not only with the scale: a legal value can still be the wrong one.
- **Padding looks equal when the ink is equal.** Text brings 4 to 6px of its own above and below, so equal numbers look heavier at the top and bottom. Correct by a whole step.
- **One owner for each gap:** the parent's `gap`. Margins on the children go missing when one of them is hidden; that is how gaps get lost between states.
- **The page margin is one line.** Title, toolbar, list and footer stand on it, on a phone too.

## Corners

- **By role, not by taste.** Everything with one job has one corner: all dialogs the same, all menus the same, all controls the same. Two valid tokens for one job is
  drift, and lint can't see it.
- **Larger things carry larger corners:** a badge less than a button, a button less than a dialog.
- **Nested: inner = outer − the gap between them.** A 14px panel with 4px padding holds 10px items. When the gap is as large as the corner or larger, keep a small corner, never rounder than the
  box around it: `max(calc(outer - gap), min(outer, 4px))`, with your smallest radius in place of 4px.
- **That is for parts that lie close to the corner.** A button in the middle of a card keeps its control corner, and a part matches its siblings before its container.
- **Round means round:** a circle or pill only where the shape says so (avatar, switch, dot, a button the product draws that way), not on everything.
- Outline, focus ring, hover plate and shadow follow the corner of what they surround. A ring outside is larger by its offset.
- Every value comes from the radius scale, so a sharper or rounder theme moves them together.

The same goes for what sits on the corners: one border weight, one shadow for each height, one stroke width in the icons.

## Look

Crop to 2x and 3x, light and dark, at a phone and a desktop width. Draw one vertical line through the start edges. Hold each corner against the one around it. When the
number says centred and the eye says no, the eye wins.

Nested corners and icon slots are also in [heydamir/unslop](https://github.com/heydamir/unslop) by Damir Sokolovsky ([CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)), changed here.
