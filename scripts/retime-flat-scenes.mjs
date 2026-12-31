// The flat scenes in src/components/map/scenes/ are written to the seconds of the first
// recordings. This finds the same words in the recordings used now, and writes
// src/components/map/scenes/retimed.js, so that the scenes speed up or slow down to match.
//
//   node scripts/retime-flat-scenes.mjs <words in the first recordings> <words in those used now>
//
// Both folders are written by scripts/time-ink-scenes.mjs when WORDS is set to a folder.
import { readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const [first, now] = process.argv.slice(2)
const read = (folder, file) => JSON.parse(readFileSync(join(folder, file), 'utf8'))
const APART = 7 // seconds between two pins, about

const pins = {}
for (const file of readdirSync(now).filter((f) => f.endsWith('.json'))) {
  const a = read(first, file), b = read(now, file)
  // The longest run of words that both have in common, in order
  const best = Array.from({ length: a.length + 1 }, () => new Uint16Array(b.length + 1))
  for (let i = a.length - 1; i >= 0; i--) for (let j = b.length - 1; j >= 0; j--) best[i][j] = a[i][0] === b[j][0] ? best[i + 1][j + 1] + 1 : Math.max(best[i + 1][j], best[i][j + 1])
  const pairs = []
  for (let i = 0, j = 0; i < a.length && j < b.length;) {
    if (a[i][0] === b[j][0]) pairs.push([b[j++][1], a[i++][1]])
    else if (best[i + 1][j] >= best[i][j + 1]) i++
    else j++
  }
  // Only where three words in a row agree, and with some time in between
  const kept = [[0, 0]]
  pairs.forEach(([to, from], n) => {
    const steady = [n + 1, n + 2].every((k) => pairs[k] && pairs[k][0] - to < 2.5 && pairs[k][1] - from < 2.5)
    if (steady && to - kept.at(-1)[0] >= APART && from - kept.at(-1)[1] >= 1) kept.push([to, from])
  })
  pins[file.replace('.json', '')] = kept
  const speeds = kept.slice(1).map(([to, from], n) => (from - kept[n][1]) / (to - kept[n][0]))
  console.log(`${file}: ${pairs.length} of ${b.length} words in both, ${kept.length} pins, speed ${Math.min(...speeds).toFixed(2)} to ${Math.max(...speeds).toFixed(2)}`)
}
writeFileSync('src/components/map/scenes/retimed.js', `// Made by scripts/retime-flat-scenes.mjs: [second in the recording, second the scene was drawn for]\nexport const PINS = {\n${Object.entries(pins).map(([k, v]) => `  '${k}': ${JSON.stringify(v)},`).join('\n')}\n}\n`)
