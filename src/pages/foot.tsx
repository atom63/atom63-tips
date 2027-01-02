/** The end of a page. */
export function Foot() {
  return (
    <footer className="foot muted">
      Longer pieces are in{' '}
      {/* eslint-disable-next-line atom63/no-raw-control -- a link inside a line of text, without a button's box */}
      <a className="text-link" href="https://notes.atom63.io" rel="noopener" target="_blank">
        Design with agents<span className="sr-only"> (opens in a new tab)</span>
      </a>
    </footer>
  )
}
