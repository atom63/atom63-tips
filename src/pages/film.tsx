import { useEffect, useEffectEvent, useRef, useState } from 'react'

import { blurOf, type Film as FilmFile, filmPath } from '@/content/explore'

interface FilmProps {
  id: string
  film: FilmFile
  playing: boolean
  /** In a list the title says what it is. */
  silent?: boolean
  /** It moves for the first time. */
  onStarted?: () => void
  /** The browser doesn't let it play by itself, to save power for one. */
  onRefused?: () => void
}

/** A film of a piece. It only loads once it plays, and until then it's its first frame, over a blur of that frame. */
export function Film({ id, film, playing, silent, onStarted, onRefused }: FilmProps) {
  const video = useRef<HTMLVideoElement>(null)
  const [still, setStill] = useState<'waiting' | 'ready' | 'failed'>('waiting')
  const [started, setStarted] = useState(false)
  const refused = useEffectEvent((error: unknown) => {
    // Paused before it could start is not a no.
    if (error instanceof DOMException && error.name === 'NotAllowedError') onRefused?.()
  })

  useEffect(() => {
    const el = video.current
    if (!el) return
    if (!playing) {
      el.pause()
      return
    }
    el.play().catch(refused)
  }, [playing])

  return (
    <div
      aria-hidden={silent}
      aria-label={silent ? undefined : film.alt}
      className="film"
      data-waiting={(still === 'waiting' && !started) || undefined}
      role={silent ? undefined : 'img'}
    >
      <img alt="" className="film-blur" src={blurOf(id, film)} />
      <img
        alt=""
        data-ready={still === 'ready' || undefined}
        decoding="async"
        loading="lazy"
        onError={() => setStill('failed')}
        onLoad={() => setStill('ready')}
        src={import.meta.env.BASE_URL + filmPath(id, film, 'jpg')}
      />
      <video
        data-ready={started || undefined}
        loop
        muted
        onPlaying={() => {
          if (started) return
          setStarted(true)
          onStarted?.()
        }}
        playsInline
        preload="none"
        ref={video}
        src={import.meta.env.BASE_URL + filmPath(id, film, 'mp4')}
        tabIndex={-1}
      />
    </div>
  )
}
