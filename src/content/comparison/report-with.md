# Folders page: review

**Don't ship it yet.** One bug can delete articles when a person is trying to cancel. It is a small fix. The rest of the page does what the brief asks.

## Blocks

### 1. On touch, tapping outside the delete dialog also presses what is behind it

`page/index.html:444-448`

The dialog closes on `pointerdown`. By the time the finger lifts, the page underneath is live again and gets the click. A mouse doesn't do this, so it is easy to miss on a laptop.

What happened at 390 px with touch emulation:

| Dialog open for | Tap outside, over | Result |
| --- | --- | --- |
| A folder whose last delete failed | **Try again** in that folder's row | **The folder and its 2 articles are deleted.** The log shows a second `remove` call |
| "To read on the train" | Delete on "Long reads about cities and maps" | The dialog is back, now asking about the other folder |
| "Recipes" | Rename on a visible row | That row's rename form opens (9 of 9 tries, from a quick tap to 260 ms) |
| "To read on the train" | New folder | The add form opens |

**Fix:** close on `click` instead of `pointerdown`, still only when the point is outside the dialog's box. I tried this in the browser, without changing your file, on the New folder case: the dialog closed and nothing behind it was pressed. To keep a drag that starts inside the dialog from closing it, also check that the press began outside.

## Fix

### 2. The add form closes with a hard cut

`page/index.html:321`

It opens by sliding into view. On Cancel or after a successful add, the fields and buttons disappear at once, and an empty gap then closes over 180 ms. Measured: the box is still 174 px high when it already has nothing in it.

**Fix:** keep the form in place, unable to take input, while the height goes to 0, then remove it. Deleting a row already works this way (line 411).

## Notes

- **The delete button's label is cut off on very narrow screens** (`:48`, `nowrap`). At 280 px wide, "Delete folder and 2 articles" loses its end; longer counts need more room. It is fine at 320 px and up with the sample folders. A phone with the page zoomed far in can get this narrow. Let that button wrap.
- **Some emoji count as several characters** (`:212`). One family emoji counts as 7, so six of them are refused as too long. `Intl.Segmenter` counts what people see, if the real server counts the same way.
- **A save that never answers can't be left** (`:287-289`). Cancel and Escape do nothing while saving. With a call that never returned, the form was still stuck after 8 seconds. `api.js` always answers, so this matters only if the real server can hang; a time limit that leads to the existing error would cover it.

## What I checked

In Chromium, with the server sped up and its failures switched on by hand for most runs:

- **Works:** add, rename and delete; failed load, add and delete, each with a way to retry; a failed add keeps the typed name; duplicate names are refused, also in different capitals; names over 40 are refused; sending twice makes one call.
- **Keyboard:** the whole path works, and focus lands somewhere sensible after each step.
- **Layout:** no sideways scrolling at 320, 360, 390, 519, 520, 768 and 1280 px, in light and dark, with a 40-letter name; 400 folders with mixed Chinese and English names at 390 px; the empty state.

**Not checked:** a real phone, Safari, Firefox, a screen reader, a failed rename, reduced motion, and measured colour contrast. Finding 1 comes from touch emulation, so try it on a phone after the fix. Nobody else has reviewed the page.
