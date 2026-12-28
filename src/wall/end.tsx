import { Button } from '@atom63/ui-react'
import { motion } from 'motion/react'

import { MOVE } from '@/lib/moves'
import { FOLLOW } from './follow'
import { COLUMNS, endSpan } from './plan'

/** The last thing on the wall. It takes what is left of the last row, on every number of columns. */
export function End({ total }: { total: number }) {
  const spans = Object.fromEntries(
    COLUMNS.map(columns => [`--span-${columns}`, endSpan(total, columns)])
  )
  return (
    <motion.li
      className="wall-end"
      layout="position"
      // eslint-disable-next-line atom63/no-inline-style -- how wide it is depends on how many pieces there are
      style={spans}
      transition={MOVE}
    >
      <h2>Want the next one?</h2>
      <Button
        render={
          <a href={FOLLOW} rel="noopener" target="_blank">
            Follow on X<span className="sr-only"> (opens in a new tab)</span>
          </a>
        }
      />
      <p className="muted">
        Longer pieces are in{' '}
        {/* eslint-disable-next-line atom63/no-raw-control -- a link inside a line of text, without a button's box */}
        <a className="text-link" href="https://notes.atom63.io" rel="noopener" target="_blank">
          Design with agents<span className="sr-only"> (opens in a new tab)</span>
        </a>
      </p>
    </motion.li>
  )
}
