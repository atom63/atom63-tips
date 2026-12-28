import { useEffect, useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'

import type { Tip } from '@/content/tips'
import { AutoContext, FILM } from '@/lib/auto'
import { MOVE } from '@/lib/moves'
import { SITE_URL } from '../../config/site'

/** The room a demo has in the film, in px. */
const ROOM = [500, 350] as const

export const filmLength = (steps: number) => FILM.turn + steps * FILM.step + FILM.end

/**
 * A tip as a film to post, made for a phone with the sound off: the claim stays on top, one thing changes under it, and
 * a line says what. For scripts/share.mjs, never on the live site.
 */
export function TipFilm({ tip }: { tip: Tip }) {
  const { Demo, film, id, title } = tip
  const { before, after, mark } = film
  const [width, height] = film.size ?? tip.size ?? [400, 290]
  const scale = Math.min(ROOM[0] / width, ROOM[1] / height)
  const beats = useMemo(() => after.map((_, step) => FILM.turn + step * FILM.step), [after])
  const [step, setStep] = useState(0)

  useEffect(() => {
    const timers = [...beats, FILM.turn + after.length * FILM.step].map((beat, at) =>
      setTimeout(() => setStep(at + 1), beat)
    )
    return () => timers.forEach(clearTimeout)
  }, [beats, after.length])

  const over = step > after.length
  const line = step === 0 ? before : after[step - 1]

  return (
    <div
      className="film-page"
      data-after={step > 0 || undefined}
      data-ground={tip.hue}
      data-length={filmLength(after.length)}
    >
      <h1>{title}</h1>
      <p className="film-state">
        <span data-on={step === 0}>Before</span>
        <span data-on={step > 0}>After</span>
      </p>
      <div className="film-room">
        {/* eslint-disable-next-line atom63/no-inline-style -- its size comes from the tip */}
        <div style={{ inlineSize: width, blockSize: height, scale }}>
          <AutoContext value={{ playing: true, beats }}>
            <Demo />
          </AutoContext>
          {mark ? (
            <i
              className="film-mark"
              // eslint-disable-next-line atom63/no-inline-style -- its place comes from the tip
              style={{
                insetInlineStart: mark[0] - mark[2] / 2,
                insetBlockStart: mark[1] - mark[3] / 2,
                inlineSize: mark[2],
                blockSize: mark[3],
              }}
            />
          ) : null}
        </div>
      </div>
      <div className="film-line">
        <AnimatePresence initial={false}>
          <motion.p
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8, transition: { duration: 0.16 } }}
            initial={{ opacity: 0, y: 12 }}
            key={over ? 'end' : line}
            transition={{ ...MOVE, delay: 0.12 }}
          >
            {over ? (
              <>
                Copy the prompt at
                <b>{`${SITE_URL.replace('https://', '')}/${id}`}</b>
              </>
            ) : (
              line
            )}
          </motion.p>
        </AnimatePresence>
      </div>
    </div>
  )
}
