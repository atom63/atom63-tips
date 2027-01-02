import { createFileRoute, notFound } from '@tanstack/react-router'

import { isExplore, visiblePieces } from '@/content/pieces'
import { Bar } from '@/pages/bar'
import { MotionTabs } from '@/pages/motion-tabs'
import { PATTERNS } from '@/pattern/patterns'
import { SITE_NAME } from '../../config/site'

/** A pattern with a page of its own. */
export const Route = createFileRoute('/play/$page')({
  loader: ({ params: { page } }) => {
    const known = visiblePieces(__DRAFTS__).some(one => isExplore(one) && one.page?.name === page)
    // eslint-disable-next-line @typescript-eslint/only-throw-error -- how TanStack Router says "no such page"
    if (!known) throw notFound()
  },
  component: Page,
  // On a slow network its code can take a while after the press.
  pendingMs: 250,
  pendingComponent: Coming,
})

/** The page before its code is here: its name, and the room for what comes. */
function Coming() {
  const { page } = Route.useParams()
  const piece = visiblePieces(__DRAFTS__).find(one => isExplore(one) && one.page?.name === page)
  return (
    <div className="page coming">
      <Bar />
      <MotionTabs />
      <main aria-busy>
        <header className="cover">
          <h1>{piece?.title}</h1>
        </header>
        <div aria-hidden>
          {Array.from({ length: 8 }, (_, at) => (
            <i key={at} />
          ))}
        </div>
      </main>
    </div>
  )
}

function Page() {
  const { page } = Route.useParams()
  const Pattern = PATTERNS[page]
  const piece = visiblePieces(__DRAFTS__).find(one => isExplore(one) && one.page?.name === page)
  return (
    <>
      <title>{`${piece?.title ?? ''} | ${SITE_NAME}`}</title>
      {Pattern ? <Pattern /> : null}
    </>
  )
}
