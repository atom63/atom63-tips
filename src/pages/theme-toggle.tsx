import { Button } from '@atom63/ui-react'
import { Moon, Sun } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'

import { LEAVE, MOVE } from '@/lib/moves'
import { fade, useTheme } from '@/lib/theme'

/** Light or dark. The site follows the system until someone picks the other one, and again once they pick it back. */
export function ThemeToggle() {
  const { theme, isDark, setTheme } = useTheme()
  const dark = theme === 'system' ? isDark : theme === 'dark'
  const other = dark ? 'light' : 'dark'
  const Icon = dark ? Sun : Moon

  const change = () => {
    const system = matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
    fade(() => setTheme(other === system ? 'system' : other))
  }

  return (
    <Button
      aria-label={`Switch to ${other} mode`}
      onClick={change}
      size="icon"
      tone="muted"
      variant="ghost"
    >
      <span className="theme-icon">
        <AnimatePresence initial={false}>
          <motion.span
            animate={{ opacity: 1, rotate: 0 }}
            exit={{ opacity: 0, transition: LEAVE }}
            initial={{ opacity: 0, rotate: -60 }}
            key={other}
            transition={MOVE}
          >
            <Icon aria-hidden />
          </motion.span>
        </AnimatePresence>
      </span>
    </Button>
  )
}
