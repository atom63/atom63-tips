import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Button, CopyButton } from '@atom63/ui-react'
import { useLocation, useNavigate } from '@tanstack/react-router'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'

import {
  FILES,
  GROUPS,
  type Lang,
  numberOf,
  sectionOf,
  type Way,
  WAYS,
  wayOf,
  type Words,
} from '@/content/transitions'
import { LEAVE, MOVE } from '@/lib/moves'
import { fade } from '@/lib/theme'
import { Bar } from '@/pages/bar'
import { Foot } from '@/pages/foot'
import { MotionTabs } from '@/pages/motion-tabs'
import { Waiting } from './arrived'
import { useCenter } from './center'
import { leave, load, Stage, type StageHandle } from './stage'
import { Side } from './side'
import { Splice } from './splice'
import { Under } from './under'
import './pattern.css'

const FPS = 24

/** A catalog: every way on one page, and a sheet for each with the same facts in the same places. */
export function TransitionsPage() {
  const [lang, setLang] = useState<Lang>('en')
  const say = (en: string, zh: string) => (lang === 'en' ? en : zh)
  const navigate = useNavigate()
  const hash = useLocation({ select: location => location.hash })
  const first = wayOf(hash)?.id
  /** Undefined while there is nothing to compare with, null while the second is being picked. */
  const [second, setSecond] = useState<string | null>()
  /** None is the catalog, one a sheet, two a comparison. */
  const shown = first ? (second === undefined ? [first] : [first, second ?? undefined]) : []
  const [markdown, setMarkdown] = useState('')
  const [missing, setMissing] = useState(false)
  const left = useRef(0)
  const open = shown.length > 0
  const [center, next] = useCenter(!open)

  useEffect(() => {
    document.documentElement.lang = lang
  }, [lang])
  // Asked for again with each sheet, until it is here.
  useEffect(() => {
    if (markdown) return
    fetch(`${FILES}transitions.md`)
      .then(answer => (answer.ok ? answer.text() : Promise.reject(new Error(answer.statusText))))
      .then(text => {
        setMarkdown(text)
        setMissing(false)
      })
      .catch(() => setMissing(true))
  }, [markdown, first])
  // A sheet opens at its top, and the catalog comes back where it was left, on the plate that was open.
  const last = useRef(first)
  const began = useRef(true)
  useLayoutEffect(() => {
    if (first) last.current = first
  }, [first])
  useLayoutEffect(() => {
    if (began.current) {
      began.current = false
      return
    }
    scrollTo({ top: open ? 0 : left.current, behavior: 'instant' })
    const target = document.getElementById(open ? 'main' : `plate-${last.current}`)
    target?.focus({ preventScroll: true })
    const box = target?.getBoundingClientRect()
    if (!open && box && (box.top < 0 || box.bottom > innerHeight))
      target?.scrollIntoView({ block: 'center', behavior: 'instant' })
  }, [open])

  const show = (ids: (string | undefined)[], replace?: boolean) => {
    setSecond(ids.length > 1 ? (ids[1] ?? null) : undefined)
    if (ids[0] !== first)
      void navigate({
        to: '.',
        hash: ids[0] ?? '',
        replace,
        resetScroll: false,
        hashScrollIntoView: false,
      })
  }
  const go = (ids: string[]) => {
    left.current = scrollY
    show(ids)
  }

  return (
    <div className="page pattern">
      <Bar />
      <MotionTabs>
        <Button
          aria-label={lang === 'en' ? '中文' : 'English'}
          className="lang"
          lang={lang === 'en' ? 'zh' : 'en'}
          onClick={() => fade(() => setLang(lang === 'en' ? 'zh' : 'en'))}
          tone="muted"
          variant="ghost"
        >
          {lang === 'en' ? '中文' : 'EN'}
        </Button>
      </MotionTabs>
      <main>
        {open ? (
          <Sheet
            lang={lang}
            markdown={markdown}
            missing={missing}
            onClose={() => show([])}
            onShow={ids => show(ids, true)}
            shown={shown}
          />
        ) : (
          <>
            <header className="cover">
              <h1 id="main" tabIndex={-1}>
                {say('17 ways to cut a product film', '产品片的 17 种转场')}
              </h1>
            </header>
            {GROUPS.map(group => (
              <section className="shelf" key={group.id}>
                <h2>{group.name[lang]}</h2>
                <ul className="plates">
                  {WAYS.filter(way => way.group === group.id).map(way => (
                    <li key={way.id}>
                      <Plate
                        lang={lang}
                        onOpen={() => go([way.id])}
                        onOver={center === way.id ? next : undefined}
                        way={way}
                      />
                    </li>
                  ))}
                </ul>
              </section>
            ))}
            <Under lang={lang} markdown={markdown} missing={missing} onShow={go} />
          </>
        )}
      </main>
      <Foot />
    </div>
  )
}

interface PlateProps {
  way: Way
  lang: Lang
  onOpen: () => void
  /** Given to the one that plays by itself, and called when its film is over: true when another goes on. */
  onOver?: () => boolean
}

/** The cut as a picture, in two pieces where the film is cut. Under a pointer it plays. */
function Plate({ way, lang, onOpen, onOver }: PlateProps) {
  const [src, setSrc] = useState<string>()
  /** From when it is asked to play until it moves. */
  const [waiting, setWaiting] = useState(false)
  const wanted = useRef(false)
  const play = () => {
    if (wanted.current) return
    wanted.current = true
    setWaiting(true)
    void load(way.id).then(url => {
      if (wanted.current) setSrc(url)
    })
  }
  const stop = () => {
    if (wanted.current) leave(way.id)
    wanted.current = false
    setWaiting(false)
    setSrc(undefined)
  }
  const auto = onOver !== undefined
  const latest = useRef({ play, stop })
  latest.current = { play, stop }
  useEffect(() => () => latest.current.stop(), [])
  useEffect(() => {
    if (!auto) return
    latest.current.play()
    return () => latest.current.stop()
  }, [auto])
  return (
    // eslint-disable-next-line atom63/no-raw-control -- a whole plate, picture and words
    <button
      className="plate"
      data-plate={way.id}
      id={`plate-${way.id}`}
      onClick={onOpen}
      onPointerEnter={event => {
        if (event.pointerType !== 'mouse') return
        if (!matchMedia('(prefers-reduced-motion: reduce)').matches) play()
      }}
      onPointerLeave={event => {
        if (event.pointerType === 'mouse' && !auto) stop()
      }}
      type="button"
    >
      <span className="plate-picture">
        <Splice way={way} />
        <AnimatePresence>
          {src ? (
            <motion.video
              animate={{ opacity: waiting ? 0 : 1 }}
              exit={{ opacity: 0, transition: LEAVE }}
              initial={{ opacity: 0 }}
              loop={!auto}
              muted
              onEnded={event => {
                if (!onOver?.()) event.currentTarget.play().catch(() => undefined)
              }}
              // Where films may not play by themselves, as with a low battery, the picture stays.
              onLoadedData={event => {
                event.currentTarget.play().catch(stop)
              }}
              onError={stop}
              onPlaying={() => setWaiting(false)}
              playsInline
              preload="auto"
              src={src}
              transition={{ duration: 0.16 }}
            />
          ) : null}
        </AnimatePresence>
        <Waiting on={waiting} />
      </span>
      <span className="plate-name">
        <span className="number">{numberOf(way)}</span> {way.name[lang]}
      </span>
      <span className="plate-when">{way.when[lang]}</span>
    </button>
  )
}

interface SheetProps {
  shown: (string | undefined)[]
  lang: Lang
  markdown: string
  missing: boolean
  onClose: () => void
  onShow: (ids: (string | undefined)[]) => void
}

function Sheet({ shown, lang, markdown, missing, onClose, onShow }: SheetProps) {
  const say = (en: string, zh: string) => (lang === 'en' ? en : zh)
  const stage = useRef<StageHandle>(null)
  const [place, setPlace] = useState(0)
  const [joined, setJoined] = useState(false)
  const [loud, setLoud] = useState(false)
  const comparing = shown.length > 1
  const ways = shown.map(id => (id ? wayOf(id) : undefined))
  const way = ways[0] ?? WAYS[0]
  const at = WAYS.indexOf(way)
  const turn = (by: number) => {
    setJoined(false)
    setLoud(false)
    onShow([WAYS[(at + by + WAYS.length) % WAYS.length].id])
  }
  const latest = useRef(turn)
  latest.current = turn

  // The sheets turn with the arrow keys, except where a control has its own use for them.
  useEffect(() => {
    if (comparing) return
    const press = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return
      if (event.target instanceof HTMLInputElement) return
      if (event.key === 'ArrowLeft') latest.current(-1)
      if (event.key === 'ArrowRight') latest.current(1)
    }
    addEventListener('keydown', press)
    return () => removeEventListener('keydown', press)
  }, [comparing])

  const facts: [Words, Words][] = [
    [{ en: 'Use it when', zh: '什么时候用' }, way.when],
    [{ en: 'Carries over', zh: '连着' }, way.carries],
    [{ en: 'Moves', zh: '谁在动' }, way.moves],
    [
      { en: 'Cut', zh: '切点' },
      way.cut === null
        ? { en: 'None', zh: '没有' }
        : {
            en: `Frame ${Math.round(way.cut * FPS)} of ${Math.round(way.length * FPS)}`,
            zh: `第 ${Math.round(way.cut * FPS)} 格，共 ${Math.round(way.length * FPS)} 格`,
          },
    ],
    [{ en: 'Fails when', zh: '会坏在' }, way.fails],
  ]
  const entry = sectionOf(markdown, way)

  return (
    <div className="sheet" data-comparing={comparing || undefined}>
      <div className="sheet-bar">
        <Button onClick={onClose} tone="muted" variant="ghost">
          <ArrowLeft aria-hidden />
          {say('All 17', '全部 17 种')}
        </Button>
        {comparing ? null : (
          <div>
            <Button
              aria-label={say('Previous', '上一种')}
              onClick={() => turn(-1)}
              size="icon"
              tone="muted"
              variant="ghost"
            >
              <ArrowLeft aria-hidden />
            </Button>
            <span className="number">
              {numberOf(way)} / {WAYS.length}
            </span>
            <Button
              aria-label={say('Next', '下一种')}
              onClick={() => turn(1)}
              size="icon"
              tone="muted"
              variant="ghost"
            >
              <ArrowRight aria-hidden />
            </Button>
          </div>
        )}
      </div>
      <div className="sheet-film">
        <Stage
          joined={joined}
          lang={lang}
          loud={loud}
          onCompare={() => {
            setJoined(false)
            if (comparing) {
              // Back to the sheet it was opened from.
              onShow([shown[0]])
              setPlace(0)
              setLoud(false)
            } else {
              onShow([way.id, undefined])
              setPlace(1)
            }
          }}
          onJoined={setJoined}
          onLoud={setLoud}
          onPlace={setPlace}
          place={place}
          ref={stage}
          shown={ways}
        />
      </div>
      <div className="sheet-words">
        <AnimatePresence initial={false} mode="popLayout">
          <motion.div
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, transition: LEAVE }}
            initial={{ opacity: 0, y: 4 }}
            key={shown.join() + lang}
            transition={MOVE}
          >
            {comparing ? (
              <>
                <h1 className="sr-only" id="main" tabIndex={-1}>
                  {say('Compare two', '对比两种')}
                </h1>
                {ways[1] ? <Side lang={lang} shown={ways} /> : null}
              </>
            ) : (
              <>
                <h1 id="main" tabIndex={-1}>
                  {way.name[lang]}
                </h1>
                <dl className="spec">
                  {facts.map(([label, value]) => (
                    <div key={label.en}>
                      <dt>{label[lang]}</dt>
                      <dd>
                        {value[lang]}
                        {label.en === 'Carries over' && way.proof === 'pair' ? (
                          <Button
                            aria-pressed={joined}
                            className="toggle"
                            onClick={() => setJoined(!joined)}
                            size="sm"
                            variant="outline"
                          >
                            {say('Line up the cut', '对齐切点看')}
                          </Button>
                        ) : label.en === 'Carries over' && way.proof === 'sound' ? (
                          <Button
                            aria-pressed={loud}
                            className="toggle"
                            onClick={() => {
                              setLoud(!loud)
                              if (!loud) stage.current?.playFrom(0)
                            }}
                            size="sm"
                            variant="outline"
                          >
                            {say('Hear it', '听一下')}
                          </Button>
                        ) : null}
                      </dd>
                    </div>
                  ))}
                </dl>
                <CopyButton
                  className="copy-one"
                  copiedLabel={say('Copied', '已复制')}
                  disabled={!entry}
                  label={say(`Copy ${way.name.en} for your agent`, `复制“${way.name.zh}”给 agent`)}
                  successMessage={say('Copied', '已复制')}
                  value={entry}
                  variant="outline"
                >
                  {say('Copy for your agent', '复制给 agent')}
                </CopyButton>
                {missing && !entry ? (
                  <p className="copy-missing" role="status">
                    {say(
                      'The text to copy did not load. Turn the sheet to try again.',
                      '要复制的文字没加载出来。翻一页会再试一次。'
                    )}
                  </p>
                ) : null}
              </>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
      {comparing ? (
        <section className="picker">
          <h2>{say('Pick what to compare', '选要对比的')}</h2>
          <ul>
            {WAYS.map(one => (
              <li key={one.id}>
                {/* eslint-disable-next-line atom63/no-raw-control -- a whole row, as the others */}
                <button
                  aria-pressed={shown.includes(one.id)}
                  className="way"
                  onClick={() => {
                    const other = shown.indexOf(one.id)
                    if (other >= 0) setPlace(other)
                    else onShow(shown.map((was, i) => (i === place ? one.id : was)))
                  }}
                  onPointerEnter={() => void load(one.id)}
                  onPointerLeave={() => leave(one.id)}
                  type="button"
                >
                  <Splice way={one} />
                  <span className="way-words">{one.name[lang]}</span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      ) : (
        <section className="sheet-how">
          <h2>{say('How to do it', '怎么做')}</h2>
          <ol className="steps">
            {way.steps.map(({ at: when, ...step }) => (
              <li key={step.en}>
                {when ? (
                  // eslint-disable-next-line atom63/no-raw-control -- a whole step, lit while its moment plays
                  <button
                    className="step"
                    data-from={when[0]}
                    data-to={when[1]}
                    onClick={() => stage.current?.playFrom(when[0])}
                    type="button"
                  >
                    {step[lang]}
                  </button>
                ) : (
                  <p className="step">{step[lang]}</p>
                )}
              </li>
            ))}
          </ol>
        </section>
      )}
    </div>
  )
}
