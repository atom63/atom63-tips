# ATOM63 Tips

How I see the things I work on, at [tips.atom63.io](https://tips.atom63.io): patterns, tips and inspiration on motion, product and
agents, and my open-source tools. A tip is a claim, a demo to play with, and a prompt for your agent.

## Run it

```bash
pnpm install
pnpm dev          # http://localhost:6320, drafts included
pnpm check        # format, lint, craft rules, tests, build
pnpm check:pages  # every page and demo in a real browser; screenshots go to page-shots/
```

`pnpm check:pages` needs Chromium once: `pnpm exec playwright install chromium`.

## Add a tip

Add one file, `src/tips/<address>.tsx`. It exports `tip`, the words, and `Demo`, a component; the ones there show how.
`film` is the post: one sentence for before and one for each step after, for someone who has never seen the site. Look at it
with `TIPS_DRAFTS=1 pnpm dev` at `/<address>?picture=film`.
Style the demo with Tailwind classes and design tokens. `field` says which page it is on. The number, the colour, the row,
the page and the link follow from the file.

A tip stays a draft, off the live site, until it has an `approved` date. Then make its pictures and commit the one in
`public/share`:

```bash
pnpm share <address>   # the picture for links, and a picture and a film to post in share/ (needs ffmpeg)
pnpm share home        # the home page's picture for links: the top of it
```

A tip noted during other work starts as a private draft: [docs/drafts.md](docs/drafts.md) says what it holds and how it gets
here.

A demo that measures something can also get a check in `DEMOS` in `scripts/check-pages.mjs`.

## Add a piece of work

Work is shown as it is, without a claim: what I tried, a sentence on what it is, and a prompt with how I made it. Make its film, then add one
file, `src/explore/<address>.ts`, that names it. A piece can have several films.

```bash
pnpm film <address> <film> <video>   # a square film under 1 MB and its still, in public/explore (needs ffmpeg)
```

A piece that is more than a film can have a page of its own, and name it in `page`: its row then leads to it, as a
pattern. The page is a component in `src/pattern`, listed in `patterns.ts` there, its words are in
`src/content` and its files in `public/play/<name>/`, with a `<name>.md` for agents and a `share.jpg` for links.

It's a draft until it has an `approved` date, like a tip. Its first still is the picture for links.

Work that was just posted goes up like this, in one sitting on the machine that holds its videos:

1. Run `pnpm film` on each video of the post, the files exactly as they were posted.
2. Write the file. `line` says what the post said, tidied and in plain English, and adds no claim. `alt` says what happens
   in each film. `made` is the day of the work, not of the post. `prompt` comes from how the piece was really made, says
   what to check, and has a [slot] where a reader puts their own subject.
3. Show the owner the still, the title, the line and the prompt. Nothing is committed before their yes, which goes into `approved`.
4. Run `pnpm check` and `pnpm check:pages`, commit the file with its films and stills, and open the pull request.

## Add a field or a tool

A field is one entry in `src/content/fields.ts`, and a tool one in `src/content/tools.ts` with its picture, 800 px wide, in
`public/tools`. The view of a field is the owner's own words.

## Where things are

- `src/tips`: the tips. They know nothing about how they're shown.
- `src/explore`: inspiration and patterns.
- `src/content`: the fields, the tools, and how the pieces are put in order.
- `src/pages`: the home page, a field's page, an opened piece, and the card in the pictures.

It's made with React, TanStack Router and the [Atom63 design system](https://github.com/atom63/atom63-design-system).

## License

The code is under the [MIT license](LICENSE). The text of the tips, the work, the patterns and the ATOM63 name and logo are
not: all rights reserved.
