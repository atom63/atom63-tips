import { type ReactNode, useEffect, useRef } from 'react'
import { CopyButton } from '@atom63/ui-react'
import { Link, useNavigate } from '@tanstack/react-router'
import { ArrowUpRight } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'

import { type Field, FIELDS } from '@/content/fields'
import { formOf, isExplore, type Piece, piecesIn } from '@/content/pieces'
import { INSTALL, type Tool, TOOL_GROUPS, toolPath, TOOLS } from '@/content/tools'
import { MOVE } from '@/lib/moves'
import { Bar } from './bar'
import { Film } from './film'
import { Foot } from './foot'
import { Mini } from './mini'
import { Opened } from './opened'

interface FieldPageProps {
  field: Field
  pieces: Piece[]
  open: Piece | undefined
}

/** The owner's view of a field, and everything behind it in one list. A piece opens over it, at its own address. */
export function FieldPage({ field, pieces, open }: FieldPageProps) {
  const navigate = useNavigate()
  const list = useRef<HTMLDivElement>(null)
  const own = piecesIn(field, pieces)
  // What kind of piece a row is only says something where the list holds more than one.
  const mixed = new Set(own.map(formOf)).size > 1
  const close = () =>
    void navigate({ to: '/{-$tip}', params: { tip: field.id }, resetScroll: false })

  // The focus goes back to the row the piece came from, with the browser's own Back too.
  const id = open?.id
  useEffect(() => {
    if (!id) return
    const rows = list.current
    return () => rows?.querySelector<HTMLElement>(`[data-tip="${id}"]`)?.focus()
  }, [id])

  return (
    <>
      <div className="page" inert={open !== undefined}>
        <Bar />
        <nav aria-label="Fields" className="tabs">
          {FIELDS.map(({ id, name }) => (
            // The field of an open piece is still the one you are in.
            <Link
              aria-current={id === field.id ? 'page' : undefined}
              className="tab"
              // The router says it a moment early, and then two would be the one.
              data-here={id === field.id || undefined}
              key={id}
              params={{ tip: id }}
              // You see the tabs when you press one, so the page is near its top, and going there would be a jump.
              resetScroll={false}
              to="/{-$tip}"
            >
              {id === field.id ? (
                <motion.span className="tab-plate" layoutId="tab" transition={MOVE} />
              ) : null}
              {name}
            </Link>
          ))}
        </nav>
        <main>
          {/* The tab above already says which field this is, so the title is the view. */}
          {/* eslint-disable-next-line atom63/no-inline-style -- it comes out of the door on the home page */}
          <h1 id="main" style={{ viewTransitionName: `view-${field.id}` }} tabIndex={-1}>
            <span className="sr-only">{field.name}: </span>
            {field.view}
          </h1>
          <div className="lists" ref={list}>
            {field.id === 'tools'
              ? TOOL_GROUPS.map(group => (
                  <section key={group}>
                    <h2>{group}</h2>
                    {group === 'Skills' ? <Command of="all four skills">{INSTALL}</Command> : null}
                    <ol>
                      {TOOLS.filter(tool => tool.group === group).map(tool => (
                        <li key={tool.name}>
                          <ToolRow tool={tool} />
                          {tool.command ? <Command of={tool.name}>{tool.command}</Command> : null}
                        </li>
                      ))}
                    </ol>
                  </section>
                ))
              : (field.groups ?? [undefined]).map(group => (
                  <section key={group ?? ''}>
                    {group ? <h2>{group}</h2> : null}
                    <ol>
                      {own
                        .filter(piece => piece.group === group)
                        .map(piece => (
                          <li key={piece.id}>
                            <Row form={mixed ? formOf(piece) : undefined} piece={piece} />
                          </li>
                        ))}
                    </ol>
                  </section>
                ))}
          </div>
        </main>
        <Foot />
      </div>
      <AnimatePresence>
        {open ? <Opened key={open.id} onClose={close} piece={open} /> : null}
      </AnimatePresence>
    </>
  )
}

/** A command to take away. */
function Command({ of, children }: { of: string; children: string }) {
  return (
    <div className="command">
      <code>{children}</code>
      <CopyButton
        label={`Copy the command for ${of}`}
        size="icon-sm"
        successMessage="Command copied"
        value={children}
        variant="ghost"
      />
    </div>
  )
}

function ToolRow({ tool: { name, line, url, picture, shows } }: { tool: Tool }) {
  return (
    // eslint-disable-next-line atom63/no-raw-control -- a whole row, as the others
    <a className="row" href={url} rel="noopener" target="_blank">
      {picture ? (
        <span className="thumb thumb-tool">
          <img
            alt=""
            data-shows={shows}
            loading="lazy"
            src={import.meta.env.BASE_URL + toolPath(picture)}
          />
        </span>
      ) : null}
      <span className="row-words">
        {name}
        <span className="muted">{line}</span>
      </span>
      <span className="row-form">
        GitHub <ArrowUpRight aria-hidden size={14} />
        <span className="sr-only"> (opens in a new tab)</span>
      </span>
    </a>
  )
}

function Row({ piece, form }: { piece: Piece; form: string | undefined }) {
  const words: ReactNode = (
    <>
      <motion.div
        className="thumb"
        data-ground={isExplore(piece) ? undefined : piece.hue}
        layoutId={piece.id}
        // eslint-disable-next-line atom63/no-inline-style -- Motion keeps a radius round while it scales only from here
        style={{ borderRadius: 10 }}
        transition={MOVE}
      >
        {isExplore(piece) ? (
          <Film film={piece.films[0]} id={piece.id} playing={false} silent />
        ) : (
          <Mini playing={false} tip={piece} />
        )}
      </motion.div>
      <span className="row-words">{piece.title}</span>
      {form ? <span className="row-form">{form}</span> : null}
    </>
  )
  if (isExplore(piece) && piece.page)
    return (
      <Link className="row" data-tip={piece.id} params={{ page: piece.page.name }} to="/play/$page">
        {words}
      </Link>
    )
  return (
    <Link
      className="row"
      data-tip={piece.id}
      params={{ tip: piece.id }}
      resetScroll={false}
      to="/{-$tip}"
    >
      {words}
    </Link>
  )
}
