import type { Lang, Way } from '@/content/transitions'

/** Two ways, question by question, so that each answer sits next to the other. */
export function Side({ shown, lang }: { shown: (Way | undefined)[]; lang: Lang }) {
  const rows: [string, 'carries' | 'moves' | 'fails'][] = [
    [lang === 'en' ? 'Carries over' : '连着', 'carries'],
    [lang === 'en' ? 'Moves' : '谁在动', 'moves'],
    [lang === 'en' ? 'Fails when' : '会坏在', 'fails'],
  ]
  return (
    <table className="versus">
      <thead>
        <tr>
          {shown.map((way, at) => (
            <th key={at} scope="col">
              {way?.name[lang]}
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
              <td key={at}>{way?.[of][lang]}</td>
            ))}
          </tr>
        </tbody>
      ))}
    </table>
  )
}
