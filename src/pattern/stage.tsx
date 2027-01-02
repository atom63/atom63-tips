import { type Ref, useCallback, useEffect, useImperativeHandle, useRef, useState } from 'react'
import { Button } from '@atom63/ui-react'
import { Columns2, Pause, Play, StepBack, StepForward, Volume2, VolumeX, X } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'

import { blurOf, FILES, type Lang, type Way } from '@/content/transitions'
import { LEAVE } from '@/lib/moves'
import { useArrived, Waiting } from './arrived'

const FRAME = 1 / 24

interface Whole {
  film: Promise<string>
  /** How many wait for it. */
  users: number
  here: boolean
  stop: AbortController
}
const whole = new Map<string, Whole>()
/** A film fetched in one piece, so that dragging along its strip never waits for the network. */
export function load(id: string) {
  const url = `${FILES}way-${id}.mp4`
  const known = whole.get(id)
  if (known) {
    known.users += 1
    return known.film
  }
  const stop = new AbortController()
  const one: Whole = {
    users: 1,
    here: false,
    stop,
    film: fetch(url, { cache: 'no-cache', signal: stop.signal })
      .then(answer => (answer.ok ? answer.blob() : Promise.reject(new Error(answer.statusText))))
      .then(blob => {
        one.here = true
        return URL.createObjectURL(blob)
      })
      .catch(() => {
        // Not kept, so the next one who asks tries again.
        if (whole.get(id) === one) whole.delete(id)
        return url
      }),
  }
  whole.set(id, one)
  return one.film
}

/** No longer wanted. A film nobody waits for makes room for the one that is, unless it is asked for again at once. */
export function leave(id: string) {
  const one = whole.get(id)
  if (!one) return
  one.users -= 1
  setTimeout(() => {
    if (one.users > 0 || one.here || whole.get(id) !== one) return
    whole.delete(id)
    one.stop.abort()
  }, 300)
}

function useFilm(id: string) {
  const [src, setSrc] = useState<string>()
  useEffect(() => {
    let gone = false
    void load(id).then(url => {
      if (!gone) setSrc(url)
    })
    return () => {
      gone = true
      leave(id)
    }
  }, [id])
  return src
}
/** How long before the cut a film starts once it's picked, in seconds: the cut is what people came for. */
const LEAD = 1

const middleOf = (way?: Way) => way?.cut ?? 1.5

const startOf = (way: Way) => Math.max(0, (way.cut ?? 1.5) - LEAD)

export interface StageHandle {
  /** Plays on from a moment, for a step that was pressed. */
  playFrom: (time: number) => void
}

interface StageProps {
  ref: Ref<StageHandle>
  /** The two frames at the cut are shown as one picture. */
  joined: boolean
  onJoined: (joined: boolean) => void
  loud: boolean
  onLoud: (loud: boolean) => void
  lang: Lang
  /** One film, or two to compare. An empty place waits for the second. */
  shown: (Way | undefined)[]
  onCompare: () => void
  onPlace: (place: number) => void
  place: number
}

/** The films, each over its own strip. One clock drives them all. */
export function Stage({
  ref,
  lang,
  shown,
  onCompare,
  onPlace,
  place,
  joined,
  onJoined,
  loud,
  onLoud,
}: StageProps) {
  const t = (en: string, zh: string) => (lang === 'en' ? en : zh)
  const films = useRef(new Map<number, HTMLVideoElement>())
  const root = useRef<HTMLDivElement>(null)
  const [playing, setPlaying] = useState(
    () => !matchMedia('(prefers-reduced-motion: reduce)').matches
  )
  const [slow, setSlow] = useState(false)
  /** The tools for a closer look. Two films side by side are one already. */
  const [more, setMore] = useState(false)
  /** The ways whose film did not load, and how often each was asked for again. */
  const [failed, setFailed] = useState<readonly string[]>([])
  const [tries, setTries] = useState<Partial<Record<string, number>>>({})
  const retry = (ids: readonly string[]) => {
    setFailed(was => was.filter(id => !ids.includes(id)))
    setTries(was => ({
      ...was,
      ...Object.fromEntries(ids.map(id => [id, (was[id] ?? 0) + 1])),
    }))
  }
  const comparing = shown.length > 1
  const ids = shown.map(way => way?.id).join()
  /** Two films meet at their cuts, so this is how far the second is ahead of the first. */
  const ahead = middleOf(shown[1]) - middleOf(shown[0])

  const all = useCallback(() => [0, 1].flatMap(at => films.current.get(at) ?? []), [])

  const draw = useCallback(() => {
    for (const [at, film] of films.current) {
      // Until it is known how long it is, the line waits where the film will start.
      if (film.readyState < 1) continue
      const reel = root.current?.querySelector<HTMLElement>(`[data-reel="${at}"]`)
      const length = film.duration || 3
      reel?.style.setProperty('--at', String(Math.min(1, film.currentTime / length)))
      const range = reel?.querySelector('input')
      if (range && document.activeElement !== range) range.value = String(film.currentTime)
      // The step that is on the screen is marked in the words.
      if (at === 0)
        for (const step of document.querySelectorAll<HTMLElement>('[data-from]'))
          step.toggleAttribute(
            'data-now',
            film.currentTime >= Number(step.dataset.from) &&
              film.currentTime < Number(step.dataset.to)
          )
    }
  }, [])

  // The line follows the film, and the second film follows the first.
  useEffect(() => {
    let frame = 0
    const tick = () => {
      const [first, ...rest] = all()
      if (first && !first.paused)
        for (const film of rest) {
          if (film.readyState < 2) continue
          const last = (film.duration || 3) - 2 * FRAME
          const due = first.currentTime + ahead
          const held = Math.max(0, Math.min(due, last))
          // A longer film runs on while the other waits on its first or last frame.
          if (due !== held) film.pause()
          else if (film.paused) film.play().catch(() => undefined)
          if (Math.abs(film.currentTime - held) > (due === held ? 0.08 : FRAME / 2))
            film.currentTime = held
        }
      draw()
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [all, draw, ahead])

  // Put together, the film waits at its cut.
  const cut = shown[0]?.cut
  useEffect(() => {
    if (!joined || !cut) return
    for (const film of films.current.values()) {
      film.pause()
      film.currentTime = cut
    }
  }, [joined, cut])

  useImperativeHandle(ref, () => ({
    playFrom: time => {
      onJoined(false)
      // A film out of sight is brought back to where it can be seen.
      const box = root.current?.getBoundingClientRect()
      if (box && box.top < -box.height / 4)
        root.current?.scrollIntoView({
          behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
          block: 'start',
        })
      for (const film of films.current.values()) {
        film.currentTime = time
        film.play().catch(() => undefined)
      }
      setPlaying(true)
    },
  }))

  useEffect(() => {
    for (const [at, film] of films.current) {
      film.playbackRate = slow ? 0.25 : 1
      film.muted = !loud || at !== place
      if (playing && !joined) film.play().catch(() => undefined)
      else film.pause()
    }
  }, [playing, slow, loud, ids, place, joined])

  /** Not one of the films is there to play. */
  const none = shown.every(way => !way || failed.includes(way.id))
  const toggle = () => {
    if (none) {
      retry(failed)
      return
    }
    if (joined) onJoined(false)
    setPlaying(joined || !playing)
  }
  const running = playing && !joined && !none
  /** Both films stop at one moment, given as a time in one of them. */
  const go = (time: number, of = 0) => {
    onJoined(false)
    setPlaying(false)
    for (const [at, film] of films.current) {
      const here = time + (at - of) * ahead
      film.pause()
      film.currentTime = Math.max(0, Math.min(here, (film.duration || 3) - FRAME / 2))
    }
  }
  const step = (by: number) => go((all()[0]?.currentTime ?? 0) + by * FRAME)

  return (
    <div className="stage-place" data-comparing={comparing || undefined} ref={root}>
      <div className="reels">
        {shown.map((way, at) => (
          <div
            className="reel"
            data-place={comparing && place === at ? '' : undefined}
            data-reel={at}
            key={at}
          >
            {/* eslint-disable-next-line atom63/no-raw-control -- the whole film is the button */}
            <button
              aria-label={
                way && failed.includes(way.id)
                  ? t('Try the film again', '重新加载片子')
                  : comparing
                    ? t(
                        `Change this one: ${way?.name.en ?? 'empty'}`,
                        `换这一段：${way?.name.zh ?? '空'}`
                      )
                    : running
                      ? t('Pause', '暂停')
                      : t('Play', '播放')
              }
              aria-pressed={comparing ? place === at : undefined}
              className="screen"
              onClick={() => {
                if (comparing) onPlace(at)
                if (way && failed.includes(way.id)) retry([way.id])
                else if (!comparing) toggle()
              }}
              type="button"
            >
              <AnimatePresence initial={false}>
                {way ? (
                  <Film
                    key={`${way.id}-${tries[way.id] ?? 0}`}
                    onFail={on =>
                      setFailed(was => [
                        ...was.filter(id => id !== way.id),
                        ...(on ? [way.id] : []),
                      ])
                    }
                    onReady={film => {
                      const first = films.current.get(0)
                      film.currentTime =
                        at > 0 && first && first !== film
                          ? Math.max(0, first.currentTime + ahead)
                          : startOf(way)
                      film.playbackRate = slow ? 0.25 : 1
                      film.muted = !loud || at !== place
                      if (playing) film.play().catch(() => undefined)
                    }}
                    register={film => {
                      films.current.set(at, film)
                      return () => {
                        if (films.current.get(at) === film) films.current.delete(at)
                      }
                    }}
                    way={way}
                  />
                ) : (
                  <motion.span
                    animate={{ opacity: 1 }}
                    className="empty"
                    exit={{ opacity: 0, transition: LEAVE }}
                    initial={{ opacity: 0 }}
                    key="empty"
                  >
                    {t('Pick the second one from the list', '从列表里选第二种')}
                  </motion.span>
                )}
                {way && failed.includes(way.id) ? (
                  <motion.span
                    animate={{ opacity: 1 }}
                    className="failed"
                    exit={{ opacity: 0, transition: LEAVE }}
                    initial={{ opacity: 0 }}
                    key="failed"
                    role="status"
                  >
                    <i>{t('The film did not load. Try again', '片子没加载出来，点一下重试')}</i>
                  </motion.span>
                ) : null}
                {joined && way?.proof === 'pair' ? <Join key="join" lang={lang} way={way} /> : null}
              </AnimatePresence>
            </button>
            <AnimatePresence initial={false} mode="popLayout">
              {way ? (
                <motion.div
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0, transition: LEAVE }}
                  initial={{ opacity: 0 }}
                  key={way.id}
                  transition={{ duration: 0.2 }}
                >
                  {comparing ? <p className="reel-name">{way.name[lang]}</p> : null}
                  <Strip lang={lang} onMove={time => go(time, at)} way={way} />
                </motion.div>
              ) : null}
            </AnimatePresence>
          </div>
        ))}
      </div>
      <div className="stage-bar">
        <Button
          aria-label={running ? t('Pause', '暂停') : t('Play', '播放')}
          onClick={toggle}
          size="icon"
          tone="muted"
          variant="ghost"
        >
          <Swap name={String(running)}>
            {running ? <Pause aria-hidden /> : <Play aria-hidden />}
          </Swap>
        </Button>
        <div
          className="closer"
          data-open={more || comparing || undefined}
          inert={!more && !comparing}
        >
          <Button
            aria-label={t('One frame back', '退一格')}
            onClick={() => step(-1)}
            size="icon"
            tone="muted"
            variant="ghost"
          >
            <StepBack aria-hidden />
          </Button>
          <Button
            aria-label={t('One frame on', '进一格')}
            onClick={() => step(1)}
            size="icon"
            tone="muted"
            variant="ghost"
          >
            <StepForward aria-hidden />
          </Button>
          <Button
            aria-label={t('Quarter speed', '四分之一速度')}
            aria-pressed={slow}
            className="toggle"
            onClick={() => setSlow(!slow)}
            size="icon"
            tone="muted"
            variant="ghost"
          >
            ¼×
          </Button>
          <Button
            aria-label={t('Sound', '声音')}
            aria-pressed={loud}
            className="toggle"
            onClick={() => onLoud(!loud)}
            size="icon"
            tone="muted"
            variant="ghost"
          >
            <Swap name={String(loud)}>
              {loud ? <Volume2 aria-hidden /> : <VolumeX aria-hidden />}
            </Swap>
          </Button>
          <Button
            aria-pressed={comparing}
            className="toggle compare"
            onClick={() => {
              // The tools stay open behind it, so nothing set in them is out of sight.
              setMore(true)
              onCompare()
            }}
            tone="muted"
            variant="ghost"
          >
            <Swap name={String(comparing)}>
              {comparing ? <X aria-hidden /> : <Columns2 aria-hidden />}
            </Swap>
            {t('Compare', '对比')}
          </Button>
        </div>
        {comparing ? null : (
          <Button
            aria-expanded={more}
            aria-label={more ? t('Close these tools', '收起工具') : undefined}
            className="toggle look"
            onClick={() => {
              // What was set in there does not go on out of sight.
              if (more) {
                setSlow(false)
                onLoud(false)
              }
              setMore(!more)
            }}
            size={more ? 'icon' : 'md'}
            tone="muted"
            variant="ghost"
          >
            {more ? <X aria-hidden /> : t('Look closer', '细看')}
          </Button>
        )}
      </div>
    </div>
  )
}

/** The last frame before the cut and the first after it, as one picture. */
function Join({ way, lang }: { way: Way; lang: Lang }) {
  const t = (en: string, zh: string) => (lang === 'en' ? en : zh)
  const url = `${FILES}join-${way.id}.jpg`
  const state = useArrived(url)
  return (
    <motion.span
      animate={{ opacity: 1 }}
      className={state === 'failed' ? 'failed' : 'joining'}
      exit={{ opacity: 0, transition: LEAVE }}
      initial={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
    >
      {state === 'failed' ? (
        <i role="status">{t('The two frames did not load', '这两格没加载出来')}</i>
      ) : null}
      <AnimatePresence initial={false}>
        {state === 'here' ? (
          <motion.span
            animate={{ opacity: 1 }}
            className="join"
            initial={{ opacity: 0 }}
            // eslint-disable-next-line atom63/no-inline-style -- a picture of its own for each way
            style={
              {
                backgroundImage: `url(${url})`,
                // Where the two pictures meet: through the middle of what they share.
                '--seam': way.id === 'click' ? '52%' : '50%',
              } as React.CSSProperties
            }
            transition={{ duration: 0.25 }}
          >
            <i>{t('Before the cut', '切之前')}</i>
            <i>{t('After the cut', '切之后')}</i>
          </motion.span>
        ) : null}
      </AnimatePresence>
      <Waiting on={state === 'waiting'} />
    </motion.span>
  )
}

interface FilmProps {
  way: Way
  /** True when it did not load, and false when it is gone. */
  onFail: (failed: boolean) => void
  onReady: (film: HTMLVideoElement) => void
  register: (film: HTMLVideoElement) => () => void
}

function Film({ way, onFail, onReady, register }: FilmProps) {
  const src = useFilm(way.id)
  const still = `start-${way.id}`
  const arrived = useArrived(`${FILES}${still}.jpg`) !== 'waiting'
  const gone = useRef(onFail)
  gone.current = onFail
  useEffect(() => () => gone.current(false), [])
  const [state, setState] = useState<'waiting' | 'here' | 'failed'>('waiting')
  return (
    <motion.span
      animate={{ opacity: 1 }}
      aria-busy={state === 'waiting'}
      className="film"
      data-waiting={(!arrived && state === 'waiting') || undefined}
      exit={{ opacity: 0, transition: { ...LEAVE, delay: 0.16 } }}
      initial={{ opacity: 0 }}
      transition={{ duration: 0.16 }}
    >
      <img alt="" className="film-blur" src={blurOf(still)} />
      <img alt="" data-ready={arrived || undefined} src={`${FILES}${still}.jpg`} />
      <video
        data-ready={state === 'here' || undefined}
        loop
        muted
        onError={() => {
          setState('failed')
          onFail(true)
        }}
        onLoadedData={() => setState('here')}
        onLoadedMetadata={event => onReady(event.currentTarget)}
        playsInline
        preload="auto"
        ref={film => (film ? register(film) : undefined)}
        src={src}
      />
      <Waiting on={state === 'waiting'} />
    </motion.span>
  )
}

export function Swap({ name, children }: { name: string; children: React.ReactNode }) {
  return (
    <span className="theme-icon">
      <AnimatePresence initial={false}>
        <motion.span
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.6, transition: LEAVE }}
          initial={{ opacity: 0, scale: 0.6 }}
          key={name}
        >
          {children}
        </motion.span>
      </AnimatePresence>
    </span>
  )
}

/** The film laid out as its frames. It's in two pieces where the film is cut, and in one where it isn't. */
function Strip({ way, lang, onMove }: { way: Way; lang: Lang; onMove: (time: number) => void }) {
  const url = `${FILES}strip-${way.id}.jpg`
  const arrived = useArrived(url) !== 'waiting'
  const cut = way.cut === null ? null : way.cut / way.length
  const pieces =
    cut === null
      ? [[0, 1]]
      : [
          [0, cut],
          [cut, 1],
        ]
  return (
    <div
      className="strip"
      data-waiting={!arrived || undefined}
      // eslint-disable-next-line atom63/no-inline-style -- where its film will start, until that is here
      style={{ '--from': startOf(way) / way.length } as React.CSSProperties}
    >
      {pieces.map(([from, to]) => (
        <i
          key={from}
          // eslint-disable-next-line atom63/no-inline-style -- each piece of the strip, worked out from where the film is cut
          style={
            {
              flexGrow: to - from,
              '--picture': `url(${url})`,
              backgroundSize: `${100 / (to - from)}% 100%`,
              backgroundPositionX: to - from === 1 ? 0 : `${(from / (1 - (to - from))) * 100}%`,
            } as React.CSSProperties
          }
        />
      ))}
      {way.line ? <Line values={way.line} /> : null}
      <b aria-hidden />
      {/* eslint-disable-next-line atom63/no-raw-control -- the range lies over the strip, which is what it looks like */}
      <input
        aria-label={lang === 'en' ? `Time in ${way.name.en}` : `${way.name.zh} 的时间`}
        defaultValue={startOf(way)}
        max={way.length}
        min={0}
        onChange={event => onMove(Number(event.currentTarget.value))}
        step={FRAME}
        type="range"
      />
    </div>
  )
}

/** What goes on across the cut, measured from the film and drawn over its strip. */
function Line({ values }: { values: number[] }) {
  const path = values.map((value, at) => `${at} ${(1 - value * 0.86).toFixed(3)}`).join('L')
  return (
    <svg
      aria-hidden
      className="line"
      preserveAspectRatio="none"
      viewBox={`0 0 ${values.length - 1} 1`}
    >
      <path className="line-under" d={`M0 1L${path}L${values.length - 1} 1Z`} />
      <path className="line-edge" d={`M${path}`} />
    </svg>
  )
}
