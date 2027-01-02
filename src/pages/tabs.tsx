import { Link } from '@tanstack/react-router'
import { motion } from 'motion/react'

import { FIELDS } from '@/content/fields'
import { MOVE } from '@/lib/moves'

interface TabsProps {
  /** The field you are in. */
  here: string
  /** On a page behind the field's own, its tab is the way back. */
  behind?: boolean
}

export function Tabs({ here, behind = false }: TabsProps) {
  return (
    <nav aria-label="Fields" className="tabs">
      {FIELDS.map(({ id, name }) => (
        // The field of an open piece is still the one you are in.
        <Link
          aria-current={id === here ? (behind ? 'true' : 'page') : undefined}
          className="tab"
          // The router says it a moment early, and then two would be the one.
          data-here={id === here || undefined}
          key={id}
          params={{ tip: id }}
          // You see the tabs when you press one, so the page is near its top, and going there would be a jump.
          resetScroll={false}
          to="/{-$tip}"
        >
          {id === here ? (
            <motion.span className="tab-plate" layoutId="tab" transition={MOVE} />
          ) : null}
          {name}
        </Link>
      ))}
    </nav>
  )
}
