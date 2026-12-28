import { Button } from '@atom63/ui-react'
import { Link } from '@tanstack/react-router'

import { AppLogo } from '@/components/app-logo'
import { FOLLOW } from './follow'
import { ThemeToggle } from './theme-toggle'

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
              Follow<span className="sr-only"> on X (opens in a new tab)</span>
            </a>
          }
        />
      </div>{' '}
    </header>
  )
}
