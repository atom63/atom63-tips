import { Button } from '@atom63/ui-react'
import { Link } from '@tanstack/react-router'

import { AppLogo } from '@/components/app-logo'
import { FOLLOW } from './follow'
import { ThemeToggle } from './theme-toggle'

/** The site's name, the theme and the one thing to do. On the wall it is the top of the headline's tile. */
export function Bar() {
  return (
    <header className="bar">
      <Link aria-label="ATOM63 Tips" className="bar-link" params={{ tip: undefined }} to="/{-$tip}">
        <AppLogo />
        Tips
      </Link>
      <div className="bar-end">
        <ThemeToggle />{' '}
        <Button
          render={
            <a href={FOLLOW} rel="noopener" target="_blank">
              Follow on X<span className="sr-only"> (opens in a new tab)</span>
            </a>
          }
        />
      </div>{' '}
    </header>
  )
}
