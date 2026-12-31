import CUTOUTS from './cutouts.json'
import { paste } from './cutout'
import { hash } from './hash'

// Trees, treehouses, furniture, tea, letters, mushrooms, moths and the Endeavor, living spells
// and a chef of fire, from the sheets in
// assets/silhouettes/ (what there is on each: scripts/ink-things.mjs). They stand on 0,0, as
// high as they are asked to be, in the units of the flat scenes, where a person is 54.

const INKED = '#110905'
const EDGE = 3 // what the script leaves around them
const boxes = {}
for (const { parts } of Object.values(CUTOUTS)) for (const [name, { box: [x, y, w, h] }] of Object.entries(parts)) boxes[name] = [x + EDGE, y + EDGE, w - 2 * EDGE, h - 2 * EDGE]

// How wide something is when it is so high
export const wideAt = (name, high) => (boxes[name][2] / boxes[name][3]) * high

// wide: stretched or squeezed to be so many times as wide. from: only what is below this line of the
// drawing, for a table without what stands on it, and then `high` is how high that is
export function thing(c, name, high, { flip = false, wide = 1, from, tone = INKED } = {}) {
  const [x, y, w, h] = boxes[name]
  const k = high / (from === undefined ? h : y + h - from)
  c.save()
  c.scale((flip ? -k : k) * wide, k)
  c.translate(-x - w / 2, -y - h)
  if (from !== undefined) { c.beginPath(); c.rect(x - 9, from, w + 18, y + h - from + 9); c.clip() }
  paste(c, [name], tone)
  c.restore()
}

// The same, but it ripples like cloth under water, or like a flame. much: how far, in units.
// firm: how far down it hardly moves, 0 to 1, or from the ground up if it burns
export function rippling(c, name, high, t, { much = 3, firm = 0.3, burns = false, flip = false, tone = INKED } = {}) {
  const [x, y, w, h] = boxes[name]
  const k = high / h
  const strips = 40
  for (let i = 0; i < strips; i++) {
    const u = (i + 0.5) / strips
    const loose = Math.max(0, burns ? 0.9 - u : (u - firm) / (1 - firm))
    const off = much * loose * (Math.sin(t * (burns ? 3.4 : 1.1) + u * (burns ? 9 : -6)) + 0.4 * Math.sin(t * (burns ? 6.1 : 1.9) + u * 15))
    c.save()
    c.beginPath(); c.rect(-high * 2, -high * (1 - i / strips) - (i ? 0.05 : 9), high * 4, high / strips + (i ? 0.1 : 9) + (i === strips - 1 ? 9 : 0)); c.clip()
    c.translate(off, 0)
    c.scale(flip ? -k : k, k)
    c.translate(-x - w / 2, -y - h)
    paste(c, [name], tone)
    c.restore()
  }
}

// A map that always knows where somebody is, around 0,0. needle: where its compass points, in
// radians, or as it was drawn
const DIAL = [1182, 768] // where the needle turns in its drawing
export function hairMap(c, high, needle) {
  const [x, y, w, h] = boxes.map
  const k = high / h
  c.save()
  c.scale(k, k)
  c.translate(-x - w / 2, -y - h / 2)
  c.save(); c.translate(x + w / 2, y + h); thing(c, 'map', h); c.restore()
  if (needle !== undefined) {
    c.translate(...DIAL)
    const point = (r, wide) => { c.beginPath(); c.moveTo(0, -r); c.lineTo(wide, 0); c.lineTo(0, r); c.lineTo(-wide, 0); c.closePath(); c.fill() }
    // The drawn one goes, and the points around it stay
    c.fillStyle = INKED
    c.save(); c.rotate(0.49); point(112, 34); c.restore()
    c.globalCompositeOperation = 'destination-out'
    c.fillStyle = '#000'
    c.rotate(needle)
    point(92, 21)
    c.globalCompositeOperation = 'source-over'
    c.fillStyle = INKED
    c.beginPath(); c.moveTo(0, 74); c.lineTo(8, 6); c.lineTo(-8, 6); c.fill()
  }
  c.restore()
}

// A blood blossom, around the middle of its flower. open: 0 to 1, turn: which way it leans
const HEART = [1385, 690]
export function blossom(c, size, open, turn = 0, tone = '#000') {
  if (open <= 0) return
  const [x, y, w, h] = boxes.blossom
  const k = (size * 2.1 * (0.3 + 0.7 * open)) / h
  c.save()
  c.rotate(turn)
  c.scale(k * (0.55 + 0.45 * open), k)
  c.translate(x + w / 2 - HEART[0], y + h - HEART[1])
  thing(c, 'blossom', h, { tone })
  c.restore()
}

// A vine that hangs down from 0,0, so long
export function vine(c, long, flip = false) {
  const wide = long / wideAt('vine', 1)
  c.save()
  c.scale(flip ? -1 : 1, 1)
  c.rotate(Math.PI / 2)
  c.translate(long / 2, wide / 2)
  thing(c, 'vine', wide)
  c.restore()
}

// ── Pillars ──────────────────────────────────────────────────────────────────

// Of its drawing: where the shaft begins and ends. Only that is stretched
const SHAFTS = [[84, 262], [82, 258], null, [130, 262]]
// kind: 0 plain, 1 cracked, 2 with vines, 3 for a palace. snake: carved around it
export function pillar(c, high, kind = 0, { broken = false, snake = false } = {}) {
  const name = `pillar.${kind}`
  const [x, y, w, h] = boxes[name]
  const k = (kind === 3 ? 44 : 33) / w
  const shaft = SHAFTS[kind]
  c.save()
  if (broken) {
    const top = -high * 0.56
    c.beginPath(); c.moveTo(-60, 4); c.lineTo(-60, top + 7)
    for (const [a, b] of [[-14, 7], [-9, -4], [-6, 3], [-2, -9], [2, 2], [5, -3], [9, 9], [14, 13]]) c.lineTo(a, top + b)
    c.lineTo(60, top + 13); c.lineTo(60, 4); c.closePath(); c.clip()
  }
  if (!shaft) thing(c, name, high)
  else {
    const [from, to] = shaft
    const [head, foot] = [(from - y) * k, (y + h - to) * k]
    // [from, to in the drawing, from, to on the page], a hair over each other
    for (const [a, b, up, down] of [[y - 4, from, -high - 4 * k, -high + head], [from, to, -high + head, -foot], [to, y + h + 4, -foot, 4 * k]]) {
      c.save()
      c.beginPath(); c.rect(-60, up - 0.25, 120, down - up + 0.5); c.clip()
      c.translate(0, up); c.scale(k, (down - up) / (b - a)); c.translate(-x - w / 2, -a)
      paste(c, [name], INKED)
      c.restore()
    }
  }
  if (snake) {
    const top = high * (broken ? 0.5 : 0.8)
    c.globalCompositeOperation = 'destination-out'
    c.lineCap = c.lineJoin = 'round'
    const at = (u) => [Math.sin(u * 19) * 8.2, -16 - u * (top - 16)]
    for (let i = 0; i < 90; i++) {
      const [p, q] = [at(i / 90), at((i + 1) / 90)]
      // It goes around behind on every other turn
      if (Math.cos((i / 90) * 19) < -0.25) continue
      c.lineWidth = 0.8 + 2.4 * Math.sin(Math.PI * Math.min(1, 0.12 + i / 100)); c.beginPath(); c.moveTo(...p); c.lineTo(...q); c.stroke()
    }
    c.globalCompositeOperation = 'source-over'
  }
  c.restore()
}

// ── Tables ───────────────────────────────────────────────────────────────────

export const TABLE = 26.4 // how high they are
// Where the top of each begins in its drawing, and how wide it is when nothing is stretched
const TOPS = { table: 436, desk: 424, roundtable: 416 }
// Tables beside each other until they are w wide. laid: with what stands on them in the
// drawing, true or for each of them
export function tables(c, w, { kind = 'table', laid = false, flip = false } = {}) {
  const top = TOPS[kind]
  const own = (boxes[kind][2] / (boxes[kind][1] + boxes[kind][3] - top)) * TABLE
  const count = kind === 'table' ? Math.max(1, Math.round(w / own / 1.15)) : 1
  const high = (boxes[kind][3] / (boxes[kind][1] + boxes[kind][3] - top)) * TABLE
  for (let i = 0; i < count; i++) {
    const full = Array.isArray(laid) ? laid[i] : laid
    c.save(); c.translate((i + 0.5 - count / 2) * (w / count), 0)
    thing(c, kind, full ? high : TABLE, { from: full ? undefined : top, wide: w / count / own, flip })
    c.restore()
  }
}

// ── The jungle ───────────────────────────────────────────────────────────────

// Trees that were old already when the first ship came by. near: the ones on both sides
export function rainforest(c, seed, near = false) {
  const row = near
    ? [[-196, [0, 6, 3], 236], [190, [6, 8, 0], 232], [-128, [5, 9, 1], 104], [136, [9, 5, 1], 96]]
    : [-262, -178, -96, -12, 76, 160, 250].map((x) => [x, [0, 2, 7, 3, 6, 8, 2], 186])
  row.forEach(([x, kinds, high], i) => {
    const n = (k) => hash(seed * 7 + i * 13 + k + (near ? 50 : 0))
    c.save()
    c.translate(x + (n(1) - 0.5) * (near ? 26 : 46), 0)
    thing(c, `jungle.${kinds[Math.floor(n(2) * kinds.length) % kinds.length]}`, high * (0.86 + 0.34 * n(3)), { flip: n(4) < 0.5 })
    c.restore()
  })
}

// ── Moths ────────────────────────────────────────────────────────────────────

// Around 0,0, seen from above. wide: from wing to wing. open: 0 to 1
export function moth(c, wide, open, kind = 0, tone = '#000') {
  const name = `moth.${kind % 12}`
  const [x, y, w, h] = boxes[name]
  const k = wide / w
  c.save()
  c.scale(k * (0.22 + 0.78 * open), k)
  c.translate(-x - w / 2, -y - h * 0.42)
  paste(c, [name], tone)
  c.restore()
}
