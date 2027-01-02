import type { Way } from '@/content/transitions'

/** Two ways, question by question, so that each answer sits next to the other. */
export function Side({ shown }: { shown: (Way | undefined)[] }) {
  const rows: [string, 'carries' | 'moves' | 'fails'][] = [
    ['Carries over', 'carries'],
    ['Moves', 'moves'],
    ['Fails when', 'fails'],
  ]
  return (
    <table className="versus">
      <thead>
        <tr>
          {shown.map((way, at) => (
            <th key={at} scope="col">
              {way?.name}
            </th>
          ))}
        </tr>
      </thead>
      {rows.map(([label, of]) => (
        <tbody key={of}>
          <tr>
            <th colSpan={2} scope="rowgroup">
              {label}
            </th>
          </tr>
          <tr>
            {shown.map((way, at) => (
              <td key={at}>{way?.[of]}</td>
            ))}
          </tr>
        </tbody>
      ))}
    </table>
  )
}
