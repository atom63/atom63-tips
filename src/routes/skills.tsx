import { createFileRoute } from '@tanstack/react-router'

import { COMPARISON } from '@/content/comparison-head'
import { Comparison } from '@/pages/comparison'
import { SITE_NAME } from '../../config/site'

/** What the skills change, behind the Skills on /tools. */
export const Route = createFileRoute('/skills')({ component: Page })

function Page() {
  return (
    <>
      <title>{`${COMPARISON.title} | ${SITE_NAME}`}</title>
      <Comparison />
    </>
  )
}
