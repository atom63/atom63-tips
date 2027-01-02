import { Link } from '@tanstack/react-router'

import { type Field, FIELDS } from '@/content/fields'
import { isExplore, type Piece, piecesIn } from '@/content/pieces'
import { TOOLS, toolPath } from '@/content/tools'
import { SITE_HEADLINE } from '../../config/site'
import { Bar } from './bar'
import { Foot } from './foot'
import { Mini } from './mini'
import { SmallFilm } from './work'

/** What a door shows of what is behind it. */
const SHOWN = 3

/** A door for each field. However much is behind them, this page stays as long as it is. */
export function Home({ pieces }: { pieces: Piece[] }) {
  return (
    <div className="page">
      <Bar />
      <main>
        <h1 className="intro" id="main" tabIndex={-1}>
          {SITE_HEADLINE[0]} <span>{SITE_HEADLINE[1]}</span>
        </h1>
        <ul className="doors">
          {FIELDS.map(field => (
            <li key={field.id}>
              <Door field={field} pieces={piecesIn(field, pieces)} />
            </li>
          ))}
        </ul>
      </main>
      <Foot />
    </div>
  )
}

function Door({ field: { id, name, view }, pieces }: { field: Field; pieces: Piece[] }) {
  const tools = id === 'tools'
  return (
    <Link className="door" params={{ tip: id }} to="/{-$tip}">
      <h2>{name}</h2>
      {/* eslint-disable-next-line atom63/no-inline-style -- it turns into the title of the field's page */}
      <p style={{ viewTransitionName: `view-${id}` }}>{view}</p>
      <div aria-hidden className="door-shown">
        {tools
          ? TOOLS.flatMap(({ name, picture, shows }) =>
              picture
                ? [
                    <img
                      alt=""
                      data-shows={shows}
                      key={name}
                      src={import.meta.env.BASE_URL + toolPath(picture)}
                    />,
                  ]
                : []
            ).slice(0, SHOWN)
          : pieces.slice(0, SHOWN).map(piece =>
              isExplore(piece) ? (
                <div key={piece.id}>
                  <SmallFilm explore={piece} playing />
                </div>
              ) : (
                <div data-ground={piece.hue} key={piece.id}>
                  <Mini playing tip={piece} />
                </div>
              )
            )}
      </div>
    </Link>
  )
}
