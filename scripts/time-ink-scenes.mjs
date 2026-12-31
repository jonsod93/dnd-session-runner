// Finds when he says what in the recordings, so that the ink scenes follow his words.
//
//   node scripts/time-ink-scenes.mjs <folder with the texts, as they were recorded>
//
// Every scene in src/components/map/ink/ names the moments it waits for by a few words of
// the narration. This looks them up and writes src/components/map/ink/timing.js. Run it
// whenever a recording in public/narration/ has been replaced. The texts are called as the
// recordings (01-uronas.txt) and are not in git. Words he does not say are left out, and so
// is what the scene has for them.
//
// --guess: does not listen at all, but estimates from the texts how long everything takes. To
// see a scene for words that have not been recorded yet. Do not publish that.
//
// It knows nothing about speech: it matches the pauses in the recording with the
// punctuation of the text. Needs Chrome, to decode the sound.
import { spawn } from 'node:child_process'
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const guess = process.argv.includes('--guess')
const from = process.argv.slice(2).find((a) => !a.startsWith('--'))
if (!from || !existsSync(from)) { console.error('Usage: node scripts/time-ink-scenes.mjs <folder with the texts>'); process.exit(1) }
const INK = 'src/components/map/ink'
const CHROME = process.env.CHROME ?? ['C:/Program Files/Google/Chrome/Application/chrome.exe', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome'].find(existsSync)

// ── The sound: how loud it is, a hundred times a second ──────────────────────

const profile = mkdtempSync(join(tmpdir(), 'ink-timing-'))
const chrome = spawn(CHROME, ['--headless=new', '--remote-debugging-port=9871', `--user-data-dir=${profile}`, '--no-first-run', 'about:blank'])
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
let page
for (let i = 0; i < 60 && !page; i++) { await sleep(150); try { page = (await (await fetch('http://127.0.0.1:9871/json')).json()).find((t) => t.type === 'page') } catch { /* not up yet */ } }
const socket = new WebSocket(page.webSocketDebuggerUrl)
await new Promise((r) => { socket.onopen = r })
const waiting = new Map()
socket.onmessage = (m) => { const d = JSON.parse(m.data); waiting.get(d.id)?.(d) }
let calls = 0
const run = (expression) => new Promise((r) => { waiting.set(++calls, (d) => r(d.result?.result?.value)); socket.send(JSON.stringify({ id: calls, method: 'Runtime.evaluate', params: { expression, awaitPromise: true, returnByValue: true } })) })

const loudness = async (file) => run(`(async () => {
  const bytes = Uint8Array.from(atob('${readFileSync(file).toString('base64')}'), (c) => c.charCodeAt(0))
  const sound = await new OfflineAudioContext(1, 1, 16000).decodeAudioData(bytes.buffer)
  const data = sound.getChannelData(0), out = []
  for (let i = 0; i + 160 <= data.length; i += 160) { let s = 0; for (let k = 0; k < 160; k++) s += data[i + k] ** 2; out.push(Math.sqrt(s / 160)) }
  return out.map((v) => +v.toFixed(5))
})()`)

// ── Matching ─────────────────────────────────────────────────────────────────

const plain = (s) => s.toLowerCase().normalize('NFD').replace(/[^a-z0-9 ]+/g, '').replace(/\s+/g, ' ').trim()

export function align(text, loud) {
  const sorted = [...loud].sort((a, b) => a - b)
  const quiet = Math.max(sorted[Math.floor(sorted.length * 0.05)] * 2.5, sorted[Math.floor(sorted.length * 0.9)] * 0.07)
  const pauses = []
  let since = 0
  loud.forEach((v, i) => { if (v > quiet) { if (i - since >= 14) pauses.push([since / 100, i / 100]); since = i + 1 } })
  const end = since / 100
  pauses.push([end, loud.length / 100])
  if (pauses[0][0] > 0.05) pauses.unshift([0, 0])
  // Seconds of voice up to each pause
  const voiced = [0]
  for (let j = 1; j < pauses.length; j++) voiced.push(voiced[j - 1] + pauses[j][0] - pauses[j - 1][1])

  const said = text.replace(/\[[^\]]*\]/g, ' ').replace(/^#.*$/gm, ' ')
  const words = []
  const stops = [0] // after how many words he may draw breath, and how surely
  const sure = [1]
  for (const token of said.split(/\s+/)) {
    const word = plain(token)
    if (word) words.push({ word, size: word.length + 1.2 })
    const mark = /[.!?…:;]["”']?$/.test(token) ? 1 : /[,–-]["”']?$/.test(token) ? 0.4 : 0
    if (mark && words.length > stops.at(-1)) { stops.push(words.length); sure.push(mark) } else if (mark) sure[sure.length - 1] = Math.max(mark, sure.at(-1))
  }
  if (stops.at(-1) !== words.length) { stops.push(words.length); sure.push(1) }
  const upTo = [0]
  for (const w of words) upTo.push(upTo.at(-1) + w.size)
  const pace = voiced.at(-1) / upTo.at(-1)

  // The cheapest way of putting the stops of the text on the pauses of the recording
  const best = stops.map(() => new Float64Array(pauses.length).fill(Infinity))
  const back = stops.map(() => Array(pauses.length).fill(null))
  best[0][0] = 0
  const missed = (a, b) => { let c = 0; for (let i = a + 1; i < b; i++) c += sure[i] === 1 ? 1.1 : 0.12; return c }
  const passed = (a, b) => { let c = 0; for (let j = a + 1; j < b; j++) c += Math.min(2.4, (pauses[j][1] - pauses[j][0]) * 2.2); return c }
  for (let i = 1; i < stops.length; i++) for (let j = 1; j < pauses.length; j++) {
    for (let a = Math.max(0, i - 9); a < i; a++) for (let b = Math.max(0, j - 14); b < j; b++) {
      if (best[a][b] === Infinity) continue
      const wanted = (upTo[stops[i]] - upTo[stops[a]]) * pace
      const got = voiced[j] - voiced[b]
      const cost = best[a][b] + Math.abs(Math.log(got / wanted)) * 2.6 * Math.sqrt(wanted) + missed(a, i) + passed(b, j)
      if (cost < best[i][j]) { best[i][j] = cost; back[i][j] = [a, b] }
    }
  }
  const pins = []
  for (let at = [stops.length - 1, pauses.length - 1]; at; at = back[at[0]][at[1]]) pins.unshift(at)
  // Between two pins the words share the time there is voice
  for (let n = 1; n < pins.length; n++) {
    const [[a, b], [i, j]] = [pins[n - 1], pins[n]]
    const spans = Array.from({ length: j - b }, (_, k) => [pauses[b + k][1], pauses[b + k + 1][0]])
    const share = (voiced[j] - voiced[b]) / (upTo[stops[i]] - upTo[stops[a]])
    for (let w = stops[a]; w < stops[i]; w++) {
      let left = (upTo[w] - upTo[stops[a]]) * share
      let k = 0
      while (k < spans.length - 1 && left >= spans[k][1] - spans[k][0]) { left -= spans[k][1] - spans[k][0]; k++ }
      words[w].at = +(spans[k][0] + left).toFixed(2)
    }
  }
  return { words, length: loud.length / 100 }
}

// About how he usually reads
function estimate(text) {
  let t = 0
  const words = []
  for (const token of text.replace(/^#.*$/gm, ' ').replace(/\n\s*\n/g, ' [gap] ').match(/\[[^\]]*\]|\S+/g) ?? []) {
    if (token.startsWith('[')) { t += token === '[gap]' ? 0.45 : /long pause/.test(token) ? 2 : /pause/.test(token) ? 1 : 0; continue }
    const word = plain(token)
    if (word) { words.push({ word, at: +t.toFixed(2) }); t += (word.length + 1.2) * 0.066 }
    t += /[.!?…:;]["”']?$/.test(token) ? 0.55 : /,["”']?$/.test(token) ? 0.22 : 0
  }
  return { words, length: +(t + 0.6).toFixed(2) }
}

export function find(words, phrase) {
  const wanted = plain(phrase).split(' ')
  for (let i = 0; i + wanted.length <= words.length; i++) if (wanted.every((w, k) => words[i + k].word === w)) return words[i].at
  return null
}

// ── Every scene ──────────────────────────────────────────────────────────────

const timing = {}
const moments = [...readFileSync('src/data/soundscape.js', 'utf8').matchAll(/\['«([^»]+)»/g)]
for (const name of readdirSync(INK).filter((f) => f.endsWith('.js'))) {
  const scene = readFileSync(join(INK, name), 'utf8')
  const recording = /(?:follows|retold)\('([^']+)'/.exec(scene)?.[1]
  if (!recording) continue
  const [text, sound] = [join(from, `${recording}.txt`), join('public/narration', `${recording}.m4a`)]
  if (!existsSync(text) || (!guess && !existsSync(sound))) { console.log(`${recording}: no ${existsSync(text) ? 'recording' : 'text'} yet`); timing[recording] = { length: 0 }; continue }
  const { words, length } = guess ? estimate(readFileSync(text, 'utf8')) : align(readFileSync(text, 'utf8'), await loudness(sound))
  const cues = { length }
  const lost = []
  // Its line in index.js says when the portraits are shown
  const listed = readFileSync(join(INK, 'index.js'), 'utf8').split('\n').find((line) => line.includes(`film('${recording}'`)) ?? ''
  // «a few of his words», wherever they stand in the scene
  for (const [, phrase] of (scene + listed).matchAll(/«([^»]+)»/g)) { const at = find(words, phrase); if (at === null) lost.push(phrase); else cues[phrase] = at }
  // And of the sounds that are heard at a moment, whichever recording that is in
  for (const [, phrase] of moments) { const at = find(words, phrase); if (at !== null) cues[phrase] ??= at }
  timing[recording] = cues
  if (process.env.WORDS) writeFileSync(join(process.env.WORDS, `${recording}.json`), JSON.stringify(words.map((w) => [w.word, w.at])))
  console.log(`${recording}: ${Object.keys(cues).length - 1} moments found${lost.length ? `, not said: ${[...new Set(lost)].join(' | ')}` : ''}`)
}
writeFileSync(join(INK, 'timing.js'), `// Made by scripts/time-ink-scenes.mjs: when he says what, in seconds into each recording\nexport const TIMING = ${JSON.stringify(timing, null, 1).replace(/\n {2}/g, ' ').replace(/\n }/g, ' }')}\n`)
socket.close()
chrome.kill()
await sleep(300)
try { rmSync(profile, { recursive: true, force: true }) } catch { /* Windows may still hold on to it */ }
