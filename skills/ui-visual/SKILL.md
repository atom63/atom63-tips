---
name: ui-visual
description: "How an interface looks and is put together: what the screen is for, what comes first (主次), grouping, spacing, type, colour, phone and desktop. Use when making, redesigning or judging the design of a page, app screen, dashboard, landing page or component (做个页面, 改界面, 重新设计, 这个页面不好看, 排版, 间距, 字体, 配色), or when the user wants directions to choose from (给我几个方向). How it behaves (flow, buttons, forms, states) is ui-interaction, and a new screen needs both; movement is ui-motion."
---

# UI visual

**House rules:** if `~/.agents/house-rules/ui-visual.md` exists, read it before the rest. It holds the user's own additions, and wins over this file.

A screen is right when someone sees in two seconds what it is, what matters, and what to do. That comes from order, grouping and size, in that
sequence. Colour and detail come after, and can't rescue it.

## 1. Before drawing

1. **Name the screen's job in one line:** who opens it, and what they came to find out or do. The first thing on the screen answers that.
2. **Read what is settled:** `AGENTS.md` or `CLAUDE.md`, `DESIGN.md`, tokens, two neighbouring screens, and any notes the user keeps on their taste. What the product already looks
   like stays, unless the user asked for a new look.
3. **With a design system:** start from its closest template and existing components, and use its values where they differ from this file. Name a missing piece as a gap; don't invent a local value.
4. **List the real content,** with its longest and its emptiest case. Never invent numbers, names, quotes or features; mark what is missing.

**A native iOS screen:** order, grouping and words as here; sizes, navigation and safe areas are the system's.
**If the look isn't settled,** or the user asks for directions, read [references/directions.md](references/directions.md) and let them pick from rendered frames before you build.
**A part or flow nobody here has solved yet,** or the user asks how good products do it: read [references/research.md](references/research.md) first.
**A board, list, dashboard, editor or settings page:** read [references/tool.md](references/tool.md) too.
**A landing page, launch page or portfolio page:** read [references/landing.md](references/landing.md) too.
**Chinese or mixed text on the screen:** read [references/chinese.md](references/chinese.md).
**Before you call any screen done:** read [references/precision.md](references/precision.md) for optical alignment, spacing and corners.

## 2. Order and size

- Write the order down: first, second, the rest. What a person acts on comes before what only looks impressive.
- Give the first thing its full size and contrast. Agents usually go too light here.
- Make the steps visible. Two neighbouring levels differ in size or in weight and tone; 14px next to 15px is not a level. Four to six sizes are enough for a screen.
- Names stand out from their details in weight, not only in size. In a list, the name is what people look for.
- One main action per view. Others are quieter: an outline, or a ghost button.
- Blur your eyes at the screenshot. If the first thing isn't first, change size and position before touching colour.

## 3. Grouping and space

Space says what belongs together: the closer two things are related, the smaller the gap. Five steps, and nothing between them, with one exception: a heading further down a page.

| Step | px | Between |
| --- | --- | --- |
| `tight` | 4 | A label and its value, an icon and its text |
| `item` | 8 | A label and its control, items in a row |
| `group` | 16 | A heading and its content, rows, fields |
| `section` | 24 | Sections and blocks |
| `inset` | 16 | The padding of a panel or card |

Around a region of a web page: 32, 64, 80, 128 or 160 on a desktop, at most 96 on a phone. One step per page; the first and last region may be larger.

- Try space first, then a line, then a box. One edge per element: a border, a fill or a shadow. No card inside a card.
- A heading further down a page has 40px above it and 16 below, so it clearly belongs to what follows. 40 is `group` and `section` together (`calc()`).
- Everything in a column shares one start edge, icons included. Check it on an enlarged crop.
- **Under a heading, the words of a menu or list start where the heading starts.** A row has padding for its plate, and agents line up the plate, so the words end up 12px to the right. Pull the row out by
  its own padding (`margin-inline: -12px; padding-inline: 12px`) and compare the left edge of both texts: they are equal.
- People see ink, not boxes: two text rows 16px apart read as about 26. Correct by whole 4px steps.
- One corner for each role (all dialogs, all menus, all controls); a nested corner is the outer one minus the gap ([precision](references/precision.md)).
- The same gap in every state. This is where gaps go missing. Check open, selected, empty and error.

## 4. Type and colour

- One family is usually enough. On the web: interface text 13 to 15px, reading text 15 to 17px at 1.5 line height and 45 to 75 characters a line, titles 20 to 40px on a tool page, larger on a landing page, at 1.05 to 1.25.
- `text-wrap: balance` on headings, `pretty` on paragraphs, `tabular-nums` on numbers that line up or change.
- One neutral ramp and three text levels: main, secondary, quiet. All of them readable: 4.5:1, or 3:1 from 24px.
- On a coloured surface, quiet text is a tint of that colour, not grey. Over a picture, text gets its own ground (a scrim or a plain area) that holds for any picture.
- Dark is composed, not inverted: higher layers are lighter, edges come from light and not from shadow.
- The accent marks one or two things in a view. Selection is neutral: a quiet fill and a stronger label, with no coloured stripe down the side of a row, a card or a notice. Red, green and amber only mean status, and never on their own.
- Levels that touch need a visible step between them, in light and in dark: a tab and the bar behind it, a menu and the page.
- A heading says what the thing is, plainly. No label above it repeating the same idea.

## 5. Every width and every amount

- Lay a component out by its own width (container queries), the page by the viewport. Grid columns are `minmax(0, 1fr)`, so long text can't push them out.
- On a phone, decide what comes first again: what people came to see is on the first screen, and a form they need now and then opens from a button. Side padding is 16px; a wide table becomes rows or scrolls inside itself; the page never scrolls sideways.
- Try the longest name, one item, none, and hundreds. Say "6 of 128" where only some are shown.
- Break where the content stops fitting: add up the smallest widths of the columns, and fold the outer one (a side panel) first.
- Use logical sides (`padding-inline-start`). Text that scales with the window keeps a `rem` part, so zoom to 200% still works.
- Reserve the room of pictures and late content (`aspect-ratio`, `width` and `height`), so nothing shifts. What opens over the page is not cut off by a parent's `overflow: hidden`.
- Long pages to read: the reader sees where they are and what comes next.

## 6. Look, fix, then call it done

Build the whole screen roughly first, then look at the render and correct it. Two rounds at most, unless the user gave more time.

- [ ] The blurred screenshot still shows first, second and the groups; nothing is said twice
- [ ] Every gap is a step (or the 40 above a heading), and the start edges line up on a 2x crop
- [ ] Icons look centred, things with one job share one corner, nested corners follow the one around them
- [ ] 360, 768 and 1440 wide, light and dark where both exist
- [ ] Longest, empty and many
- [ ] Everything that was there before is still there, or named as removed
- [ ] Nothing extra: each element is information, an action, a state, or the one thing that gives the page its character

Controls, errors and wording: `ui-interaction`. Then `ui-check`. Say what you didn't look at.

## Sources

Spacing, type, colour and surface rules from the Atom63 design system. Ideas reworded from [thecuvii/skills](https://github.com/thecuvii/skills) by cuvii (MIT), `typography`, and [impeccable](https://github.com/pbakaus/impeccable) by Paul Bakaus (Apache 2.0). Researching first: [emilkowalski/skills](https://github.com/emilkowalski/skills) by Emil Kowalski (MIT), `ui-research`. Nested corners and icon slots are
also in [heydamir/unslop](https://github.com/heydamir/unslop) by Damir Sokolovsky ([CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)), changed here. Licences and what was taken from where: [THIRD_PARTY_NOTICES.md](https://github.com/atom63/atom63-tips/blob/main/skills/THIRD_PARTY_NOTICES.md).
