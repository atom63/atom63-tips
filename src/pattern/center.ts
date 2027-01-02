import { useCallback, useEffect, useState } from 'react'

/** How long the page has to be still before another one plays, so that a fast scroll starts none. */
const STILL = 180

/**
 * Without a pointer to point with, the plate in the middle of the screen plays: one at a time, and along its
 * row from one to the next. Gives the one that plays, and what to call when its film is over.
 */
export function useCenter(on: boolean) {
  const [id, setId] = useState<string>()

  useEffect(() => {
    if (!on) return
    const touch = matchMedia('(hover: none)')
    const calm = matchMedia('(prefers-reduced-motion: reduce)')
    let timer = 0
    const look = () => {
      const row = touch.matches && !calm.matches ? middle() : []
      // The row that is playing goes on from where it is.
      setId(was => (was && row.includes(was) ? was : row[0]))
    }
    const wait = () => {
      clearTimeout(timer)
      timer = window.setTimeout(look, STILL)
    }
    wait()
    addEventListener('scroll', wait, { passive: true })
    addEventListener('resize', wait)
    touch.addEventListener('change', wait)
    calm.addEventListener('change', wait)
    return () => {
      clearTimeout(timer)
      removeEventListener('scroll', wait)
      removeEventListener('resize', wait)
      touch.removeEventListener('change', wait)
      calm.removeEventListener('change', wait)
      setId(undefined)
    }
  }, [on])

  /** On to the next in the row. False where there is no other, so that the same one starts again. */
  const next = useCallback(() => {
    const row = middle()
    const then = row[(row.indexOf(id ?? '') + 1) % row.length]
    setId(then)
    return then !== id
  }, [id])

  return [id, next] as const
}

/** The plates of the row nearest the middle of the screen, if their pictures are all in sight. */
function middle() {
  const all = [...document.querySelectorAll<HTMLElement>('[data-plate]')].map(plate => {
    const { top, bottom } = (plate.querySelector('.plate-picture') ?? plate).getBoundingClientRect()
    return { id: plate.dataset.plate ?? '', top, bottom }
  })
  const seen = all.filter(({ top, bottom }) => top >= 0 && bottom <= innerHeight)
  const far = ({ top, bottom }: { top: number; bottom: number }) =>
    Math.abs((top + bottom - innerHeight) / 2)
  const near = Math.min(...seen.map(far))
  const first = seen.find(plate => far(plate) === near)
  return first ? seen.filter(plate => Math.abs(plate.top - first.top) < 2).map(({ id }) => id) : []
}
