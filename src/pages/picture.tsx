import type { Tip } from '@/content/tips'
import { AutoContext } from '@/lib/auto'
import { Front } from './card'

/** The front of a tip’s card at rest, for scripts/share.mjs to photograph. Never on the live site. */
export function Picture({ tip }: { tip: Tip }) {
  return (
    <div className="picture" data-ground={tip.hue}>
      <AutoContext value={{ playing: false }}>
        <div className="card">
          <Front tip={{ ...tip, approved: 'yes' }} />
        </div>
      </AutoContext>
    </div>
  )
}
