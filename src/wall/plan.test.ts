import { expect, test } from 'vitest'

import { COLUMNS, endSpan, isLarge } from './plan'

/** Places tiles as `grid-auto-flow: dense` does, and gives the rows as they fill up. */
function place(total: number, columns: number) {
  const rows: boolean[][] = []
  const free = (row: number, column: number) => column < columns && !rows[row]?.[column]
  const put = (wide: number, high: number) => {
    for (let at = 0; ; at++) {
      const cells = Array.from({ length: wide * high }, (_, cell) => ({
        row: Math.floor(at / columns) + Math.floor(cell / wide),
        column: (at % columns) + (cell % wide),
      }))
      if (!cells.every(({ row, column }) => free(row, column))) continue
      for (const { row, column } of cells) (rows[row] ??= [])[column] = true
      return
    }
  }
  for (let at = 0; at < total; at++) {
    if (isLarge(at, total)) put(2, columns === 2 ? 1 : 2)
    else put(1, 1)
  }
  put(endSpan(total, columns), 1)
  return rows
}

test.each(COLUMNS)('a wall of any length has no holes on %i columns', columns => {
  for (let total = 1; total <= 120; total++) {
    const holes = place(total, columns).flatMap(row =>
      Array.from({ length: columns }, (_, column) => row[column]).filter(filled => !filled)
    )
    expect(holes, `${total} pieces`).toHaveLength(0)
  }
})
