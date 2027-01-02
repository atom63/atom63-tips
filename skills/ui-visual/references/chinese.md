# Chinese and mixed text

- **Fonts:** the Latin face first, then `"PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "Noto Sans SC", sans-serif`, so digits and English use the Latin one. A web font for
  Chinese is several MB: use the system's, or load it in `unicode-range` pieces.
- **Set `lang`** (`zh-CN`) on the page, and on any part in another language. It decides which shapes the characters take.
- **Line height** 1.7 to 1.85 for reading, 1.5 to 1.6 for labels. **Line length** 30 to 40 characters (`max-width: 38em`); `ch` measures a narrow zero and comes out wrong.
- **Letter spacing** is 0. Negative tracking made for a Latin title makes Chinese collide, so reset it with `:lang(zh)`.
- **Size:** 12px is the floor, 13 to 15px for interface text.
- **Emphasis** by weight, colour or 「」, never italic: there is no real italic, so the browser slants it.
- **Spacing between Chinese and English:** `text-autospace: normal`. Don't type spaces into the strings for it. None around full-width punctuation.
- **Breaks:** `line-break: strict; overflow-wrap: break-word`, not `word-break: break-all`. Keep a button's label on one line.
- **Length:** the same label is often half as long in Chinese and a third longer in German. Check buttons, tabs and table heads in every language that ships.

Reworded from `typography/references/cjk.md` in [thecuvii/skills](https://github.com/thecuvii/skills) by cuvii (MIT).
