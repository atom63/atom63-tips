import type { ReactNode, Ref } from 'react'
import { SegmentedControl } from '@atom63/ui-react'
import { AnimatePresence, motion } from 'motion/react'

import { useAuto } from '@/lib/auto'
import { LEAVE, MOVE } from '@/lib/moves'
import { Fit } from './fit'

interface DemoFrameProps {
  children: ReactNode
  controls?: ReactNode
  /** What the demo measures right now. */
  readout?: ReactNode
  /** Changes with the sentence of the readout, not with the number in it: one sentence fades into the next. */
  sentence?: string
  stageRef?: Ref<HTMLDivElement>
}

/** What every demo stands on: a stage, and under it the controls. On a card there's only the stage. */
export function DemoFrame({ children, controls, readout, sentence, stageRef }: DemoFrameProps) {
  const { auto } = useAuto()
  if (auto)
    return (
      <div className="stage" ref={stageRef}>
        {children}
      </div>
    )
  return (
    <div className="demo">
      <Fit ref={stageRef}>{children}</Fit>
      <div className="demo-bar">
        {controls}
        {readout ? (
          <p className="readout" role="status">
            <AnimatePresence initial={false} mode="wait">
              <motion.span
                animate={{ opacity: 1 }}
                exit={{ opacity: 0, transition: LEAVE }}
                initial={{ opacity: 0 }}
                key={sentence}
                transition={MOVE}
              >
                {readout}
              </motion.span>
            </AnimatePresence>
          </p>
        ) : null}
      </div>
    </div>
  )
}

interface ChoiceProps<Value extends string> {
  label: string
  options: readonly Value[]
  value: Value
  onChange: (value: Value) => void
}

export function Choice<Value extends string>({
  label,
  options,
  value,
  onChange,
}: ChoiceProps<Value>) {
  return (
    <SegmentedControl
      aria-label={label}
      items={options.map(option => ({ label: option, value: option }))}
      onValueChange={next => {
        const option = options.find(name => name === next)
        if (option) onChange(option)
      }}
      value={value}
    />
  )
}

/** A measured number: green when it's what the tip is after. */
export function Measured({ good, children }: { good: boolean; children: ReactNode }) {
  return (
    <b className="measured" data-good={good}>
      {children}
    </b>
  )
}
