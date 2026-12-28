import { memo, useEffect, useRef, useState } from 'react'
import { createLink, Link } from '@tanstack/react-router'
import { motion } from 'motion/react'

import { isExplore, type Piece } from '@/content/pieces'
import { LEAVE, MOVE } from '@/lib/moves'
import { Mini } from './mini'
import { SmallFilm } from './work'

const MovingLink = createLink(motion.a)

interface TileProps {
  piece: Piece
  /** On the screen from the start, so it doesn't wait to find that out. */
  first: boolean
  /** It is open. */
  open: boolean
  playing: boolean
  large: boolean
}

/**
 * A piece on the wall. Only the ones near the screen have their demo or film and can move, which keeps a long wall quick. The
 * others are plain links in the same place, so they can still be searched and read out.
 */
export const Tile = memo(function Tile({ piece, first, open, playing, large }: TileProps) {
  const place = useRef<HTMLLIElement>(null)
  const [near, setNear] = useState(first)
  /** It has been near, so it can move from now on. Taking that back costs more than it saves. */
  const [came, setCame] = useState<'first' | 'unseen' | 'seen' | undefined>(
    first ? 'first' : undefined
  )

  useEffect(() => {
    const el = place.current
    if (!el) return
    const comes = new IntersectionObserver(
      all => {
        const last = all.at(-1)
        if (!last) return
        setNear(last.isIntersecting)
        if (!last.isIntersecting) return
        const { top, bottom } = last.boundingClientRect
        const seen = top < innerHeight && bottom > 0
        setCame(was => was ?? (seen ? 'seen' : 'unseen'))
      },
      { rootMargin: '400px' }
    )
    comes.observe(el)
    return () => comes.disconnect()
  }, [])

  const explore = isExplore(piece)
  const link = {
    'data-ground': explore ? undefined : piece.hue,
    'data-kind': piece.kind,
    'data-tip': piece.id,
    params: { tip: piece.id },
    resetScroll: false,
    to: '/{-$tip}',
  } as const

  const small = explore ? (
    <SmallFilm explore={piece} playing={playing} />
  ) : (
    <Mini playing={playing} tip={piece} />
  )
  const words = (
    <span>
      {piece.title}
      {explore ? <span className="sr-only">, Explore</span> : null}
    </span>
  )

  return (
    <motion.li
      data-large={large || undefined}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: LEAVE }}
      initial={{ opacity: 0 }}
      ref={place}
    >
      {came || open ? (
        <MovingLink
          {...link}
          className="wall-tile"
          data-came={came}
          layoutId={piece.id}
          // eslint-disable-next-line atom63/no-inline-style -- Motion keeps a radius round while it scales only from here
          style={{ borderRadius: 20 }}
          transition={MOVE}
        >
          {explore ? null : <b>{piece.number}</b>}
          {near || open ? small : <div className="mini" />}
          {words}
        </MovingLink>
      ) : (
        <Link {...link} className="wall-tile" data-far>
          {explore ? null : <b>{piece.number}</b>}
          {words}
        </Link>
      )}
    </motion.li>
  )
})
