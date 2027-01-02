# From a draft to a tip

How a tip that was noted somewhere else, in the middle of other work, gets to this site. A draft is words only. The demo
is built here, later, so writing a draft never holds up the work it came from.

## Where a draft lives

**Never here.** This repository is public, and so are its branches, pull requests, issues and history. A draft, and
everything about where it came from, stays in a private place until the owner approves the tip.

## What a draft holds

One Markdown text with these parts. Leave a part empty, and say so, rather than fill it with a guess.

| Part | What goes in | On the site |
| --- | --- | --- |
| `address` | Lowercase words joined by hyphens, no digits: `both-ways`. It becomes the link and never changes once the tip is out | yes |
| `added` | When it was written: `2026-12-28 05:09` | no, it sets the order |
| `field` | `motion` (how things move), `product` (how the interface should behave) or `agents` (how to ask an agent). In `motion`, also `group`: `3D motion` or `Production motion` | yes |
| `title` | The claim, in one short sentence | yes |
| `line` | The problem in one or two sentences: what an agent does when nobody says otherwise | yes |
| `why` | Two to five short sentences: what happened, and what I ask for now | yes |
| `prompt` | Text to paste into any agent. It works in any project and says what to check, with numbers where there are some | yes |
| `demo` | The smallest thing that shows the difference: what is on screen, what the reader changes, what is measured | built from it |
| `note` | Optional: the title and link of a published piece on the same subject | yes |
| `source` | Private: the owner's own words with their date, and where it happened | **never** |
| `open` | Private: what is missing or only inferred | **never** |

`src/tips/both-ways.tsx` is a finished example of every public part.

## Rules for the words

- **The claim is the owner's.** It has to follow from something they said or decided, and `source` quotes it. If they
  only said that something looked wrong, ask them one question: what do you ask for now? If there is no answer, leave
  `title` empty and write that under `open`. Never write an opinion for them.
- **Only what happened.** No invented story, number or quote. A number an agent chose is marked under `open`.
- **The voice** is “I did this”, not “you should”. Plain English, also when the conversation wasn't.
- **One tip, one claim.** Two claims are two drafts. If a similar tip is already in `src/tips`, say which one.
- **Nothing private in a public part:** no employer or client work, code, screens or names; no unreleased product; no
  other people's work or words; no device names, accounts, internal links or file paths. If the tip can't be told
  without them, don't write it. If the work itself is confidential, don't save a draft of it anywhere, `source` included.

## From a draft to the site

1. **Check it** against the rules above. A draft without a claim of the owner's own goes back to them with one question.
2. **Build it** as one file, `src/tips/<address>.tsx`, in a local checkout. Leave out `source`, `open` and `approved`.
   Write `film` too, the words of the video to post, from `line` and `why`: it makes no new claim. Don't commit it.
3. **Look at it:** `pnpm check`, `pnpm check:pages`, and the screenshots in both themes, on a phone and a desktop.
4. **Show the owner** a private preview made with `TIPS_DRAFTS=1 pnpm build`. It includes every draft, so it never goes
   on a public address.
5. **Wait for their yes to this tip.** Saying “write this down as a tip” asks for a draft. It isn't approval.
6. **Then publish it:** fill in `approved`, run `pnpm share <address>`, commit the file and its picture, and open the
   pull request. Close the private draft with a link to it.

If the work stops between 2 and 5, keep the file with the private draft, not on a branch here.
