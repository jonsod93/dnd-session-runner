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

// Held by one point of its drawing, which comes at 0,0. k: how large, in units to a pixel. turn: in radians
export function pinned(c, name, k, [x, y], { flip = false, turn = 0, squeeze = 1, tone = INKED } = {}) {
  c.save()
  c.rotate(turn)
  c.scale((flip ? -k : k) * squeeze, k)
  c.translate(-x, -y)
  paste(c, [name], tone)
  c.restore()
}

// A blood blossom, held by its stem. open: 0 to 1, a bud at first. turn: which way it grows. kind: 0 to 5 up
// from there, 6 hangs down. Each is another side of the same flower
const STEMS = [[253, 753], [566, 750], [893, 733], [202, 901], [446, 975], [894, 999], [1362, 647]]
const BUD = [1113, 811]
export function blossom(c, size, open, turn = 0, kind = 0, tone = '#000') {
  if (open <= 0) return
  const k = (size * 1.9) / 275
  if (open < 0.45) return pinned(c, 'bloom.7', k * (0.25 + 1.3 * open), BUD, { turn: turn + (kind === 6 ? 2.6 : -0.45), tone })
  const wide = (open - 0.45) / 0.55
  pinned(c, `bloom.${kind}`, k * (0.72 + 0.28 * wide), STEMS[kind], { turn, squeeze: 0.66 + 0.34 * wide, tone })
}

// A vine that hangs down from 0,0, so long. kind: 0 two around each other, 1 with curls, 2 with a great many
// leaves, 3 the thinnest, that was drawn lying down
export function vine(c, long, kind = 3, flip = false) {
  c.save()
  if (kind < 3) {
    c.translate(0, long)
    thing(c, `creeper.${kind}`, long, { flip })
  } else {
    const wide = long / wideAt('vine', 1)
    c.scale(flip ? -1 : 1, 1)
    c.rotate(Math.PI / 2)
    c.translate(long / 2, wide / 2)
    thing(c, 'vine', wide)
  }
  c.restore()
}

// The rings around a drop that fell in water, and what leaps up in the middle of them (liquid.2
// on the sheet), so that they can move. wide: half the width. flat: how much of a circle is left
// of them, seen from the side. The waves travel outwards with `at`, much: how high they go, as a
// part of the width. Only the near side is used, twice: the leap hides the far one. So does the
// left end of the outermost ring, for it is open on the right
const RINGS = [978, 157, 45]
let aside
export function rings(c, wide, flat, { at = 0, much = 0.03 } = {}) {
  if (wide < 0.5) return
  const [x, rx, ry] = RINGS
  const [steps, fine] = [40, 7]
  aside ??= document.createElement('canvas')
  const [w, h] = [wide * 1.06, wide * flat * 1.1]
  // All of it is painted first, and made paler as a whole
  aside.width = Math.ceil(w * 2 * fine)
  aside.height = Math.ceil(h * 2 * fine)
  const g = aside.getContext('2d')
  for (let i = 0; i < steps; i++) {
    const [r0, r1] = [(i / steps) * 1.04, ((i + 1.3) / steps) * 1.04]
    const r = (r0 + r1) / 2
    const from = Math.max(0.02, r - much * Math.min(1, r * 4) * Math.sin(r * 15 - at))
    for (const side of [1, -1]) for (const half of [1, -1]) {
      const left = side < 0 || r > 0.8
      g.setTransform(fine * side, 0, 0, fine * half, w * fine, h * fine)
      g.beginPath()
      g.ellipse(0, 0, wide * r1, wide * flat * r1, 0, -0.03, Math.PI / 2 + 0.03)
      g.ellipse(0, 0, wide * r0, wide * flat * r0, 0, Math.PI / 2 + 0.03, -0.03, true)
      g.closePath()
      g.save()
      g.clip()
      g.scale((((left ? -1 : 1) * wide) / rx) * (r / from), (((wide * flat) / ry) * r) / from)
      // Each ring in the drawing lies a little lower than the one inside it
      g.translate(-x, -(177 + 10 * r))
      paste(g, ['liquid.2'], '#000')
      g.restore()
    }
  }
  CanvasRenderingContext2D.prototype.drawImage.call(c, aside, -w, -h, w * 2, h * 2)
}
// One ring on its way outwards, thin and open at one end, as if with a brush
export function ring(c, wide, flat, thick, turn = 0) {
  c.beginPath()
  c.ellipse(0, 0, wide, wide * flat, 0, 0, Math.PI * 2)
  c.ellipse(Math.cos(turn) * thick * 0.5, Math.sin(turn) * thick * 0.5 * flat - thick * 0.1, Math.max(0.1, wide - thick * 0.5), Math.max(0.1, (wide - thick * 0.5) * flat), 0, 0, Math.PI * 2)
  c.fill('evenodd')
}
// high: how high it leaps. up: 0 to 1, how far it has come. drops: how far the two drops are above it, 1 as drawn
export function leap(c, high, up, drops = 1, tone = '#000') {
  const k = high / 160
  const part = (corners, tall, lift) => {
    c.save()
    c.translate(0, -lift * k)
    c.scale(k, k * tall)
    c.translate(-984, -190)
    c.beginPath()
    corners.forEach((p) => (p.length > 2 ? c.quadraticCurveTo(...p) : c.lineTo(...p)))
    c.clip()
    paste(c, ['liquid.2'], tone)
    c.restore()
  }
  if (up > 0.02) part([[970, 101], [996, 101], [996, 140], [1000, 152], [1002, 161], [1016, 172], [1032, 178], [1020, 193, 984, 193], [946, 193, 936, 178], [948, 172], [962, 162], [968, 152], [972, 140]], up, 0)
  if (drops > 0) { part([[958, 64], [992, 64], [992, 99], [958, 99]], 1, 92 * (drops - 1)); part([[970, 28], [996, 28], [996, 60], [970, 60]], 1, 130 * (drops - 1)) }
}

// The swords, held by the grip with the point up: where the hand is, and the point
const STEEL = [[[134, 235], [134, 960]], [[312, 241], [241, 914]], [[497, 268], [496, 936]], [[680, 227], [679, 956]], [[889, 268], [810, 939]], [[1063, 279], [1060, 926]], [[1214, 246], [1271, 939]], [[1403, 195], [1403, 971]]]
export function steel(c, kind, long, tone = INKED) {
  const [hand, tip] = STEEL[kind]
  const [dx, dy] = [tip[0] - hand[0], tip[1] - hand[1]]
  pinned(c, `steel.${kind}`, long / Math.hypot(dx, dy), hand, { turn: -Math.PI / 2 - Math.atan2(dy, dx), tone })
}
// What is around it then: [left, top, right, bottom]
export function steelBox(kind, long) {
  const [hand, tip] = STEEL[kind]
  const [dx, dy] = [tip[0] - hand[0], tip[1] - hand[1]]
  const [k, a] = [long / Math.hypot(dx, dy), -Math.PI / 2 - Math.atan2(dy, dx)]
  const [x, y, w, h] = boxes[`steel.${kind}`]
  const all = [[x, y], [x + w, y], [x, y + h], [x + w, y + h]].map(([u, v]) => [(u - hand[0]) * k, (v - hand[1]) * k]).map(([u, v]) => [u * Math.cos(a) - v * Math.sin(a), u * Math.sin(a) + v * Math.cos(a)])
  return [Math.min(...all.map((p) => p[0])) - 6, Math.min(...all.map((p) => p[1])) - 6, Math.max(...all.map((p) => p[0])) + 6, Math.max(...all.map((p) => p[1])) + 6]
}

// A noose that hangs from 0,0, on so much rope
export function noose(c, long, kind = 0, tone = INKED) {
  const k = 24 / 440
  const [, , , h] = boxes[`noose.${kind}`]
  const [, , , piece] = boxes.twine
  // Down to the bottom of the loop, as it did when it was only a line and a ring
  const foot = long + 14
  for (let y = foot - h * k + 0.6; y > 0; y -= piece * k * 0.98) { c.save(); c.translate(kind === 1 ? 0 : KNOT[kind] * k, y); thing(c, 'twine', piece * k, { tone }); c.restore() }
  c.save(); c.translate(0, foot); thing(c, `noose.${kind}`, h * k, { tone }); c.restore()
}
// How far the rope above it is from the middle of each
const KNOT = [2, 0, 0, 6, 0]

// The spears, with the middle of the shaft at 0,0 and the point up. 3 is the Hanged King's
const SPEARS = [[113, 534], [297, 522], [475, 508], [653, 522], [845, 523], [1045, 512], [1252, 524], [1429, 522]]
export function spear(c, kind, long, tone = INKED) { pinned(c, `spear.${kind}`, long / boxes[`spear.${kind}`][3], SPEARS[kind], { tone }) }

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
