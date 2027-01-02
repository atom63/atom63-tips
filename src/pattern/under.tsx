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

import {
  blurOf,
  FILES,
  type Lang,
  PRINCIPLES,
  SHOWN,
  wayOf,
  type Words,
} from '@/content/transitions'
import { LEAVE } from '@/lib/moves'
import { Swap } from './stage'

/** What stands behind all of them: three closed lines and where they come from. */
export function Under({
  lang,
  markdown,
  missing,
  onShow,
}: {
  lang: Lang
  markdown: string
  missing: boolean
  onShow: (ids: string[]) => void
}) {
  const t = (words: Words) => words[lang]
  const say = (en: string, zh: string) => (lang === 'en' ? en : zh)
  return (
    <>
      <section className="before">
        <Accordion collapsible type="single">
          <AccordionItem value="rules">
            <AccordionTrigger>
              {say('Six rules before you cut', '下刀前的六条原则')}
            </AccordionTrigger>
            <AccordionContent>
              <ol className="rules">
                {PRINCIPLES.map(([claim, why], at) => {
                  const ids = SHOWN[at]
                  const names = ids?.flatMap(id => wayOf(id) ?? []).map(way => t(way.name))
                  return (
                    <li key={claim.en}>
                      <h4>{t(claim)}</h4>
                      <p>{t(why)}</p>
                      {ids && names ? (
                        <Button
                          className="see"
                          onClick={() => onShow(ids)}
                          size="sm"
                          tone="muted"
                          variant="ghost"
                        >
                          <Play aria-hidden />
                          {names.join(say(' next to ', ' 对比 '))}
                        </Button>
                      ) : null}
                    </li>
                  )
                })}
              </ol>
            </AccordionContent>
          </AccordionItem>
          <AccordionItem value="why">
            <AccordionTrigger>
              {say('Why cut at the fastest point', '为什么切在最快处')}
            </AccordionTrigger>
            <AccordionContent>
              <Why lang={lang} />
            </AccordionContent>
          </AccordionItem>
          <AccordionItem value="agent">
            <AccordionTrigger>{say('Give it to your agent', '给你的 agent')}</AccordionTrigger>
            <AccordionContent>
              <p>
                {say(
                  'All 17 in one Markdown file, with timings, code and checks.',
                  '17 种都在一份英文 Markdown 里，带时长、代码和检查。'
                )}
              </p>
              <div className="take">
                <div>
                  <CopyButton
                    className="copy-main"
                    copiedLabel={say('Copied', '已复制')}
                    disabled={!markdown}
                    label={say('Copy the Markdown', '复制 Markdown')}
                    size="md"
                    successMessage={say('Markdown copied', '已复制 Markdown')}
                    value={markdown}
                    variant="secondary"
                  >
                    {say('Copy the Markdown', '复制 Markdown')}
                  </CopyButton>
                  <Button
                    render={
                      <a href={`${FILES}transitions.md`} rel="noopener" target="_blank">
                        {say('Read it', '打开看')}
                      </a>
                    }
                    size="md"
                    variant="outline"
                  />
                </div>
              </div>
              {missing ? (
                <p role="status">
                  {say(
                    'The file did not load. Open it with “Read it”, or reload the page.',
                    '文件没加载出来。点“打开看”，或者刷新页面。'
                  )}
                </p>
              ) : null}
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </section>
      <p className="muted credit">
        {say(
          'None of these are new: common editing moves, put on one scene to compare. Timings are at 24 fps, as a start.',
          '都是常见的剪辑手法，放进同一个场景来比较。时长按 24 fps，当作起点。'
        )}
      </p>
    </>
  )
}

function Why({ lang }: { lang: Lang }) {
  const say = (en: string, zh: string) => (lang === 'en' ? en : zh)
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
      <p className="why-key">{say('Orange is the speed of the camera.', '橙色是镜头的速度。')}</p>
      <div
        className="why-film"
        // eslint-disable-next-line atom63/no-inline-style -- holds its place until its picture is here
        style={{ backgroundImage: `url(${blurOf('way-why')})` }}
      >
        <video
          aria-label={
            lang === 'en'
              ? 'Two joins, one above the other, with the camera speed drawn under each'
              : '上下两种接法，下面画着镜头速度'
          }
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
              <i role="status">
                {say('The film did not load. Try again', '片子没加载出来，点一下重试')}
              </i>
            </motion.span>
          ) : null}
        </AnimatePresence>
        <Button
          aria-busy={waiting}
          aria-label={playing ? say('Pause', '暂停') : say('Play', '播放')}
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
        <p>
          {say(
            'Two full moves: the camera stands still at the cut.',
            '两条完整的移动：切的时候镜头停着。'
          )}
        </p>
        <p>
          {say(
            'One move, split at its fastest: direction and speed carry over.',
            '一条移动，从最快处剪开：方向和速度都接上。'
          )}
        </p>
      </div>
      <p className="muted study">
        {say('In ', '')}
        {/* eslint-disable-next-line atom63/no-raw-control -- a link inside a line of text, without a button's box */}
        <a
          className="text-link"
          href="https://www.mdpi.com/1995-8692/2/2/11"
          rel="noopener"
          target="_blank"
        >
          {say('a small study', '一个 7 人的小研究')}
        </a>
        {say(
          ' of 7 viewers, about a third of cuts inside an action went unnoticed, and about one in ten cuts to a new scene.',
          '里，动作里的切点约三分之一没被发现，换场的约十分之一。'
        )}
      </p>
    </div>
  )
}
