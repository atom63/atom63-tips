/** The columns the wall can have, as in `.wall`. */
export const COLUMNS = [2, 3, 4, 6] as const

/** A large one now and then, so that a long wall has places to look. Never so near the end that nothing fills its sides. */
const EVERY = 8
const AFTER = 6

export const isLarge = (at: number, total: number) => at % EVERY === 0 && total - at > AFTER

/** How many columns are left for the end of the wall, so its last row is full. With none left it gets a row of its own. */
export function endSpan(total: number, columns: number) {
  const larges = Array.from({ length: total }, (_, at) => at).filter(at =>
    isLarge(at, total)
  ).length
  // On two columns a large one is one row high, and on more it's two.
  const cells = total + larges * (columns === 2 ? 1 : 3)
  return columns - (cells % columns)
}
