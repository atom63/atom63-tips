---
name: ui-interaction
description: "How an interface behaves and what it says: the flow from one step or screen to the next, buttons, links, forms, menus, dialogs, focus, keyboard, touch, loading, empty and error states, and the words on them. Use when building or fixing anything a person clicks, types in or waits for (流程, 返回, 按钮, 表单, 弹窗, 报错, 空状态, loading, 按钮文案), or when a control is hard to hit, loses focus, jumps or shows a vague error. Not for how a screen is arranged (ui-visual) or movement (ui-motion)."
---

# UI interaction

**House rules:** if `~/.agents/house-rules/ui-interaction.md` exists, read it before the rest. It holds the user's own additions, and wins over this file.

A control does what it looks like it does, for a mouse, a thumb and a keyboard, and says what happens next. Most broken ones look fine in a screenshot, so
this is finished by using it, not by looking at it.

**More than one screen, or a list people work through:** read [references/flow.md](references/flow.md) first.

## 1. Take the right part

- Use the project's own component, and its rules where they differ from this file; the library under it usually owns focus, Escape and arrow keys. Without one, a headless library such as Base UI, then `<dialog>`, with an exit (`ui-motion`).
- Goes somewhere: a link, even when it looks like a button. Does something here: `<button type="button">`. Sends a form: `type="submit"` inside a `<form>`.
- Takes effect at once: a switch. Counts only after saving: a checkbox. Don't mix the two on one screen: a switch next to a Save button leaves people guessing.
- A native select drawn your own way keeps its arrow inside the same 12px as the other fields.
- A clickable `<div>` has no focus, no Enter and no name. Replace it.

## 2. States

Write them down before building. A missing one is where it breaks.

| State | It shows |
| --- | --- |
| Hover | **Everything that can be clicked answers the pointer:** a plate behind a row, menu item, tab, chip, icon or quiet button; a change of colour on a solid button; a stronger border on a field or select; a card that opens lifts 4px (`ui-motion`); a link in a line of text changes its ink and underline. The place you are already at may stay still, and what can't be clicked never answers. Only under `@media (hover: hover)` |
| Focus | Only for the keyboard: an `outline` on `:focus-visible`, 2px wide and 2px clear of the edge. Never removed without a replacement |
| Pressed | A small response, no change of size around it |
| Selected | Stays, and doesn't look like hover |
| Disabled | Readable, with the reason nearby. When something is missing or wrong, leave it on and explain after the press |
| Loading | A button keeps its width and focus and shows only a spinner (its words, "Saving", are for screen readers), and ignores a second press (`aria-disabled`; native `disabled` drops the focus). Content loading the first time is a skeleton in the shape of what comes, everywhere the same way; loading again keeps the old content. Nothing around it moves (below) |
| Long work | What is happening and how far, from real counts; no count, no percentage. It goes on when they leave, and can be stopped |
| Empty | What goes here and the one action that fills it. Nothing yet, all done, nothing found (offer to clear the filter), not allowed and failed to load are five different messages |
| Not allowed | The content stays readable; say who can change it. Leave out the actions they may not do |
| Offline | What they have stays, marked with its time; changes wait and are sent later, or say that they can't |
| Error | What is wrong and what to do, next to the thing |
| Part done | Both counts, and retry only for the rest: "9 photos uploaded, 3 failed", "Retry 3" |

**While data loads, the frame stands still.** The bar, the menu, the title, tabs, filters and column headings are there in the first frame, at their final size and place. Only the data is missing, and each piece of it has a placeholder that holds its room:

- The small ones are forgotten most: a name and photo in the bar, a count in the menu or on a tab, a figure, a button that depends on who is signed in.
- The placeholder is the real component without its data, with the same line height, padding and column widths (`table-layout: fixed`). A separate drawing of it drifts.
- As many rows as usually come. The area keeps its height while it filters, and when it is empty or failed.
- What may not come at all (a notice, a banner) lies over the page or goes where it pushes nothing down.
- Going to another page keeps the frame mounted. `scrollbar-gutter: stable` on what scrolls, or the page jumps sideways when it gets short.
- A spinner in the middle of an empty page is not a loading state.
- **The first frame is already the right one.** Who is signed in, whether the sidebar is folded, the theme and the phone or desktop layout are known before the first paint (a cookie, CSS), not corrected after it.

Something jumps and you don't see why: [references/still.md](references/still.md) goes from what people see to the cause and the fix.

Nothing moves when a state changes: same border width, same font weight, and every field keeps one line
(`min-height: 1lh`) for its help or its message, 4px under the field and 16px above the next label. A message shown on leaving a field fits that one line at 375px, or the
button moves away from under the click; a longer one waits for the submit. Numbers that change use `tabular-nums`. A control that isn't needed yet isn't
shown.

## 3. Hit it, reach it

- At least 44 by 44px on touch, 24 on a dense desktop bar. Grow the area, not the icon, and don't let two areas overlap.
- The label, the gap and the box are one target. No dead strip between menu rows.
- What appears on hover also appears on focus, and has a way in on touch.
- Opening a dialog moves focus into it; closing gives it back to what opened it. Escape closes the top thing only. On a phone, don't open the keyboard by itself.
- A `<label for>` on every field; its message tied with `aria-describedby`, and `aria-invalid` while it is wrong. A result that appears away from the focus is announced (`role="status"`).
- One `h1`, headings in order, `<main>` and `<nav>`, and `alt` that says what a picture tells (empty when it only decorates).
- Scrolling inside a sheet or menu doesn't move the page behind it (`overscroll-behavior: contain`). Where pulling down would reload and lose work (an editor, a board you drag on), set
  `overscroll-behavior-y: none` on `html, body`; elsewhere leave the browser's own. Safari on iOS may reload anyway, so a saved draft is what protects the work.
- On touch only the area grows; the control looks the same size. Arrow keys in tabs select at once.
- Something used all day gets shortcuts, shown in its tooltip or menu, and a way to act on several at once. A single letter never fires while typing.
- A web page used like an app on a phone (edges, height, taps, keyboard): [references/phone.md](references/phone.md).
- An icon on its own has a name for what it does (`aria-label="Delete folder"`), not for what it pictures.

## 4. Forms

- A label that stays visible. The placeholder is only an example of the format.
- The right keyboard and autofill: `type="email"`, `inputmode="numeric"` with `autocomplete="one-time-code"`, `inputmode="decimal"` for money. A code or card number is text, not `type="number"`.
- A field's border may be light, as in shadcn/ui. That is a choice, and below the 3:1 that WCAG asks of a control's edge: where the product has to meet WCAG, make it 3:1. Either way the label and the place show that it is a field, and text stays at 4.5:1.
- Field text at 16px on touch, or iOS zooms the page.
- On a phone the keyboard covers the lower half. The button that sends, or the message about what is wrong, still has to be reachable with it open: give the page (in a sheet, the sheet's content) enough room to scroll.
  `visualViewport` says what is really visible. Bring the button into view when the keyboard opens and again when an error appears, and never while the person scrolls.
- Accept what people paste, then clean it up. Don't block keys.
- Check when they leave the field or submit. Once it is wrong, check on every key, so the message goes as soon as it is right.
- Enter sends a one-line form; in a text box Enter is a new line and ⌘/Ctrl+Enter sends (a chat box may turn that around). Enter that picks Chinese characters sends nothing: ignore it when `event.isComposing || event.keyCode === 229` (Safari needs the second).
- Two to five choices are shown (radio or segmented control); more go in a select, many in a searchable one.
- A long form keeps a draft through a reload, back and a lost connection.
- On submit, go to the first wrong field. A failure of the whole form is said beside the button, not under the last field. Keep everything they typed, also when the request fails.
- While it is sending, closing the form either waits or says that it was cancelled. Never silently drop it.
- Ask the server late and ignore answers to older text.

## 5. Undo or ask

- **Can be undone:** do it at once, and say so in a message at the bottom with Undo: "Deleted 'Reading notes'". It stays at least 5 seconds, longer
  while the pointer or the focus is on it, and covers neither the content nor a bottom bar. Several in a row share one message ("3 deleted", "Undo all"), so each one can
  still be undone. A double click must not hit the next row that moved up.
- **Gone for good, or others will see it:** ask first. The title names the thing ("Delete 'Reading notes'?"), the body says what is lost with the count, and both buttons say what they do
  ("Keep folder", "Delete folder"), not Cancel and OK.
- **Changed at once, then refused:** put it back, keep what they typed and say so there. If someone else changed it meanwhile, show both; don't overwrite quietly.

**First time in the product:** one real example to act on, not a tour. What can be tried without an account is. A hint is shown once and can be skipped.

## 6. Words

- Open the handler first and name the control after what the code does. Deleting for good, removing from a list and archiving are three different words.
- A verb and its object: "Save changes". The same words all the way: "Save changes", "Saving", "Saved".
- One thing has one name in the whole product. Search before you invent one.
- An error is the fact and the next step: "February has 28 days this year. Pick another date." When the cause is unknown, say what failed and offer Retry. No "Something went wrong", no blame, no jokes.
- Dates, money and counts through `Intl`. A sentence with a value in it is one string, not glued pieces, and covers one and many.
- Short. Leave out what the screen already shows: "Success" beside a green tick, "List" under a heading.
- Every language says the same thing, each written naturally. Don't add a claim ("free", "instant") that the product's owner hasn't made.

## 7. Use it, then call it done

- [ ] The whole flow by keyboard, focus visible at every step
- [ ] At 375px with a finger's size of target
- [ ] On a real phone: every form with the keyboard open, and pulling down. A desktop browser's phone mode shows neither
- [ ] Submitted empty and twice quickly; delete double-clicked; and with a request that fails and one that takes 3 seconds
- [ ] Every state in section 2 seen once, and nothing jumped between them
- [ ] Reload, back and offline in the middle of it: nothing typed is lost
- [ ] Each button read on its own still says what it does

Say which you could not run. In a review, a table: where, what happens, what it should do; broken things before polish.

## Sources

Interaction states and accessibility rules from the Atom63 design system. Ideas reworded from [thecuvii/skills](https://github.com/thecuvii/skills) by cuvii (MIT), `controls` and `wording`, and [impeccable](https://github.com/pbakaus/impeccable) by Paul Bakaus (Apache 2.0), `harden` and `onboard`, and [emilkowalski/skills](https://github.com/emilkowalski/skills) by Emil Kowalski (MIT), `mobile-native` (phone) and `fix-layout-shift` (why it jumps). Licences and what was taken from where: [THIRD_PARTY_NOTICES.md](https://github.com/atom63/atom63-tips/blob/main/skills/THIRD_PARTY_NOTICES.md).
