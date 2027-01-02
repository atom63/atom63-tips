import { useEffect, useRef } from 'react'

interface RulerProps {
  /** The part's section in the frame beside it. */
  part: string
  what: 'start' | 'width' | 'drop'
  shown: boolean
}

interface Box {
  x: number
  y: number
  width: number
  height: number
}

/**
 * Two lines and a number over a part, measured in its frame as it runs, so that the number is what is on the screen:
 * where a heading and the words under it start, how wide a button is, or how far it has dropped.
 */
export function Ruler({ part, what, shown }: RulerProps) {
  const root = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = root.current
    const frame = el?.parentElement?.querySelector('iframe')
    const [one, other, label] = el ? ([...el.children] as HTMLElement[]) : []
    if (!shown || !frame || !one || !other || !label) return

    const put = (line: HTMLElement, { x, y, width, height }: Box) => {
      line.style.translate = `${x}px ${y}px`
      line.style.inlineSize = `${width}px`
      line.style.blockSize = `${height}px`
    }
    const say = (words: string, x: number, y: number) => {
      label.textContent = words
      label.style.translate = `${x}px ${y}px`
    }
    let from: number | undefined
    let next = 0

    const measure = () => {
      next = requestAnimationFrame(measure)
      const section = frame.contentDocument?.getElementById(part)
      if (!section) return
      if (what === 'start') {
        const heading = section.querySelector('h3, h2')
        const first = section.querySelector('nav a, nav button')
        const last = section.querySelector('nav li:last-child button, nav a:last-child')
        if (!heading || !first || !last) return
        const top = start(heading)
        const words = start(first)
        const end = last.getBoundingClientRect().bottom
        put(one, { x: top.x - 3, y: top.y, width: 1, height: end - top.y })
        put(other, { x: words.x - 3, y: words.y, width: 1, height: end - words.y })
        const apart = Math.round(words.x - top.x)
        say(`${apart}px`, words.x - 3, end - 2)
        return
      }
      const button = section.querySelector('button[type="submit"]')
      if (!button) return
      const { left, right, top, bottom, width } = button.getBoundingClientRect()
      if (what === 'width') {
        put(one, { x: left, y: bottom + 6, width, height: 1 })
        put(other, { x: left, y: bottom + 3, width: 1, height: 7 })
        say(`${Math.round(width)}px`, left, bottom + 14)
        return
      }
      from ??= top
      put(one, { x: left, y: from, width, height: 1 })
      put(other, { x: right - 12, y: from, width: 1, height: Math.max(0, top - from) })
      // Beside the line where there is room for it, and otherwise above.
      const beside = top - from > 24
      say(`${Math.round(top - from)}px`, right - 56, beside ? (from + top) / 2 - 10 : from - 24)
    }
    measure()
    return () => cancelAnimationFrame(next)
  }, [part, what, shown])

  return (
    <div aria-hidden className="ruler" data-shown={shown || undefined} ref={root}>
      <i />
      <i />
      <span />
    </div>
  )
}

/** Where the words in it start, and not the box around them. */
function start(el: Element) {
  const range = document.createRange()
  range.selectNodeContents(el)
  return range.getBoundingClientRect()
}
