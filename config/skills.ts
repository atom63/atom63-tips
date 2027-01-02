import fs from 'node:fs'
import path from 'node:path'
import type { Plugin } from 'vite'

const FROM = 'skills'
/**
 * Where `npx skills add skills.atom63.io` looks. That address is this same site, and sends a browser to /tools
 * (vercel.json). The command was out with tips.atom63.io first, so it has to go on working there too.
 */
const TO = '.well-known/agent-skills'

/** Puts the skills in skills/ on the site as they are, with the list of them that the installer reads. */
export function skillsPlugin(): Plugin {
  return {
    name: 'skills',
    apply: 'build',
    writeBundle({ dir = 'dist' }) {
      const skills = fs
        .readdirSync(FROM)
        .filter(name => fs.existsSync(path.join(FROM, name, 'SKILL.md')))
        .map(name => {
          const from = path.join(FROM, name)
          const text = fs.readFileSync(path.join(from, 'SKILL.md'), 'utf8')
          const description = /^description: (".+")$/m.exec(text)?.[1]
          if (!description) throw new Error(`${from}/SKILL.md has no quoted description`)
          fs.cpSync(from, path.join(dir, TO, name), { recursive: true })
          const files = fs
            .readdirSync(from, { recursive: true, withFileTypes: true })
            .filter(entry => entry.isFile())
            .map(entry => path.posix.join(path.relative(from, entry.parentPath), entry.name))
          return { name, description: JSON.parse(description) as string, files }
        })
      fs.writeFileSync(path.join(dir, TO, 'index.json'), JSON.stringify({ skills }, null, 2))
    },
  }
}
