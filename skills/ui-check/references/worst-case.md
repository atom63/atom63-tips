# Real content at its worst

Put it in where the normal data comes from (the fixture, the mock, the API answer), not by editing the page, and behind a switch that never ships. Only reviewing? Replace the answer in the browser (`page.route`) and leave the project's files alone. Use values a real person could have, or the real limit from the schema;
a line of 5,000 a's proves nothing. Mix them in one list, as real data does.

| What | Try |
| --- | --- |
| Names | `Maximiliane Hohenstein-Brückner`, `Bo`, `李默`, `司徒文静 Wenjing Situ`, `Nguyễn Thị Ánh Tuyết` (marks cut by tight lines), an emoji first, no name at all |
| Text without a place to break | `accounts-payable.emea@subsidiary.longcompanyname.example`, a long link, `scan_0031_final_final_signed.PDF` |
| Titles and labels | Missing, one character, three lines, a German word of 30 letters, twelve tags, one tag wider than its box, `<b>bold</b>` shown as typed |
| Numbers | 0, 1 ("1 members"), 4,096, 28,500,000.75, a negative one, over 100%, missing |
| Lists | None, one, exactly one page and one more, 1,000, two items with the same name |
| Time | Just now, yesterday, 11 months ago, in three days, one that falls on another day in another time zone |
| Pictures | A dead link, none, very wide, very tall, a dark logo in dark mode |
| State | Every status in one list, half of the optional fields empty, no permission |

Look at it in the narrowest place the part is used, then at 320 and at the widest, and at 200% text. What you usually find:

| On the screen | Usually |
| --- | --- |
| A round avatar turns oval | It may shrink: `flex-shrink: 0` |
| Text runs out of its box, or pushes the button off the row | `min-width: 0` on the text, `flex-shrink: 0` on the button, `overflow-wrap: anywhere` for links and addresses |
| A lone dash or an empty line | A field that isn't there still keeps its place |
| Wrong or broken initials | Cut by character: use `Intl.Segmenter`, and a plain icon when there is no name |
| The end that differs is the part that is cut | Shorten in the middle |

**What gives way, when nothing else is decided:** a name or title wraps. Secondary text is cut, and the whole of it can be reached by touch and keyboard too. Money, counts and dates are never cut. A file name is cut in the middle. Two lines and then cut (`line-clamp`) is for a preview, never for the only place the text is shown.
That is a choice, so name it as one in the finding.

A field that accepts more than the server keeps is a finding of its own: compare `maxlength` with the schema.
