import { useEffect, useRef, useState } from 'react'
import {
  Button,
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
  SegmentedControl,
} from '@atom63/ui-react'
import { useNavigate } from '@tanstack/react-router'
import { Search, X } from 'lucide-react'
import { AnimatePresence, LayoutGroup, motion } from 'motion/react'

import { EXPLORE } from '@/content/explore'
import { isExplore, type Piece } from '@/content/pieces'
import { KINDS } from '@/content/tips'
import { LEAVE, MOVE } from '@/lib/moves'
import { Bar } from './bar'
import { Opened } from './opened'
import { Tile } from './tile'

/** More than fit on a screen at first. */
const FIRST = 12
const ALL = 'All'
const FILTERS = [ALL, EXPLORE, ...KINDS].map(kind => ({ label: kind, value: kind }))

/** Everything at once, what is on the screen playing. Press a tile and it grows into its piece, at its own address. */
export function Wall({ pieces, open }: { pieces: Piece[]; open: Piece | undefined }) {
  const navigate = useNavigate()
  const wall = useRef<HTMLUListElement>(null)
  const search = useRef<HTMLInputElement>(null)
  const [words, setWords] = useState('')
  const [kind, setKind] = useState(ALL)
  const wanted = words.trim().toLowerCase()
  const found = pieces.filter(
    piece =>
      (kind === ALL || piece.kind === kind) &&
      `${isExplore(piece) ? '' : piece.number} ${piece.title} ${piece.line}`
        .toLowerCase()
        .includes(wanted)
  )
  const close = () =>
    void navigate({ to: '/{-$tip}', params: { tip: undefined }, resetScroll: false })

  // The focus goes back to the tile the tip came from, with the page's own Back too.
  const id = open?.id
  useEffect(() => {
    if (!id) return
    const list = wall.current
    return () => list?.querySelector<HTMLElement>(`[data-tip="${id}"]`)?.focus()
  }, [id])

  return (
    <>
      <div inert={open !== undefined}>
        <Bar />
        <main className="wall-place" id="main" tabIndex={-1}>
          <div className="wall-head">
            <h1>What I ask agents for, and what I make with them</h1>
            <div className="filter">
              <InputGroup>
                <InputGroupAddon>
                  <Search aria-hidden size={16} />
                </InputGroupAddon>
                <InputGroupInput
                  aria-label="Search the wall"
                  onChange={event => setWords(event.target.value)}
                  placeholder="Search"
                  ref={search}
                  type="search"
                  value={words}
                />
                <AnimatePresence>
                  {words ? (
                    <motion.div
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.8, transition: LEAVE }}
                      initial={{ opacity: 0, scale: 0.8 }}
                      transition={MOVE}
                    >
                      <InputGroupAddon align="inline-end">
                        <InputGroupButton
                          aria-label="Clear the search"
                          onClick={() => {
                            setWords('')
                            search.current?.focus()
                          }}
                          size="icon-xs"
                        >
                          <X aria-hidden />
                        </InputGroupButton>
                      </InputGroupAddon>
                    </motion.div>
                  ) : null}
                </AnimatePresence>
              </InputGroup>
              <SegmentedControl
                aria-label="Kind"
                items={FILTERS}
                onValueChange={value => setKind(String(value))}
                value={kind}
              />
            </div>
          </div>
          <LayoutGroup>
            <ul className="wall" ref={wall}>
              <AnimatePresence initial={false}>
                {found.map(piece => (
                  <Tile
                    first={pieces.indexOf(piece) < FIRST}
                    key={piece.id}
                    open={piece === open}
                    playing={!open}
                    piece={piece}
                  />
                ))}
              </AnimatePresence>
            </ul>
            <div role="status">
              <AnimatePresence>
                {found.length === 0 ? (
                  <motion.div
                    animate={{ opacity: 1 }}
                    className="no-match"
                    exit={{ opacity: 0, transition: LEAVE }}
                    initial={{ opacity: 0 }}
                    transition={{ ...MOVE, delay: 0.12 }}
                  >
                    <p>Nothing matches that.</p>
                    <Button
                      onClick={() => {
                        setWords('')
                        setKind(ALL)
                      }}
                      variant="outline"
                    >
                      Show everything
                    </Button>
                  </motion.div>
                ) : null}
              </AnimatePresence>
            </div>
            <motion.p className="muted" layout="position" transition={MOVE}>
              Longer pieces are in{' '}
              {/* eslint-disable-next-line atom63/no-raw-control -- a link inside a line of text, without a button's box */}
              <a
                className="text-link"
                href="https://notes.atom63.io"
                rel="noopener"
                target="_blank"
              >
                Design with agents<span className="sr-only"> (opens in a new tab)</span>
              </a>
            </motion.p>
          </LayoutGroup>
        </main>
      </div>
      <AnimatePresence>
        {open ? <Opened key={open.id} onClose={close} piece={open} /> : null}
      </AnimatePresence>
    </>
  )
}
