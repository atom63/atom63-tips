import { Link } from '@tanstack/react-router'

import { FIELDS } from '@/content/fields'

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
          to="/{-$tip}"
        >
          {name}
        </Link>
      ))}
    </nav>
  )
}
