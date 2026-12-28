/*
 * Makes the light film and the still of a piece of Explore, for its file to name.
 *
 * Usage: pnpm film <address> <film> <video>    needs ffmpeg
 */
import { execFileSync } from 'node:child_process'
import { mkdirSync, statSync } from 'node:fs'
import process from 'node:process'

/** What a film may weigh, in bytes, as src/content/explore.test.ts holds it to. */
const MOST = 1_000_000
const SIDE = 720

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
const { size } = statSync(`${out}.mp4`)
console.log(`${out}.mp4: ${Math.round(size / 1000)} kB at crf ${crf}`)
if (size > MOST) process.exit(1)
