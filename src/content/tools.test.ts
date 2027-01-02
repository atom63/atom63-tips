import fs from 'node:fs'
import { expect, test } from 'vitest'

import { TOOLS } from './tools'

test('the page lists the skills that the command installs', () => {
  const listed = TOOLS.filter(tool => tool.group === 'Skills').map(({ name }) => name)
  const kept = fs.readdirSync('skills').filter(name => fs.existsSync(`skills/${name}/SKILL.md`))
  expect(listed.sort()).toEqual(kept.sort())
})
