import type { Tip } from '@/content/tips'
import { AutoContext } from '@/lib/auto'
import { SITE_URL } from '../../config/site'
import { Back, Front } from './card'

/** A tip as a card with two sides, for scripts/share.mjs to photograph and film. Never on the live site. */
export function Picture({ tip }: { tip: Tip }) {
  return (
    <div className="picture" data-ground={tip.hue}>
      <AutoContext value={{ playing: true }}>
        <div className="card">
          <Front tip={{ ...tip, approved: 'yes' }} />
          <Back
            end={<p className="card-address">{`${SITE_URL.replace('https://', '')}/${tip.id}`}</p>}
            tip={tip}
          />
        </div>
      </AutoContext>
    </div>
  )
}
