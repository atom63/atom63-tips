import { type RefObject, useEffect, useState } from 'react'

/** Whether any of it is on the screen. */
export function useSeen(ref: RefObject<HTMLElement | null>) {
  const [seen, setSeen] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const shows = new IntersectionObserver(all => setSeen(all.at(-1)?.isIntersecting ?? false))
    shows.observe(el)
    return () => shows.disconnect()
  }, [ref])
  return seen
}
