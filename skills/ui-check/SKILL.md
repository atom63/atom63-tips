---
name: ui-check
description: "Check an interface before the user sees it, or review one on request: use it, measure it, read its code, then one reviewer who didn't build it. Use when a change alters what a person sees or does on screen, before showing it or asking for a merge; when the user says 检查一下界面, 审一下界面代码, visual QA, 走查 or 没对齐, or asks why something wasn't caught. It reports and fixes misses, never redesigns: that is ui-visual. Not for copy-only, docs-only or backend changes."
---

# ui-check

**House rules:** if `~/.agents/house-rules/ui-check.md` exists, read it before the rest. It holds the user's own additions, and wins over this file.

What can be found without the user's eye is found before the user looks.

| You are | Do |
| --- | --- |
| about to show your own change | Steps 1 to 5. Fix what you find, inside the change |
| asked to review | Steps 1 to 3 and 5. Report only, unless asked to fix. Step 4 if the look matters |
| the one reviewer of step 4 | Steps 1 to 3 and 5. Report only, and start nobody else |
| making a small change (one value, one word) | Look at that spot and its other states. No reviewer, no report |

Where rules disagree: the user's words, the project's design system, then this skill. What the user has approved is not a finding.

## 1. Know what was asked

Write down the user's words, each request in them, and the screen's job in one line. A tidy screen that misses a request fails.
Take the "before" shots now, if there is a before.

## 2. Use it, don't only look at it

Start with what usually breaks, in this order, and stop to fix what blocks the job:

1. **The whole path,** from where a person arrives to the result and back: mouse, then keyboard only, then touch at 390 px.
2. **The states that open:** menu, dialog, selected, busy, empty, error, done. Most misses are in a state, not in the
   first view.
3. **Real content at its worst:** the longest name, none, one, hundreds, Chinese and English together, a missing picture. Values to try: [references/worst-case.md](references/worst-case.md).
4. **Widths and themes:** 360, 390, 768, 1280 and the widths between, where a layout breaks; light, dark and each theme it ships; text at 200%.
5. **A bad day:** slow, offline, sent twice, refreshed halfway. If anything loads late, record what jumps: [references/late.md](references/late.md).
6. **The neighbours:** other screens that use the part you changed.

**Point at everything that can be clicked.** One that looks the same under the pointer is a finding, unless it is the place you are at. A script lists them: [references/pointer.md](references/pointer.md).

Movement is judged by playing it, both ways and interrupted, not from a still.

## 3. Measure

People see near misses at once: two edges 4px apart are a mistake, 40px apart are a layout.

- Run the project's own visual checks where it has them. A script in the browser (Playwright, `getBoundingClientRect`) settles an argument about a few pixels; open the menu or dialog first.
- **Enlarge crops** to 2x and 3x, in light and dark, and look for: content off the shared edge, an icon off the middle, buttons too close to each
  other, cut text, lines too tight, a dialog off the middle of its window, more room inside a part than around it.
- **By eye:** a nested corner that doesn't follow the one around it, borders and shadows that don't read as one system, one word alone on a heading's last line, a gap that
  changes between states, two things with one job and different corners, and things that measure as centred but look off. The eye wins. How each should be: [precision.md](../ui-visual/references/precision.md) in `ui-visual`.
- Before measuring, wait until fonts, pictures and movement are done. Then check that you measured the right page: a 404 or an empty selection also reads as clean.
- **The code:** read the diff against [references/code.md](references/code.md).

Lint, types and a clean report don't mean the design is right.

## 4. A second pair of eyes

Whoever built a screen reads it knowing what it means. So anything that isn't small gets one reviewer who took no part in it: a new agent, or a person. Without either, leave it a while, then go through it
from the user's words again, and say that nobody else looked.

- **Give them** the user's words, one line on what the screen is for, a page they can open (or the shots, states included), and the diff. Not your reasons, and not what you think of it.
- **Ask for** requests that were missed, and what a person would notice or get stuck on. They open the menus and dialogs themselves. Findings as in step 5, no scores.
- Look at each finding yourself. Right: fix it. Wrong: leave it, and say why in one line.
- Their pass is not approval. The look is the user's to judge.
- Keep one line in the pull request: how many they found, how many were right, and later what the user still sent back.

No scoring of stills: we tried a reviewer that only scored screenshots, and where we could compare it with a person's verdict it caught nothing and passed a dialog in the wrong place.

## 5. Findings

**Prove it or drop it.** A finding has a place (`file:line`, or the crop), what a person runs into, the value measured, and the fix. Make it happen once more before
you write it down. If the page can't be opened, a finding from the code alone counts, with `file:line` and marked unverified. One cause is one finding. Problems that were there before the change go in their own short list.

| Level | Means | Then |
| --- | --- | --- |
| Blocks | A request missed, the job can't be done, data lost, no way in by keyboard or touch, text that can't be read | Fix before the user sees it |
| Fix | A person would notice: off an edge, a missing gap, a state with no view, movement one way only | Fix now, if it is inside the change |
| Note | Nobody would notice, or it is taste | At most three, as statements. Taste: one question to the user, with what you would do |

Don't report: light field borders where the project chose them (under 3:1 is a finding where it has to meet WCAG), what a tool already enforces, another way you would have drawn it. Nothing found is a
real result; don't invent small things to look thorough.

After a fix, look at that spot again in its other states, widths and themes. Two rounds, then it goes to the user with what is left.

**Tell the user,** in their language, short: what is still wrong, the biggest first; then what was fixed, in one line; then what you didn't check (real phone, Safari,
screen reader). Say what you looked at it in: an emulated phone is not a phone. Show the shots of the states, not only the first view. Never write "checked" for something you didn't run.

**When the user finds something you missed,** fix it, then ask why this check passed it, and propose the cheapest thing that would have caught it: a lint rule, a test, a
line in the project's `AGENTS.md`, and only then a line here.

## Sources

Ideas reworded from [thecuvii/skills](https://github.com/thecuvii/skills) by cuvii (MIT), `code-review` (prove every finding, leave old problems apart), [impeccable](https://github.com/pbakaus/impeccable) by Paul Bakaus (Apache 2.0), `audit`, `critique` and `polish` (what to try,
the order of fixing), [emilkowalski/skills](https://github.com/emilkowalski/skills) by Emil Kowalski (MIT), `break-ui` and `fix-layout-shift` (worst data, late content), and [gwevans/skills](https://github.com/gwevans/skills) by Grant Evans (MIT). Licences and what was taken from where: [THIRD_PARTY_NOTICES.md](https://github.com/atom63/atom63-tips/blob/main/skills/THIRD_PARTY_NOTICES.md).
