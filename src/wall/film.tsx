import { useEffect, useRef } from 'react'

import { type Film as FilmFile, filmPath } from '@/content/explore'

interface FilmProps {
  id: string
  film: FilmFile
  playing: boolean
  /** On the wall the title says what it is. */
  silent?: boolean
}

/** A film of a piece. It only loads once it plays, and until then it's its first frame. */
export function Film({ id, film, playing, silent }: FilmProps) {
  const video = useRef<HTMLVideoElement>(null)

  useEffect(() => {
    const el = video.current
    if (!el) return
    if (!playing) {
      el.pause()
      return
    }
    // The browser may say no, to save power for one. The first frame stays.
    el.play().catch(() => undefined)
  }, [playing])

  return (
    <video
      aria-hidden={silent}
      aria-label={silent ? undefined : film.alt}
      className="film"
      loop
      muted
      playsInline
      poster={import.meta.env.BASE_URL + filmPath(id, film, 'jpg')}
      preload="none"
      ref={video}
      role={silent ? undefined : 'img'}
      src={import.meta.env.BASE_URL + filmPath(id, film, 'mp4')}
      tabIndex={-1}
    />
  )
}
