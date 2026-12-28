/** The ease of everything that arrives, as in the design system's emphasized curve. */
export const EASE = [0.16, 1, 0.3, 1] as const
export const MOVE = { duration: 0.36, ease: EASE }
/** What leaves is shorter than what arrives. */
export const LEAVE = { duration: 0.12, ease: 'easeOut' } as const
/** How much slower the “Slow” speed of a demo is. */
export const SLOW = 4
