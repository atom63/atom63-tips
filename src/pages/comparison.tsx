import { type ReactNode, useEffect, useEffectEvent, useRef, useState } from 'react'
import {
  Button,
  Collapsible,
  CollapsibleContent,
  CollapsibleIndicator,
  CollapsibleTrigger,
  CopyButton,
  ScrollArea,
} from '@atom63/ui-react'
import { Play } from 'lucide-react'

import {
  FILES,
  LIMITS,
  type Part,
  PARTS,
  PROMPTS,
  REPORTS,
  RESULTS,
  type Side,
  SIDE_NAMES,
  SIDES,
  TAPS,
  type Words,
} from '@/content/comparison'
import { COMPARISON } from '@/content/comparison-head'
import { INSTALL } from '@/content/tools'
import { Bar } from './bar'
import { Command } from './command'
import { Foot } from './foot'
import { Ruler } from './ruler'
import { Tabs } from './tabs'

/** What the skills change: five small parts to play, the numbers with their limits, and one real bug. */
export function Comparison() {
  const title = useRef<HTMLHeadingElement>(null)
  useEffect(() => title.current?.focus({ preventScroll: true }), [])

  return (
    <div className="page">
      <Bar />
      <Tabs behind here="tools" />
      <main className="compare">
        <h1 id="main" ref={title} tabIndex={-1}>
          {COMPARISON.title}
        </h1>
        <p className="view">The same prompt and the same model. One small thing at a time.</p>

        <section>
          <p className="muted">
            Haiku made these five. Opus 5.6 showed no difference on them, in one run each.
          </p>
          <ol className="parts">
            {PARTS.map(part => (
              <li className="example" data-ground={part.hue} key={part.id}>
                <PartPair part={part} />
              </li>
            ))}
          </ol>
        </section>

        <section>
          <h2>How often, in three runs</h2>
          <div className="often">
            <Results />
            <ul className="limits">
              {LIMITS.map(limit => (
                <li key={limit}>{limit}</li>
              ))}
            </ul>
          </div>
        </section>

        <section>
          <div className="example" data-ground="violet">
            <div className="example-top">
              <div>
                <h2>A tap that cancels one delete and opens another</h2>
                <p>
                  On a phone, press Delete on a folder. Then cancel with a tap outside the dialog,
                  over another Delete.
                </p>
              </div>
            </div>
            <div className="pair">
              {SIDES.map(side => (
                <figure key={side}>
                  <div className="ground taps" data-side={side}>
                    {TAPS[side].stills.map((alt, at) => (
                      <img
                        alt={alt}
                        height={600}
                        key={alt}
                        loading="lazy"
                        src={`${FILES}tap-${side}-${at + 1}.webp`}
                        width={390}
                      />
                    ))}
                  </div>
                  <Caption side={side} words={TAPS[side].result}>
                    {/* eslint-disable-next-line atom63/no-raw-control -- a link inside a line of text, without a button's box */}
                    <a
                      className="text-link"
                      href={`${FILES}folders-${side}`}
                      rel="noopener"
                      target="_blank"
                    >
                      Try the page<span className="sr-only"> made {side}, in a new tab</span>
                    </a>
                  </Caption>
                </figure>
              ))}
            </div>
          </div>
          <p className="muted">
            Opus 5.6 made both pages, the second with ui-interaction, one run each. Touch was
            emulated in Chromium: no real phone, no Safari. The server behind them is a stand-in: it
            is slow, and some calls fail on purpose.
          </p>
        </section>

        <section>
          <h2>Two reviews of that page</h2>
          <p>
            Both reviewed the page above that was made without ui-interaction. The request was the
            same, with and without ui-check. The bug was real, not planted.
          </p>
          <div className="pair">
            {SIDES.map(side => (
              <div key={side}>
                <p>
                  <b>{SIDE_NAMES[side]}</b> {REPORTS[side].found}
                </p>
                <Folded
                  label={`Report ${side} the skill`}
                  name="Read the report"
                  text={REPORTS[side].text}
                />
              </div>
            ))}
          </div>
          <p className="muted">Opus 5.6 wrote both, one run each.</p>
        </section>

        <section>
          <h2>The prompts, word for word</h2>
          <p>The first one asks for eight parts. Five of them are on this page.</p>
          <div>
            {PROMPTS.map(({ name, text }) => (
              <Folded copy key={name} label={`Prompt: ${name}`} name={name} text={text} />
            ))}
          </div>
        </section>

        <section>
          <h2>Get all four skills</h2>
          <Command of="all four skills">{INSTALL}</Command>
        </section>
      </main>
      <Foot />
    </div>
  )
}

/** As wide as the parts were made and measured. On a phone they are drawn smaller, so that the numbers still hold. */
const PART_WIDTH = 400
/** How long the frames take to fade before they start over, in ms. */
const FADE = 150

/** The same part from both runs. Play takes the same steps in both at once, and a reader can press anything in them. */
function PartPair({ part: { id, title, skills, height, still, ruler, ...words } }: { part: Part }) {
  const pair = useRef<HTMLDivElement>(null)
  const loaded = useRef(new Set<string>())
  const [shown, setShown] = useState(false)
  const frames = () => [...(pair.current?.querySelectorAll('iframe') ?? [])]

  // Asked for before the frames were there, it starts when they are.
  const wanted = useRef(false)

  const play = () => {
    if (loaded.current.size < SIDES.length) wanted.current = true
    else start()
  }
  const start = () => {
    wanted.current = false
    loaded.current.clear()
    setShown(false)
    setTimeout(() => {
      for (const frame of frames()) frame.contentWindow?.postMessage('play', '*')
    }, FADE)
  }

  const arrive = (side: string) => {
    loaded.current.add(side)
    if (loaded.current.size < SIDES.length) return
    if (wanted.current) start()
    else setShown(true)
  }

  // It plays once by itself when both are in view, unless the reader asked for less motion.
  const playOnce = useEffectEvent(play)
  useEffect(() => {
    const el = pair.current
    if (!el || still || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const seen = new IntersectionObserver(
      entries => {
        if (!entries.some(({ isIntersecting }) => isIntersecting)) return
        seen.disconnect()
        playOnce()
      },
      { rootMargin: '-10% 0px', threshold: 0.6 }
    )
    seen.observe(el)
    return () => seen.disconnect()
  }, [still])

  return (
    <>
      <div className="example-top">
        <div>
          <h2>{title}</h2>
          <p className="muted">{skills}</p>
        </div>
        {still ? null : (
          <Button aria-label={`Play both: ${title}`} onClick={play} variant="outline">
            <Play aria-hidden /> Play both
          </Button>
        )}
      </div>
      <div className="pair" ref={pair}>
        {SIDES.map(side => (
          <figure key={side}>
            <Scaled height={height} side={side}>
              <iframe
                data-shown={shown || undefined}
                height={height}
                loading="lazy"
                onLoad={() => arrive(side)}
                // Not with a #: the browser would scroll this page to the part.
                src={`${FILES}parts-${side}?${id}`}
                title={`${title}: ${SIDE_NAMES[side].toLowerCase()}`}
                width={PART_WIDTH}
              />
              {ruler ? <Ruler part={id} shown={shown} what={ruler} /> : null}
            </Scaled>
            <Caption side={side} words={words[side]} />
          </figure>
        ))}
      </div>
    </>
  )
}

interface CaptionProps {
  side: Side
  words: Words
  children?: ReactNode
}

function Caption({ side, words: [short, more], children }: CaptionProps) {
  return (
    <figcaption>
      <span className="muted">{SIDE_NAMES[side]}</span>
      <b>{short}</b>
      {more || children ? (
        <p>
          {more} {children}
        </p>
      ) : null}
    </figcaption>
  )
}

interface ScaledProps {
  side: Side
  height: number
  children: ReactNode
}

/** A stage for a part, which is drawn smaller where there isn't room for all of it. */
function Scaled({ side, height, children }: ScaledProps) {
  const room = useRef<HTMLDivElement>(null)
  const [scale, setScale] = useState(1)
  useEffect(() => {
    const el = room.current
    if (!el) return
    const resized = new ResizeObserver(() => setScale(Math.min(1, el.clientWidth / PART_WIDTH)))
    resized.observe(el)
    return () => resized.disconnect()
  }, [])
  return (
    <div className="ground part-stage" data-side={side}>
      {/* eslint-disable-next-line atom63/no-inline-style -- its size comes from the stage it's on */}
      <div ref={room} style={{ blockSize: height * scale }}>
        {/* eslint-disable-next-line atom63/no-inline-style -- as above */}
        <div style={{ inlineSize: PART_WIDTH, scale }}>{children}</div>
      </div>
    </div>
  )
}

function Results() {
  return (
    <table>
      <caption className="sr-only">In how many runs each thing was right</caption>
      <thead>
        <tr>
          <td rowSpan={2} />
          <th colSpan={2} scope="colgroup">
            Haiku
          </th>
          <th colSpan={2} scope="colgroup">
            Opus 5.6
          </th>
        </tr>
        <tr>
          {['Without', 'With', 'Without', 'With'].map((side, at) => (
            <th key={at} scope="col">
              {side}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {RESULTS.map(([name, ...runs]) => (
          <tr key={name}>
            <th scope="row">{name}</th>
            {runs.map((count, at) => (
              <td key={at}>{count}</td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  )
}

/** A long text that opens in its place. */
function Folded(props: { name: string; label: string; text: string; copy?: boolean }) {
  const { name, label, text, copy } = props
  return (
    <Collapsible className="folded">
      <CollapsibleTrigger render={<Button tone="muted" variant="ghost" />}>
        {name}
        <CollapsibleIndicator />
      </CollapsibleTrigger>
      <CollapsibleContent>
        <div className="folded-text">
          <ScrollArea
            orientation="vertical"
            scrollFade="vertical"
            showScrollbarOnHover
            viewportClassName="folded-view"
            viewportProps={{ 'aria-label': label, role: 'region' }}
          >
            <pre>{text.trim()}</pre>
          </ScrollArea>
        </div>
        {copy ? (
          <CopyButton successMessage="Prompt copied" value={text.trim()} variant="outline">
            Copy prompt
          </CopyButton>
        ) : null}
      </CollapsibleContent>
    </Collapsible>
  )
}
