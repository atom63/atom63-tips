import { SYMBOL_PATH } from '@/lib/logo'

/** The ATOM63 symbol, in the current text colour. Decorative: whatever holds it carries the name. */
export function AppLogo() {
  return (
    <svg aria-hidden className="size-6 overflow-visible" fill="currentColor" viewBox="0 0 100 100">
      <path d={SYMBOL_PATH} fillRule="evenodd" />
    </svg>
  )
}
