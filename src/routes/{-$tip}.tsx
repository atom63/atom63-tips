import { useEffect, useRef } from 'react'
import { createFileRoute, notFound } from '@tanstack/react-router'

import { fieldOf } from '@/content/fields'
import { isExplore, visiblePieces } from '@/content/pieces'
import { FieldPage } from '@/pages/field-page'
import { Home } from '@/pages/home'
import { Picture } from '@/pages/picture'
import { TipFilm } from '@/pages/tip-film'
import { HOME_TITLE, SITE_NAME } from '../../config/site'

const PIECES = visiblePieces(__DRAFTS__)

/** The home page, a field, or a field with the piece in the address open over it. */
export const Route = createFileRoute('/{-$tip}')({
  validateSearch: ({ picture }: Record<string, unknown>): { picture?: 'film' | true } =>
    __DRAFTS__ && picture ? { picture: picture === 'film' ? 'film' : true } : {},
  loader: ({ params: { tip } }) => {
    // eslint-disable-next-line @typescript-eslint/only-throw-error -- how TanStack Router says "no such page"
    if (tip && !fieldOf(tip) && !PIECES.some(({ id }) => id === tip)) throw notFound()
  },
  component: Page,
})

function Page() {
  const { tip: address = '' } = Route.useParams()
  const { picture } = Route.useSearch()
  const open = PIECES.find(piece => piece.id === address)
  const field = fieldOf(open?.field ?? address)

  // A new page starts at its title for the keyboard and for a screen reader too, not on the link that is gone.
  const page = field?.id ?? 'home'
  const was = useRef(page)
  useEffect(() => {
    if (was.current === page) return
    was.current = page
    document.getElementById('main')?.focus({ preventScroll: true })
  }, [page])

  if (picture && open && !isExplore(open))
    return picture === 'film' ? <TipFilm tip={open} /> : <Picture tip={open} />
  const title = open?.title ?? field?.name
  return (
    <>
      <title>{title ? `${title} | ${SITE_NAME}` : HOME_TITLE}</title>
      {field ? (
        <FieldPage field={field} key={field.id} open={open} pieces={PIECES} />
      ) : (
        <Home pieces={PIECES} />
      )}
    </>
  )
}
