import { blurOf, FILES, type Way } from '@/content/transitions'
import { useArrived } from './arrived'

/** The last picture before the cut and the first after it, in two pieces where the film is cut. */
export function Splice({ way }: { way: Way }) {
  const name = `splice-${way.id}`
  const url = `${FILES}${name}.jpg`
  const arrived = useArrived(url) !== 'waiting'
  return (
    <span
      className="splice"
      data-cut={way.cut !== null || undefined}
      data-waiting={!arrived || undefined}
      // eslint-disable-next-line atom63/no-inline-style -- a picture of its own for each way
      style={
        { '--blur': `url(${blurOf(name)})`, '--picture': `url(${url})` } as React.CSSProperties
      }
    >
      <i />
      <i />
    </span>
  )
}
