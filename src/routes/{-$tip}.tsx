import { createFileRoute, notFound } from '@tanstack/react-router'

import { isExplore, visiblePieces } from '@/content/pieces'
import { Picture } from '@/wall/picture'
import { Wall } from '@/wall/wall'

const PIECES = visiblePieces(__DRAFTS__)

/** The wall of everything, with the piece in the address open over it. */
export const Route = createFileRoute('/{-$tip}')({
  validateSearch: ({ picture }: Record<string, unknown>): { picture?: true } =>
    __DRAFTS__ && picture ? { picture: true } : {},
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
  if (picture && open && !isExplore(open)) return <Picture tip={open} />
  return (
    <>
      <title>{open ? `${open.title} | Tips by ATOM63` : 'Tips by ATOM63'}</title>
      <Wall open={open} pieces={PIECES} />
    </>
  )
}
