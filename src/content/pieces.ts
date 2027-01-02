import { EXPLORE, type Explore, filmPath, pagePath, visibleExplore } from './explore'
import { type Field, FIELDS } from './fields'
import { type Tip, visibleTips } from './tips'

export { pagePath }

/** What the lists hold. */
export type Piece = Tip | Explore

export const isExplore = (piece: Piece): piece is Explore => piece.kind === EXPLORE

/** What a reader comes for: a set of rules to look things up in, one thing to do, or work to look at. */
export const formOf = (piece: Piece) =>
  isExplore(piece) ? (piece.page ? 'Pattern' : 'Inspiration') : 'Tip'

/** What a shared link to it shows: the still of its first film. */
export const pictureOf = ({ id, films }: Explore) => filmPath(id, films[0], 'jpg')

/**
 * The newest work, then both kinds spread evenly through each other, however many there are of each. Each keeps
 * its own order.
 */
export function mix(tips: Tip[], [newest, ...explore]: Explore[]): Piece[] {
  const spread = (all: Piece[]) => all.map((piece, at) => ({ piece, at: (at + 0.5) / all.length }))
  const rest = [...spread(tips), ...spread(explore)].sort((a, b) => a.at - b.at)
  return [...(newest ? [newest] : []), ...rest.map(({ piece }) => piece)]
}

/** The pieces of a field in the order of its page: part by part, and the patterns of a part first. */
export function piecesIn({ id, groups }: Field, pieces: Piece[]): Piece[] {
  const own = pieces.filter(piece => piece.field === id)
  const ordered = mix(
    own.filter((piece): piece is Tip => !isExplore(piece)),
    own.filter(isExplore)
  )
  const rank = (piece: Piece) =>
    (groups?.indexOf(piece.group ?? '') ?? 0) * 2 + (formOf(piece) === 'Pattern' ? 0 : 1)
  return ordered.sort((a, b) => rank(a) - rank(b))
}

/** Everything, field by field. */
export function visiblePieces(drafts: boolean): Piece[] {
  const all = [...visibleTips(drafts), ...visibleExplore(drafts)]
  return FIELDS.flatMap(field => piecesIn(field, all))
}
