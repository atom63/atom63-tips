# A web page that should feel like an app on a phone

For something people use on their phone every day or add to the home screen. An article doesn't need all of it.

- **The edges.** `viewport-fit=cover` in the viewport tag, then `env(safe-area-inset-*)` on what touches an edge: the bottom bar, a sheet's last button, a full-width bar in landscape. Add the inset once, on the outermost part: twice leaves an empty strip.
- **The height.** The shell is `100dvh` and only its middle scrolls; a page that scrolls as a whole uses `svh` for its first screen. Never `100vh`, and never `100vw`, which counts the scrollbar.
- **The tap.** `touch-action: manipulation` on controls, so a double tap doesn't zoom. Take the grey flash away (`-webkit-tap-highlight-color: transparent`) only where there is a pressed state of your own in its place.
- **The long press.** `user-select: none` on buttons, tabs and bars, so holding one doesn't select its label, with `-webkit-user-select` beside it: most iPhones only know that one. A link or picture used as a control also gets `-webkit-touch-callout: none`. Never on text people may want to copy.
- **A row that scrolls sideways** uses `overflow-x: auto` with `scroll-snap`. One moved by JavaScript needs `touch-action: pan-y`, or the browser takes the swipe for its own scrolling. `none` would stop the page from scrolling there.
- **The browser's own bar:** `theme-color`, one for light and one for dark, colours it in Chrome on Android and in an app on the home screen. A Safari tab ignores it from version 26.
- **The keyboard.** `enterkeyhint` names its key (Search, Send, Next). `autocapitalize="none"` for names and codes. After sending in a chat the focus stays in the field, or the keyboard drops and comes back up.
  `interactive-widget=resizes-content` makes room for the keyboard in Chrome and Firefox only: on an iPhone use `visualViewport`, as the main page says.
- **Zoom stays on.** No `maximum-scale=1` and no `user-scalable=no`. If a field zooms the page, its text is under 16px.

An emulated phone shows none of this: no notch, no keyboard, no folding address bar. Open it on a real one, in the browser and from the home screen, or say that you didn't.
