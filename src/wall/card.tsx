import { type ReactNode, useState } from 'react'
import { Button, CopyButton, ScrollArea } from '@atom63/ui-react'
import { AnimatePresence, motion } from 'motion/react'

import type { Tip } from '@/content/tips'
import { MOVE } from '@/lib/moves'
import { SizeContext } from '@/components/fit'
import { SITE_URL } from '../../config/site'
import { FOLLOW } from './follow'

/** What goes wrong, with the demo. */
export function Front({ tip }: { tip: Tip }) {
  const { Demo } = tip
  return (
    <div className="side front">
      <p className="card-top">
        <b>{tip.number}</b>
        {tip.approved ? tip.kind : `${tip.kind} (draft)`}
      </p>
      {/* On a phone the claim leads. Beside each other, it leads the other half, and this one isn't shown. */}
      <h2 className="front-title">{tip.title}</h2>
      <div className="card-demo">
        <SizeContext value={tip.size ?? [400, 290]}>
          <Demo />
        </SizeContext>
      </div>
      <p className="card-line">{tip.line}</p>
    </div>
  )
}

/** The fix, and the prompt. What to do with the prompt goes above it, so a phone shows it without scrolling far. */
export function Back({ tip, actions, end }: { tip: Tip; actions?: ReactNode; end?: ReactNode }) {
  return (
    <div className="side back">
      <h2 id="tip-title">{tip.title}</h2>
      <p>{tip.why}</p>
      {tip.note ? (
        <p>
          Longer note:{' '}
          {/* eslint-disable-next-line atom63/no-raw-control -- a link inside a line of text, without a button's box */}
          <a className="text-link" href={tip.note.url} rel="noopener" target="_blank">
            {tip.note.title}
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        </p>
      ) : null}
      {actions}
      <Prompt text={tip.prompt} />
      {end}
    </div>
  )
}

export function Prompt({ text }: { text: string }) {
  return (
    <div className="prompt">
      <ScrollArea
        orientation="vertical"
        scrollFade="vertical"
        showScrollbarOnHover
        viewportProps={{ 'aria-label': 'Prompt', role: 'region' }}
      >
        <pre>{text}</pre>
      </ScrollArea>
    </div>
  )
}

/**
 * Copying the prompt is when a reader got something out of the tip, so that's when the site asks for the follow. A
 * piece without a prompt asks at once.
 */
export function Take({ id, prompt }: { id: string; prompt: string | undefined }) {
  const [took, setTook] = useState(false)
  return (
    <div className="take">
      <div>
        {prompt ? (
          <CopyButton
            className="copy-main"
            label="Copy prompt"
            onClick={() => setTook(true)}
            size="md"
            successMessage="Prompt copied"
            value={prompt}
            variant="secondary"
          >
            Copy prompt
          </CopyButton>
        ) : (
          <Button
            render={
              <a href={FOLLOW} rel="noopener" target="_blank">
                Follow on X<span className="sr-only"> (opens in a new tab)</span>
              </a>
            }
          />
        )}
        <CopyButton
          label="Copy link"
          size="md"
          successMessage="Link copied"
          value={`${SITE_URL}/${id}`}
          variant="outline"
        >
          Copy link
        </CopyButton>
      </div>
      <AnimatePresence>
        {took ? (
          <motion.p
            animate={{ opacity: 1, height: 'auto' }}
            initial={{ opacity: 0, height: 0 }}
            transition={MOVE}
          >
            Want the next one?{' '}
            {/* eslint-disable-next-line atom63/no-raw-control -- a link inside a line of text, without a button's box */}
            <a className="text-link" href={FOLLOW} rel="noopener" target="_blank">
              Follow @atom63_<span className="sr-only"> on X (opens in a new tab)</span>
            </a>
          </motion.p>
        ) : null}
      </AnimatePresence>
    </div>
  )
}
