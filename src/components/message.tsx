import type { ReactNode } from 'react'
import { Button } from '@atom63/ui-react'
import { Link } from '@tanstack/react-router'

import { Bar } from '@/wall/bar'

/** A page that only says something: not found, or an error. */
export function Message({ title, children }: { title: string; children: ReactNode }) {
  return (
    <>
      <Bar />
      <main className="message" id="main" tabIndex={-1}>
        <h1>{title}</h1>
        <p className="muted">{children}</p>
        <Button
          render={
            <Link params={{ tip: undefined }} to="/{-$tip}">
              All tips
            </Link>
          }
          variant="outline"
        />
      </main>
    </>
  )
}
