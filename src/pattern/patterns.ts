import type { JSX } from 'react'

import { TransitionsPage } from './transitions-page'

/** The patterns, by the name their piece gives them. */
export const PATTERNS: Record<string, (() => JSX.Element) | undefined> = {
  transitions: TransitionsPage,
}
