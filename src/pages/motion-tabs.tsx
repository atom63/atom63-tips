import type { ReactNode } from 'react'
import { Link } from '@tanstack/react-router'

import { FIELDS } from '@/content/fields'

/** The fields, on a page that belongs to Motion and is not its list. */
export function MotionTabs({ children }: { children?: ReactNode }) {
  return (
    <nav aria-label="Fields" className="tabs">
      {FIELDS.map(({ id, name }) => (
        <Link
          aria-current={id === 'motion' || undefined}
          className="tab"
          data-here={id === 'motion' || undefined}
          key={id}
          params={{ tip: id }}
          to="/{-$tip}"
        >
          {name}
        </Link>
      ))}
      {children}
    </nav>
  )
}
