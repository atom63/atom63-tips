import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'

import { useAuto } from '@/lib/auto'
import { LEAVE, MOVE } from '@/lib/moves'
import { Choice, DemoFrame } from '@/components/demo-frame'
import type { TipFile } from '@/content/tips'

export const tip: TipFile = {
  added: '2026-12-28 05:07',
  approved: '2026-12-28',
  kind: 'Vibecoding',
  size: [400, 184],
  film: {
    before: 'I asked for three versions. One layout, three colours.',
    after: ['Now I ask for three ideas. Each one does a different job.'],
  },
  title: 'Ask for three ideas, not three versions',
  line: '“Give me three variants” gets the same thing in three colours.',
  why: 'I kept getting one layout, recoloured. Now I say what has to differ: the shape, the content, and what it’s for. The brief in the demo is the same both times: tell me my battery is low.',
  prompt: `Give me three directions for [the thing]. Each one must be a different idea, not a different style.

They have to differ in all three:
- Shape: a different structure, not the same layout rearranged.
- Content: each one shows a different fact.
- Intent: each one helps the person do something different.

Before you build, write one sentence for each: “This one is for someone who wants to ___.” If two sentences could swap places, replace one. Use one neutral colour for all three, so I choose the idea and not the palette.`,
}

const PROMPTS = ['Three versions', 'Three ideas'] as const

const TILES = {
  'Three versions': ['red', 'amber', 'violet'].map(hue => (
    <div className="tile raised" data-hue={hue} key={hue}>
      <b>Low battery</b>
      <i className="battery" />
      <span>12% left</span>
    </div>
  )),
  'Three ideas': [
    <div className="tile raised" key="know">
      <span className="muted">Know how much</span>
      <span className="tile-number">12</span>
      <span>percent left</span>
    </div>,
    <div className="tile raised" key="plan">
      <span className="muted">Plan with it</span>
      <span className="tile-words">Enough for one more call</span>
      <span>About 40 min</span>
    </div>,
    <div className="tile raised" data-dark key="act">
      <span>Do something</span>
      <span className="tile-words">Charger is in your bag</span>
      <span>Dim to add 20 min</span>
    </div>,
  ],
}

export function Demo() {
  const [prompt, setPrompt] = useState<(typeof PROMPTS)[number]>('Three versions')
  useAuto([() => setPrompt('Three ideas'), () => setPrompt('Three versions')])

  return (
    <DemoFrame
      controls={<Choice label="Prompt" onChange={setPrompt} options={PROMPTS} value={prompt} />}
      readout={
        prompt === 'Three ideas' ? 'Three things to choose between' : 'One thing, three colours'
      }
      sentence={prompt}
    >
      <div className="tiles-place">
        <AnimatePresence initial={false}>
          <motion.div
            animate="here"
            className="tiles"
            exit={{ opacity: 0, transition: LEAVE }}
            initial="enter"
            key={prompt}
            transition={{ staggerChildren: 0.05 }}
          >
            {TILES[prompt].map(tile => (
              <motion.div
                key={tile.key}
                transition={MOVE}
                variants={{ enter: { opacity: 0, y: 10 }, here: { opacity: 1, y: 0 } }}
              >
                {tile}
              </motion.div>
            ))}
          </motion.div>
        </AnimatePresence>
      </div>
    </DemoFrame>
  )
}
