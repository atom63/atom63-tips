/*
 * Makes the light film and the still of a piece of Explore, for its file to name, and the blur that holds their place
 * while they load.
 *
 * Usage: pnpm film <address> <film> <video>    needs ffmpeg
 *        pnpm film --blurs                     only the blurs, of every still
 */
import { execFileSync } from 'node:child_process'
import { mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs'
import process from 'node:process'

/** What a film may weigh, in bytes, as src/content/explore.test.ts holds it to. */
const MOST = 1_000_000
const SIDE = 720
/** The side of a blur, in pixels. It goes into the page itself, so it has to be tiny. */
const BLUR = 10
const BLURS = 'src/content/blurs.gen.json'

/** Every still as a data URI of a few pixels. */
function makeBlurs() {
  const stills = readdirSync('public/explore').filter(name => name.endsWith('.jpg'))
  const blurs = stills.sort().map(name => {
    const png = execFileSync('ffmpeg', [
      ...['-loglevel', 'error', '-i', `public/explore/${name}`],
      ...['-vf', `scale=${BLUR}:${BLUR}:flags=area`, '-pix_fmt', 'rgb24'],
      ...['-f', 'image2pipe', '-c:v', 'png', '-'],
    ])
    return [name.replace('.jpg', ''), `data:image/png;base64,${png.toString('base64')}`]
  })
  writeFileSync(BLURS, `${JSON.stringify(Object.fromEntries(blurs), null, 2)}\n`)
}

if (process.argv[2] === '--blurs') {
  makeBlurs()
  process.exit(0)
}

const [id, film, source] = process.argv.slice(2)
if (!id || !film || !source) {
  console.error('Usage: pnpm film <address> <film> <video>')
  process.exit(1)
}

const out = `public/explore/${id}-${film}`
const ffmpeg = (...args) => execFileSync('ffmpeg', ['-y', '-loglevel', 'error', ...args])
mkdirSync('public/explore', { recursive: true })

const square = side => `crop='min(iw,ih)':'min(iw,ih)',scale=${side}:${side}:flags=lanczos`
const encode = crf =>
  ffmpeg(
    ...['-i', source, '-an', '-vf', `${square(SIDE)},fps=24`],
    ...['-c:v', 'libx264', '-crf', String(crf), '-preset', 'slow', '-pix_fmt', 'yuv420p'],
    ...['-movflags', '+faststart', '-map_metadata', '-1', `${out}.mp4`]
  )

// The best picture that is light enough. Fine noise and dither need more of it than a flat surface.
let crf = 23
for (; crf <= 38; crf += 3) {
  encode(crf)
  if (statSync(`${out}.mp4`).size <= MOST) break
}
// The first frame, so the film takes over from it unseen.
ffmpeg('-i', `${out}.mp4`, '-frames:v', '1', '-q:v', '4', `${out}.jpg`)
makeBlurs()
const { size } = statSync(`${out}.mp4`)
console.log(`${out}.mp4: ${Math.round(size / 1000)} kB at crf ${crf}`)
if (size > MOST) process.exit(1)
