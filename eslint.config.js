import atom63 from '@atom63/eslint-plugin'

import { react } from './config/eslint/react.js'

/** The Atom63 design-system rules apply to `src/`, with no baseline: a new site starts clean. */
const atom63Configs = atom63.configs.recommended.map(config => ({
  ...config,
  files: config.files.map(pattern => `src/${pattern}`),
}))

export default [
  { ignores: ['dist/**', 'config/eslint/**', 'src/routeTree.gen.ts'] },
  ...react({ tsconfigRootDir: import.meta.dirname }),
  ...atom63Configs,
]
