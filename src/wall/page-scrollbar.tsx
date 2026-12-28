import { useEffect, useRef, useState } from 'react'

/** The shortest the thumb gets, in px. */
const SHORTEST = 40

/*
 * The page's own scrollbar, drawn over the page. The browser's takes a strip of its width, so the page would jump
 * each time a tip opens. The page still scrolls by itself, with every key and gesture; this only shows where it is,
 * while it scrolls or the pointer is at the edge. A touch screen has one like it already.
 */
export function PageScrollbar() {
  const rail = useRef<HTMLDivElement>(null)
  const thumb = useRef<HTMLDivElement>(null)
  const grab = useRef<number>(undefined)
  const [scrolling, setScrolling] = useState(false)

  useEffect(() => {
    const hovers = matchMedia('(hover: hover)')
    let idle: ReturnType<typeof setTimeout> | undefined
    const place = () => {
      // On a touch screen it isn't there.
      if (!rail.current || !thumb.current || !hovers.matches) return
      const { scrollHeight, clientHeight } = document.documentElement
      const length = rail.current.clientHeight
      const size = Math.max(SHORTEST, (length * clientHeight) / scrollHeight)
      const far = scrollHeight - clientHeight
      rail.current.hidden = far <= 0
      thumb.current.style.blockSize = `${size}px`
      thumb.current.style.translate = `0 ${far > 0 ? (scrollY / far) * (length - size) : 0}px`
    }
    const scrolled = () => {
      if (!hovers.matches) return
      place()
      setScrolling(true)
      clearTimeout(idle)
      idle = setTimeout(() => setScrolling(false), 700)
    }
    const resized = new ResizeObserver(place)
    resized.observe(document.documentElement)
    resized.observe(document.body)
    addEventListener('scroll', scrolled, { passive: true })
    return () => {
      clearTimeout(idle)
      resized.disconnect()
      removeEventListener('scroll', scrolled)
    }
  }, [])

  return (
    <div aria-hidden className="page-scrollbar" data-scrolling={scrolling} ref={rail}>
      <div
        onLostPointerCapture={() => {
          grab.current = undefined
        }}
        onPointerDown={event => {
          event.preventDefault()
          event.currentTarget.setPointerCapture(event.pointerId)
          grab.current = event.clientY - event.currentTarget.getBoundingClientRect().top
        }}
        onPointerMove={event => {
          if (grab.current === undefined || !rail.current) return
          const { top, height } = rail.current.getBoundingClientRect()
          const { scrollHeight, clientHeight } = document.documentElement
          const share =
            (event.clientY - grab.current - top) / (height - event.currentTarget.offsetHeight)
          scrollTo({ top: share * (scrollHeight - clientHeight), behavior: 'instant' })
        }}
        ref={thumb}
      />
    </div>
  )
}
