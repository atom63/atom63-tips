import { useRef, useState } from 'react'
import { Button } from '@atom63/ui-react'
import { Link } from '@tanstack/react-router'
import { LoaderCircle, Pause, Play } from 'lucide-react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'

import { Choice } from '@/components/demo-frame'
import type { Explore } from '@/content/explore'
import { formOf } from '@/content/pieces'
import { LEAVE, MOVE } from '@/lib/moves'
import { useSeen } from '@/lib/seen'
import { Prompt, Take } from './card'
import { Film } from './film'

const DATE = new Intl.DateTimeFormat('en', { dateStyle: 'long', timeZone: 'UTC' })

/** The film of a piece on a door. */
export function SmallFilm({ explore, playing }: { explore: Explore; playing: boolean }) {
  const frame = useRef<HTMLDivElement>(null)
  const seen = useSeen(frame)
  const calm = useReducedMotion()
  return (
    <div className="mini" ref={frame}>
      <Film film={explore.films[0]} id={explore.id} playing={playing && seen && !calm} silent />
    </div>
  )
}

/** A piece of Explore opened: the work first, and beside it what it is. */
export function Work({ explore }: { explore: Explore }) {
  const { id, films, line, made, page, prompt, title } = explore
  const [name, setName] = useState(films[0].name)
  const [playing, setPlaying] = useState(!useReducedMotion())
  /** The films that have moved. Until then it's a still, and the button says the film is on its way. */
  const [started, setStarted] = useState<readonly string[]>([])
  const film = films.find(one => one.name === name) ?? films[0]
  const state = !playing ? 'paused' : started.includes(film.file) ? 'playing' : 'loading'

  return (
    <>
      <div className="work-films">
        <div className="work-film">
          <AnimatePresence initial={false}>
            <motion.div
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, transition: { ...LEAVE, delay: 0.2 } }}
              initial={{ opacity: 0 }}
              key={film.file}
              transition={{ duration: 0.2 }}
            >
              <Film
                film={film}
                id={id}
                onRefused={() => setPlaying(false)}
                onStarted={() => setStarted(before => [...before, film.file])}
                playing={playing}
              />
            </motion.div>
          </AnimatePresence>
        </div>
        <div className="work-bar">
          {films.length > 1 ? (
            <Choice
              label="Version"
              onChange={setName}
              options={films.map(one => one.name)}
              value={name}
            />
          ) : null}
          <Button
            aria-busy={state === 'loading'}
            aria-label={playing ? 'Pause' : 'Play'}
            onClick={() => setPlaying(!playing)}
            size="icon"
            tone="muted"
            variant="ghost"
          >
            <AnimatePresence initial={false} mode="popLayout">
              <motion.span
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.6, transition: LEAVE }}
                initial={{ opacity: 0, scale: 0.6 }}
                key={state}
                transition={MOVE}
              >
                {state === 'paused' ? <Play aria-hidden /> : null}
                {state === 'playing' ? <Pause aria-hidden /> : null}
                {state === 'loading' ? <LoaderCircle aria-hidden className="loader" /> : null}
              </motion.span>
            </AnimatePresence>
          </Button>
        </div>
      </div>
      <div className="side work-words">
        <p className="muted">
          {formOf(explore)}, <time dateTime={made}>{DATE.format(new Date(made))}</time>
        </p>
        <h2 id="tip-title">{title}</h2>
        <p>{line}</p>
        {page ? (
          <Button
            className="work-page"
            render={
              <Link params={{ page: page.name }} to="/play/$page">
                {page.label}
              </Link>
            }
            size="md"
            variant="outline"
          />
        ) : null}
        <Take id={id} prompt={prompt} />
        <Prompt text={prompt} />
      </div>
    </>
  )
}
