import { useEffect, useRef, useState } from 'react'
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  Button,
  CopyButton,
} from '@atom63/ui-react'
import { LoaderCircle, Pause, Play } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'

import { blurOf, FILES, PRINCIPLES, SHOWN, wayOf } from '@/content/transitions'
import { LEAVE } from '@/lib/moves'
import { Swap } from './stage'

/** What stands behind all of them: three closed lines and where they come from. */
export function Under({
  markdown,
  missing,
  onShow,
}: {
  markdown: string
  missing: boolean
  onShow: (ids: string[]) => void
}) {
  return (
    <>
      <section className="before">
        <Accordion collapsible type="single">
          <AccordionItem value="rules">
            <AccordionTrigger>Six rules before you cut</AccordionTrigger>
            <AccordionContent>
              <ol className="rules">
                {PRINCIPLES.map(([claim, why], at) => {
                  const ids = SHOWN[at]
                  const names = ids?.flatMap(id => wayOf(id) ?? []).map(way => way.name)
                  return (
                    <li key={claim}>
                      <h4>{claim}</h4>
                      <p>{why}</p>
                      {ids && names ? (
                        <Button
                          className="see"
                          onClick={() => onShow(ids)}
                          size="sm"
                          tone="muted"
                          variant="ghost"
                        >
                          <Play aria-hidden />
                          {names.join(' next to ')}
                        </Button>
                      ) : null}
                    </li>
                  )
                })}
              </ol>
            </AccordionContent>
          </AccordionItem>
          <AccordionItem value="why">
            <AccordionTrigger>Why cut at the fastest point</AccordionTrigger>
            <AccordionContent>
              <Why />
            </AccordionContent>
          </AccordionItem>
          <AccordionItem value="agent">
            <AccordionTrigger>Give it to your agent</AccordionTrigger>
            <AccordionContent>
              <p>All 17 in one Markdown file, with timings, code and checks.</p>
              <div className="take">
                <div>
                  <CopyButton
                    className="copy-main"
                    copiedLabel="Copied"
                    disabled={!markdown}
                    label="Copy the Markdown"
                    size="md"
                    successMessage="Markdown copied"
                    value={markdown}
                    variant="secondary"
                  >
                    Copy the Markdown
                  </CopyButton>
                  <Button
                    render={
                      <a href={`${FILES}transitions.md`} rel="noopener" target="_blank">
                        Read it
                      </a>
                    }
                    size="md"
                    variant="outline"
                  />
                </div>
              </div>
              {missing ? (
                <p role="status">
                  The file did not load. Open it with “Read it”, or reload the page.
                </p>
              ) : null}
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </section>
      <p className="muted credit">
        {
          'None of these are new: common editing moves, put on one scene to compare. Timings are at 24 fps, as a start.'
        }
      </p>
    </>
  )
}

function Why() {
  const film = useRef<HTMLVideoElement>(null)
  const [playing, setPlaying] = useState(false)
  /** It was asked to play and does not move yet. */
  const [waiting, setWaiting] = useState(false)
  const [failed, setFailed] = useState(false)
  /** Stopped by hand, so scrolling back does not start it again. */
  const stopped = useRef(false)
  const toggle = () => {
    const el = film.current
    if (!el) return
    if (failed) {
      setFailed(false)
      el.load()
    }
    stopped.current = !el.paused
    if (el.paused) el.play().catch(() => undefined)
    else el.pause()
  }
  useEffect(() => {
    const el = film.current
    if (!el || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const seen = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !stopped.current) el.play().catch(() => undefined)
      else el.pause()
    })
    seen.observe(el)
    return () => seen.disconnect()
  }, [])
  return (
    <div className="why">
      <p className="why-key">Orange is the speed of the camera.</p>
      <div
        className="why-film"
        // eslint-disable-next-line atom63/no-inline-style -- holds its place until its picture is here
        style={{ backgroundImage: `url(${blurOf('way-why')})` }}
      >
        <video
          aria-label="Two joins, one above the other, with the camera speed drawn under each"
          controls={false}
          loop
          muted
          onClick={toggle}
          onError={() => {
            setFailed(true)
            setWaiting(false)
            setPlaying(false)
          }}
          onPause={() => {
            setWaiting(false)
            setPlaying(false)
          }}
          onPlay={() => setPlaying(true)}
          onPlaying={() => {
            setWaiting(false)
            setFailed(false)
          }}
          onWaiting={() => setWaiting(true)}
          playsInline
          poster={`${FILES}way-why.jpg`}
          preload="none"
          ref={film}
          src={`${FILES}way-why.mp4`}
        />
        <AnimatePresence>
          {failed ? (
            <motion.span
              animate={{ opacity: 1 }}
              className="failed"
              exit={{ opacity: 0, transition: LEAVE }}
              initial={{ opacity: 0 }}
            >
              <i role="status">The film did not load. Try again</i>
            </motion.span>
          ) : null}
        </AnimatePresence>
        <Button
          aria-busy={waiting}
          aria-label={playing ? 'Pause' : 'Play'}
          onClick={toggle}
          size="icon"
          variant="secondary"
        >
          <Swap name={waiting ? 'waiting' : String(playing)}>
            {waiting ? (
              <LoaderCircle aria-hidden className="loader" />
            ) : playing ? (
              <Pause aria-hidden />
            ) : (
              <Play aria-hidden />
            )}
          </Swap>
        </Button>
      </div>
      <div className="halves">
        <p>Two full moves: the camera stands still at the cut.</p>
        <p>One move, split at its fastest: direction and speed carry over.</p>
      </div>
      <p className="muted study">
        {'In '}
        {/* eslint-disable-next-line atom63/no-raw-control -- a link inside a line of text, without a button's box */}
        <a
          className="text-link"
          href="https://www.mdpi.com/1995-8692/2/2/11"
          rel="noopener"
          target="_blank"
        >
          a small study
        </a>
        {
          ' of 7 viewers, about a third of cuts inside an action went unnoticed, and about one in ten cuts to a new scene.'
        }
      </p>
    </div>
  )
}
