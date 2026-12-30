import { createFileRoute, notFound } from '@tanstack/react-router'

import { isExplore, visiblePieces } from '@/content/pieces'
import { TipFilm } from '@/wall/tip-film'
import { Picture } from '@/wall/picture'
import { Wall } from '@/wall/wall'
import { HOME_TITLE, SITE_NAME } from '../../config/site'

const PIECES = visiblePieces(__DRAFTS__)

/** The wall of everything, with the piece in the address open over it. */
export const Route = createFileRoute('/{-$tip}')({
  validateSearch: ({ picture }: Record<string, unknown>): { picture?: 'film' | true } =>
    __DRAFTS__ && picture ? { picture: picture === 'film' ? 'film' : true } : {},
  loader: ({ params }) => {
    // eslint-disable-next-line @typescript-eslint/only-throw-error -- how TanStack Router says "no such page"
    if (params.tip && !PIECES.some(({ id }) => id === params.tip)) throw notFound()
  },
  component: Home,
})

function Home() {
  const { tip: id } = Route.useParams()
  const { picture } = Route.useSearch()
  const open = PIECES.find(piece => piece.id === id)
  if (picture && open && !isExplore(open))
    return picture === 'film' ? <TipFilm tip={open} /> : <Picture tip={open} />
  return (
    <>
      <title>{open ? `${open.title} | ${SITE_NAME}` : HOME_TITLE}</title>
      <Wall open={open} pieces={PIECES} />
    </>
  )
}
