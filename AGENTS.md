# Agent instructions

merge-deploys: yes. Vercel deploys `main` to tips.atom63.io on merge.

- This repository is public, its history included. Keep private things out of every file and commit: quotes from
  conversations, where a tip came from, internal links, device names, accounts.
- The site is where the owner keeps what they learn and make, for designers and developers. The one thing it asks of a
  reader is to follow on X, so nothing else looks like the main action except Copy prompt.
- The site is divided by field, in `src/content/fields.ts`: a door each on the home page, and behind it one list of
  everything in that field, whatever its form. The home page never grows. A new field is a new
  door; a new form is a new label in the list, never a second navigation.
- A piece is one of three, by what a reader comes for: a pattern is a set of rules to look things up in, a tip one thing to do,
  inspiration the owner's work to look at. They are labels in a list that holds more than one of them. Views stand on the doors, tools have their own
  page, and long writing belongs on another site.
- A field opens with the owner's view of it. Never write or change a view without the owner's word.
- Tips and work matter equally. What earns a place is the owner's own point of view. New pieces come when there is
  something to say, so the site never promises a rhythm or shows when it last changed.
- A tip is one claim, one demo and one prompt, readable in a minute. The claim has to be the owner's own: never write one
  for them. Only the owner approves a tip, so never fill in `approved` without their word for that tip.
- A new draft never goes into this repository, a branch or a pull request before the owner approves it. Read
  `docs/drafts.md` before taking one in.
- The voice is “I did this”, not “you should”. Plain English, two to five short sentences.
- A demo shows the claim, with a before and an after where there is one, and measures what it says. `check:pages` holds it to that.
- Colours, space, radius and motion come from `--a63-*` tokens and components from `@atom63/ui-react`. Lint and
  `check:craft` have no baseline: keep it that way. Artwork with colours of its own is a page in `public/play/`.
- Every change on the screen has a transition, both ways, and every control answers the pointer. The one exception is a
  demo that shows what goes wrong without it.
- A hover or press backplate has exactly the shape of the surface it covers, or sits inside it with a gap, its radius
  the surface's less the gap (14 outside, 4 in, 10). Never edge to edge with corners of its own. A link in a line of
  text has no room for a plate: it answers with its ink and underline.
- A tip is one file in `src/tips`, and only that. It names its `field`; its number, colour and pages are worked out. Never write them down.
- `src/explore` holds the owner's own work, already shown elsewhere: never other people's. A piece is one file in `src/explore`
  plus the films `pnpm film` makes, under 1 MB each. It makes no claim and takes no number. With
  a `page` of its own it is a pattern, and its row opens that page. Its prompt hands on how the piece was really made, so that an agent can make something else that way. It needs the same `approved` as a tip.
- On a door of the home page a demo plays by itself: give `useAuto` its steps. Its `size` is the room it needs there: keep it
  tight, so the demo is drawn large.
- `skills/` is the one source of the public skills: other places use a copy of it, so change a rule here and nowhere else. Only the
  owner decides that a new or changed rule is public. Keep `name`, the folder and the links between the skills in step, and every credit in
  `skills/THIRD_PARTY_NOTICES.md`. Pushing a branch already publishes it.
- Run `pnpm check` and `pnpm check:pages` before calling work done, and look at the screenshots.
