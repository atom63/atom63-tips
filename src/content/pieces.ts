import { EXPLORE, type Explore, filmPath, pagePath, visibleExplore } from './explore'
import { type Tip, visibleTips } from './tips'

export { pagePath }

/** What stands on the wall. */
export type Piece = Tip | Explore

export const isExplore = (piece: Piece): piece is Explore => piece.kind === EXPLORE

/** What a shared link to it shows: the still of its first film. */
export const pictureOf = ({ id, films }: Explore) => filmPath(id, films[0], 'jpg')

/**
 * The newest of Explore, then both kinds spread evenly through each other, however many there are of each. Each keeps
 * its own order.
 */
export function mix(tips: Tip[], [newest, ...explore]: Explore[]): Piece[] {
  const spread = (all: Piece[]) => all.map((piece, at) => ({ piece, at: (at + 0.5) / all.length }))
  const rest = [...spread(tips), ...spread(explore)].sort((a, b) => a.at - b.at)
  return [...(newest ? [newest] : []), ...rest.map(({ piece }) => piece)]
}

export const visiblePieces = (drafts: boolean) => mix(visibleTips(drafts), visibleExplore(drafts))
