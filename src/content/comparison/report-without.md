# Folders page: review before shipping

**One thing to fix before you ship: on a touch screen, a tap outside the delete dialog also presses whatever is under it.** I found nothing else that should hold the page back.

## 1. Tapping outside the delete dialog presses the page behind it (fix first)

**What happens.** On a phone, tap Delete on a folder, then tap the dimmed page to back out. The dialog closes, and the same tap lands on the button underneath:

- Over another folder's Delete, a new dialog opens at once, now for **that other folder**. I opened it for "Long reads about cities and maps", tapped outside, and was asked to delete "Recipes" and its 31 articles.
- Over the same folder's Delete, the dialog comes straight back, so it seems impossible to dismiss.
- Over New folder, the add form opens.

**Why it matters.** The person was trying *not* to delete. The dialog that replaces the first looks almost the same, and deleting can't be undone. It still takes a press on the red button to lose anything.

**How sure.** It happened every time in Chromium with touch at 390 x 844, with taps held for 60, 150 and 250 ms. It did not happen with a mouse. I have not tried it on a real phone or in Safari.

**Cause.** `index.html` lines 444-448 close the dialog on `pointerdown`. The browser sends the click when the finger lifts, and by then the dialog no longer blocks the page. `preventDefault()` on `pointerdown` does not stop that click.

**Fix.** Close on `click` instead, if the press also started outside the dialog. Then tap outside over a Delete button to check it.

## 2. The red button is tight on the smallest phones (cosmetic, can wait)

At 320 px wide, "Delete folder and 31 articles" is 212 px of text in a 234 px button, so about 11 px is left each side instead of the intended 16. With 1,204 articles the text touches both edges. It is fine at 360 px and wider. Letting this label wrap would solve it.

## What I checked and found working

- **Names:** too long and already used (ignoring capitals) are refused with a clear message. Two open forms can't save the same name.
- **Slow and failed calls:** loading, renaming and deleting each show a waiting state, say when they failed, and can be tried again. A failed rename keeps what was typed. Adding shows its waiting state; I did not force an add to fail, but it uses the same form code as rename.
- **Deleting:** the dialog gives the number of articles and starts on "Keep folder". Two deletes at once work, and deleting the last folder shows the empty state.
- **Keyboard:** focus goes somewhere sensible after adding, renaming, deleting and retrying.
- **Layout:** no sideways scrolling at 320, 390 and 1280 px, including with a 40-letter name without spaces. Visible buttons are at least 44 px high. I looked at light at all three widths, and dark at 390 px.
- **Brief:** `api.js` is included with a script tag, and the page makes no external requests.

**Not checked:** real devices, Safari, Firefox, a screen reader, measured colour contrast, or the on-screen keyboard.
