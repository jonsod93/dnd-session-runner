import { docks, dunes as sandhills, room } from '../scenes/places'
import { waves } from '../scenes/props'
import { domes, island, portal, ridge, undergrowth } from './art'
import { building, caveMouth, darkhavenDrawn, deadTree, khemrathDrawn, mountainDrawn, sandLizard, sundrel, tiralkarDrawn, velzarathDrawn, vesselDrawn, zahraanDrawn } from './creatures'
import { ease, lerp, turning } from './figure'
import { HARNESS, skimmer } from './skimmers'
import { hash } from './hash'
import { moth, pillar, rainforest, rippling, spear, tables, thing, wideAt, noose } from './things'
import { KING } from './traced'

// Places that come back in many stories, put together from the drawings of the flat scenes.
// b: the beat they belong to.

// Anything from the sheets with trees, furniture and tea (see things.js), high units high
export const place = (b, name, x, high, { wide = 1, ...how } = {}) => b.set((c) => thing(c, name, high, { wide }), x, { w: wideAt(name, high) * wide + 8, h: high + 4, below: 4, hand: 0, ...how })

// burn: they are on fire from `in` on, one after the other. In the roof, wherever that is.
export const homes = (b, list, { burn, ...how } = {}) => list.forEach(([x, seed, size = 1.3, w = 54, h = 46], i) => {
  // Every other one stands further back
  const [z, scale] = i % 2 ? [-14, size * 0.92] : [-9, size]
  // From the inn to the watermill, but no tents or stables
  const high = ridge(h, seed) * 1.12
  b.set((c) => building(c, high, [0, 1, 11, 6, 12, 2, 8, 3, 4, 5][seed % 10], { flip: seed % 2 === 1 }), x, { w: high * 1.9, h: high * 1.1, size: scale, on: 'mid', z, dark: i % 2 ? 0.66 : 1.1, hand: 0, ...how })
  if (!burn) return
  const [when, more] = burn === true ? [undefined, 0] : burn
  const at = (side, up, wide, tall, n) => { const late = more + i * 0.35 + n * 0.5; b.fire(x + (side * w * scale) / 31, -0.1 + (up * scale) / 31, wide, tall, { in: when && `${when}${late < 0 ? '-' : '+'}${Math.abs(late).toFixed(2)}`, tongues: 2, z }) }
  at((hash(seed + 5) - 0.5) * 0.2, h + (high - h) * 0.5, 0.62, 1.45, 0)
  at(seed % 2 ? -0.26 : 0.26, h * 1.04, 0.42, 0.85, 1)
})
// kind: 0 a whole village of them, 1 beams, 2 a hearth, 3 a banner, 4 a cart, 5 arches, 6 a well
export const ruins = (b, list, how = {}) => list.forEach(([x, kind, high = 60]) => place(b, `ruin.${kind}`, x, high, { size: 1.1, dark: 0.72, ...how }))
export const woods = (b, list, how = {}) => list.forEach(([x, seed, h = 170]) => b.set((c) => deadTree(c, h, [0, 2, 5, 6, 1][seed % 5], { flip: seed % 3 === 0 }), x, { w: h * 2.4, h: h * 1.15, below: 12, size: 1, hand: 0, ...how }))
export const greens = (b, seed, { x = 0, ...how } = {}) => {
  b.set((c) => rainforest(c, seed), x, { w: 640, h: 250, size: 1.1, hand: 0, dark: 0.42, z: -12, ...how })
  b.set((c) => rainforest(c, seed, true), x, { w: 640, h: 250, size: 1.1, hand: 0, dark: 0.66, ...how })
  // Leaves close by, in the corners
  for (const [side, n] of [[-1, 2], [1, 5]]) b.set((c) => undergrowth(c, 70, 62, seed + n), side * 3.5, { on: 'near', y: -1, w: 260, h: 130, size: 0.95, dark: 1.1, hand: 0, res: 2 })
}
export const hollow = (b, seed, { x = 0, size = 1.05, back = 2, w = 380, h = 170, ...how } = {}) => { b.set((c) => { if (seed % 2) c.scale(-1, 1); caveMouth(c, 0.0105 * (h / 170)) }, x, { w: w * 2, h: h * 1.55, size, hand: 0, dark: 0.72, ...how }); b.mood({ back, dim: 0.22 }) }
export const chamber = (b, seed, { x = 0, size = 1.15, w = 280, h = 130, shelves = true, window = true, back = 1.5 } = {}) => { b.set((c) => room(c, w, h, { seed, shelves: false, window }), x, { w: w + 20, h: h + 16, size }); if (shelves) for (const side of [-1, 1]) place(b, `shelf.${(seed + side + 1) % 4}`, x + (side * w * 0.34 * size) / 31, h * 0.84, { size, z: -8.6, dark: 0.84 }); b.mood({ back }) }
// kind: 0 plain, 1 cracked, 2 with vines, 3 for a palace
export const columns = (b, xs, { kind = 0, broken, snake, ...how } = {}) => xs.forEach((x, i) => b.set((c) => pillar(c, 156, broken?.includes(i) ? 1 : kind, { broken: broken?.includes(i), snake }), x, { w: 60, h: 164, size: 1.1, hand: 0, dark: 0.7, ...how }))
export const sands = (b, seed, { x = 0, h = 62, size = 1.2 } = {}) => b.set((c) => sandhills(c, 520, h, seed, 1), x, { w: 760, h: h * 1.6, size })
export const minarets = (b, list, how = {}) => list.forEach(([x, w, h, seed]) => b.set((c) => domes(c, w, h, seed), x, { w: w * 2.4, h: h + w * 1.6, size: 1.35, hand: 0, ...how }))
// Zah'raan, and Sundrel high above it. above: how high its middle hovers, in metres
export const secondSun = (b, x = 0, { size = 1, above = 6.9, y = -0.1, ...how } = {}) => {
  b.set((c) => zahraanDrawn(c), x, { w: 420, h: 150, below: 6, hand: 0, size, y, ...how })
  b.set((c) => sundrel(c, above - 3.9), x, { w: 110, h: 54, below: 160, hand: 0, size, y: y + above * size, dark: 1.15, move: (s) => [0, 0.05 * Math.sin(s * 0.5)], ...how })
}
// Darkhaven, the capital of Mírgorûn, down to the ground they stand on, and the mountain it
// is built on, whose peak is out of sight
export const capital = (b, x = 0, { size = 1, y = -0.9, flip = false, ...how } = {}) => {
  b.set((c) => mountainDrawn(c), x + (flip ? -0.6 : 0.6), { w: 860, h: 300, below: 8, hand: 0, res: 2.6, z: -16, dark: how.on === 'far' ? 0.5 : 0.9, flip })
  b.set((c) => { c.beginPath(); c.rect(-330, -250, 660, 264 + (y * 31) / size); c.clip(); darkhavenDrawn(c) }, x, { w: 620, h: 232, below: 12, hand: 0, size, y, flip, ...how })
}
// Tir'al'kar on its mountain, and Vel'zarath around its harbour
const city = (draw, w, h) => (b, x = 0, { y = -0.1, size = 1, ...how } = {}) => b.set((c) => { c.beginPath(); c.rect(-400, -330, 800, 336 + (y * 31) / size); c.clip(); draw(c) }, x, { y, w, h, below: 6, hand: 0, size, dark: 0.75, ...how })
export const tiralkar = city((c) => tiralkarDrawn(c), 520, 256)
export const velzarath = city((c) => velzarathDrawn(c), 536, 178)
// Khemrath and the statues that hold it together, down to the ground they stand on
export const khemrath = (b, { x = 0, y = -0.1, size = 1, ...how } = {}) => b.set((c) => { c.beginPath(); c.rect(-400, -330, 800, 340 + (y * 31) / size); c.clip(); khemrathDrawn(c) }, x, { y, w: 770, h: 312, below: 4, hand: 0, size, dark: 0.8, ...how })
// One of the platforms of Solan's caravan, and the lizards that draw it: [x, how far back].
// People on board stand at PLATFORM * size (see skimmers.js). goes: on the move, or at rest
export const dunefarer = (b, x, { size = 1, sail = 1, lizards = [], goes = true, y = 0, dark = 1, seed = 0, ...how } = {}) => {
  const k = 0.62 * size
  const set = (t) => (typeof sail === 'function' ? sail(t) : sail)
  b.set((c, t) => skimmer(c, t, { sail: set(t), seed, reins: goes ? lizards.map(([at]) => [((at - x) * 31) / size + HARNESS[0] * 0.62, HARNESS[1] * 0.62 + 2]) : [] }), x, { size, y, w: 420, h: 196, below: 8, hand: 0, res: 5, on: 'act', z: -1.2, live: true, fps: 40, dark, ...how })
  lizards.forEach(([at, back = 0], n) => b.set((c, t) => sandLizard(c, t + n * 3, { gait: goes ? t * 5.2 + n * 1.9 : null, seed: n + seed }), at, { size: k, y: y + 0.05 + back * 0.16, w: 296, h: 84, below: 6, hand: 0, res: 7, on: 'act', z: -0.9 - back, live: true, fps: goes ? 60 : 30, dark: 0.95 - 0.25 * back, flip: !goes, ...how, turn: undefined, move: how.move }))
}
// In the desert or, wild, where the jungle begins
export const palms = (b, list, { wild = false, ...how } = {}) => list.forEach(([x, h, seed]) => place(b, wild ? `jungle.${[1, 9][seed % 2]}` : `desert.${[0, 3, 1, 10, 2][seed % 5]}`, x, h * 1.25, { flip: seed % 3 === 0, dark: 0.72, ...how }))
// kind: 0 to 2 boulders, from small to large, 3 a slab, 4 a spike, 5 an overhang, 6 a tall cliff, 7 a
// flat one, 8 pillars, 9 an arch, 10 crags, 11 a cliff with a path up its side
export const cliffs = (b, list, how = {}) => list.forEach(([x, kind, high, flip = false]) => place(b, `rock.${kind}`, x, high, { flip, dark: 0.72, ...how }))
export const shelves = (b, xs, { kinds = [2, 0], high = 126, ...how } = {}) => xs.forEach((x, i) => place(b, `shelf.${kinds[i % kinds.length]}`, x, high, { size: 1.1, dark: 0.74, ...how }))
// A table. Things on it stand at 0.84. kind: table, desk or roundtable, laid: see things.js
export const stands = (b, x, { w = 60, kind, laid, z = 0.45, flip, ...how } = {}) => b.set((c) => tables(c, w, { kind, laid, flip }), x, { w: w + 20, h: 48, on: 'act', z, hand: 0, res: 5, ...how })
// Whoever is on it has to be at PIER
export const PIER = 0.36
export const pier = (b, x, w = 260, how = {}) => b.set((c) => docks(c, w), x, { w: w + 30, h: 40, below: 40, on: 'act', z: -1.4, ...how })
export const land = (b, x, w, h, seed, how = {}) => b.set((c) => island(c, w, h, seed), x, { w: w * 1.2, h: h * 1.6, below: 14, hand: 0, ...how })
// kind: 0, 2, 7 and 9 awnings, 1, 5 and 6 pavilions, 3 a small round one, 4 a plain one, 8 a yurt, 10 a
// tipi, 11 one fit for a prince
export const tents = (b, list, how = {}) => list.forEach(([x, kind, high, flip = false]) => place(b, `tent.${kind}`, x, high, { flip, dark: 0.72, ...how }))
export const nooses = (b, list, how = {}) => list.forEach(([x, y, long, seed]) => b.set((c, t) => { c.rotate(Math.sin(t * 0.45 + seed * 2.1) * 0.07); noose(c, long, seed % 5) }, x, { y, w: 50, h: 10, below: long + 50, on: 'mid', live: true, fps: 12, ...how }))
// The Arena of Shifting Sands, all the way to the gate on the other side. They stand on the sand
// at this end, and parts of it float
export const ring = (b, x = 0, { size = 1, dark = 0.55 } = {}) => {
  const k = 340 / 1530 // units for each pixel of its drawing
  const [middle, ground] = [767, 726]
  b.set((c) => { c.beginPath(); c.rect(-200, -200, 400, 204); c.clip(); c.translate(0, (964 - ground) * k); thing(c, 'arena', 903 * k) }, x, { w: 356, h: 156, below: 4, hand: 0, size, dark })
  ;[[470, 478, 106], [1118, 572, 110], [1024, 786, 124]].forEach(([px, foot, high], n) => place(b, `adrift.${n}`, x + ((px - middle) * k * size) / 31, high * k, { y: ((ground - foot) * k * size) / 31, size, dark: dark + 0.12, z: -7, res: 6, move: (s) => [0.16 * Math.sin(s * 0.23 + n * 2), 0.13 * Math.sin(s * 0.5 + n * 2.1) + (n === 2 ? 0.7 : 0.1)] }))
}

// The door at the bottom of the tomb, with a king cut into it. open, blood: 0 to 1
let king = null
export const kingsDoor = (b, open, blood, how = {}) => b.set((c, t) => {
  king ??= new Path2D(KING)
  const wide = open(t)
  const gap = 40 * wide
  const full = blood(t)
  const arch = (w, top, foot = 4) => { c.beginPath(); c.moveTo(-w, foot); c.lineTo(-w, -top * 0.72); c.quadraticCurveTo(-w * 0.95, -top * 0.97, 0, -top); c.quadraticCurveTo(w * 0.95, -top * 0.97, w, -top * 0.72); c.lineTo(w, foot); c.closePath() }
  c.fillStyle = '#4a3624'
  arch(92, 240); c.fill()
  // Stones around it
  c.strokeStyle = '#a98f66'
  c.lineWidth = 0.8
  c.beginPath()
  for (let i = 0; i < 8; i++) for (const side of [-1, 1]) { c.moveTo(side * 69, -20 * i - 6); c.lineTo(side * 90, -20 * i - 5) }
  for (let i = 1; i < 12; i++) { const a = Math.PI * (i / 12); c.moveTo(Math.cos(a) * 69, -166 - Math.sin(a) * 50); c.lineTo(Math.cos(a) * 90, -168 - Math.sin(a) * 71) }
  c.stroke()
  // Nothing at all behind it: only light, for whoever comes out to stand against
  if (wide > 0) { c.globalCompositeOperation = 'destination-out'; c.fillStyle = '#000'; arch(67, 215); c.fill(); c.globalCompositeOperation = 'source-over' }
  for (const side of [-1, 1]) {
    c.save()
    arch(67, 215); c.clip()
    c.translate(side * gap * 1.5, 0)
    c.beginPath(); c.rect(side < 0 ? -72 : 0, -230, 72, 240); c.clip()
    c.fillStyle = '#7d6746'
    arch(64, 211); c.fill()
    // Iron bands with their rivets
    c.fillStyle = '#594530'
    for (const y of [-14, -196 + 14]) c.fillRect(-64, y - 5, 128, 9)
    c.fillStyle = '#a98f66'
    for (const y of [-14, -182]) for (let x = -58; x <= 58; x += 11.6) { c.beginPath(); c.arc(x, y - 0.6, 1.6, 0, 7); c.fill() }
    // Once it is open, nobody is looking at the carving any more
    if (wide < 0.6) {
      c.globalAlpha = 1 - wide / 0.6
      c.translate(4, -28)
      c.scale(0.66, 0.66)
      c.fillStyle = '#d9c391'
      c.fill(king, 'evenodd')
      // It fills from below
      if (full > 0) { c.save(); c.beginPath(); c.rect(-150, 6 - 212 * full, 300, 230); c.clip(); c.fillStyle = '#150b06'; c.fill(king, 'evenodd'); c.restore() }
      c.globalAlpha = 1
    }
    c.restore()
  }
  c.fillStyle = '#110905'
  if (gap < 1) c.fillRect(-0.7, -210, 1.4, 214)
}, 0.9, { w: 200, h: 250, size: 0.68, on: 'act', z: -4, dark: 0.5, live: true, fps: 15, res: 2.6, ...how })
// The Hanged King's three spears, all alike. They hover behind him wherever he goes, and do what he
// wants. strike: when they fly at somebody, and at: where that is. size, z: his own, if he is larger
// than usual or further back
export const spears = (b, one, { strike, at, size = 1, z = 0, ...how } = {}) => {
  if (!one) return
  const { path } = one.stays.at(-1)
  const when = strike === undefined ? Infinity : b.T(strike)
  const pose = (t, n) => {
    const [x, y, , turn] = path(t)
    // When he turns around they drift past behind him, one after the other
    const { dir, since } = path.looks ? turning(path.looks, t) : { dir: Math.sin(turn), since: Infinity }
    const way = dir * lerp(-1, 1, ease((since - 0.15 * n) / 1.5))
    const bob = Math.sin(t * 0.9 + n * 1.7)
    const waits = [x - way * (0.56 + 0.33 * n) * size, y + (1.5 + 0.17 * n + 0.04 * bob) * size, way * (0.1 + 0.13 * n) + 0.015 * bob]
    const s = t - when - n * 0.17
    if (s <= 0) return waits
    // They lie down in the air above his head, wait for a heartbeat, and strike down past him
    const side = Math.sign(way) || 1
    const aimed = [x - side * (0.05 + 0.16 * n), y + 2.5 + 0.2 * n, -side * (Math.PI * 0.5 + 0.3)]
    const k = ease(s / 0.7)
    const f = Math.min(1, Math.max(0, (s - 0.95) / 0.13)) ** 1.6
    const hit = [at[0] + side * 0.17 * (n - 1), at[1] + 0.13 * (n - 1), -side * (Math.PI * 0.5 + 0.95 - 0.07 * (n - 1))]
    return waits.map((v, i) => { const lying = v + (aimed[i] - v) * k; return lying + (hit[i] - lying) * f })
  }
  for (let n = 0; n < 3; n++) b.set((c) => spear(c, 3, 82), 0, { w: 26, h: 46, below: 46, size: 0.95 * size, on: 'act', z: z + 0.55 + 0.05 * n, hand: 0, res: 8, move: (s, t) => pose(t, n).slice(0, 2), turn: (s, t) => pose(t, n)[2], ...how })
}
// A skull, black against the light

// Something that creeps along the ground from a point, k from 0 to 1
export const creeping = (c, k, reach = 190) => {
  c.fillStyle = '#110905'
  for (let i = 0; i < 15; i++) {
    const way = i % 2 ? 1 : -1
    const far = (30 + (reach - 30) * hash(i + 3)) * Math.max(0, Math.min(1, k * 1.5 - 0.5 * hash(i)))
    if (far < 2) continue
    const high = (4 + 10 * hash(i * 3)) * Math.min(1, far / 40)
    c.beginPath(); c.moveTo(0, 6)
    c.bezierCurveTo(way * far * 0.3, -high, way * far * 0.6, 4 - high * 0.4, way * far, 5 - 6 * hash(i * 7))
    c.bezierCurveTo(way * far * 0.6, 8 - high * 0.2, way * far * 0.3, 7, 0, 10); c.fill()
  }
}

// A spell that lives, hovering a little over the ground. There are ten of them: 0 of light,
// 1 smoke, 2 of the mind, 3 crystal, 4 wind, 5 of the green, 6 lightning, 7 time, 8 of books and 9
// night
export const umbrial = (b, kind, x, high, { y = 0.12, ...how } = {}) => b.set((c, t) => rippling(c, `umbrial.${kind}`, high, t * 0.8, { much: 2.6 * (high / 80), flip: true }), x, { y, w: wideAt(`umbrial.${kind}`, high) + 12, h: high + 6, below: 6, hand: 0, res: 6, on: 'act', z: -1, live: true, fps: 30, move: (s) => [0, 0.05 * Math.sin(s * 0.9 + kind)], ...how })
// Blaze, a chef made of fire. low: how far he is bowed down, a function of time, 0 to 1
export const blaze = (b, x, { low = () => 0, high = 66, flip = false, ...how } = {}) => {
  // He keeps his shape, and only smoulders at the edges
  b.water({ rise: 0.1, cool: 7, hush: 1 }, how.in)
  b.set((c, t) => {
    const k = low(t)
    c.scale(1 + 0.12 * k, 1 - 0.36 * k)
    rippling(c, 'blaze', high, t, { much: 0.9, burns: true, flip, tone: '#000' })
    // His eyes, wider than they are drawn, or the fire would close them. They flicker along with the rest
    const sway = 0.9 * 0.66 * (Math.sin(t * 3.4 + 2.15) + 0.4 * Math.sin(t * 6.1 + 3.6))
    c.globalCompositeOperation = 'destination-out'
    for (const [px, py, wide, tall, turn] of [[581, 362, 33, 15, 0.95], [652, 376, 24, 13, -0.75]]) {
      c.beginPath()
      c.ellipse(sway + ((flip ? -1 : 1) * (px - 510) * high) / 1515, ((py - 1520) * high) / 1515, (wide * high) / 1515, (tall * high) / 1515, flip ? -turn : turn, 0, 7)
      c.fill()
    }
    c.globalCompositeOperation = 'source-over'
  }, x, { w: 62, h: 74, below: 4, hand: 0, res: 11, on: 'blaze', z: -0.4, live: true, fps: 40, ...how })
}
// The door that Samuel's key belongs to, with its lock where the middle of the sun was
export const lockedDoor = (b, x, how = {}) => b.set((c) => { portal(c, 62, 80, { seed: 5 }); c.translate(0, -34); c.save(); c.globalCompositeOperation = 'destination-out'; c.translate(0, 1.6); thing(c, 'keyhole', 35, { wide: 1.16 }); c.restore(); thing(c, 'keyhole', 32) }, x, { hand: 0, w: 80, h: 90, size: 1.1, on: 'act', z: -2, dark: 0.9, ...how })
// Red moths, on the sheet of fire: with mood({ red: 1 }). k: how close they gather around
// the point they circle.
export const moths = (b, x, y, { count = 26, wide = 60, size = 4, gather = () => 0, burst = false, seed = 1, ...how } = {}) => {
  // Barely any red behind them
  b.water({ cool: 50 })
  return b.set((c, t) => {
  const k = gather(t)
  for (let i = 0; i < count; i++) {
    const a = t * (0.35 + 0.4 * hash(seed + i)) + i * 2.4
    const r = wide * ((burst ? 0.25 - 0.22 * k : 0.25) + 0.75 * hash(seed * 3 + i)) * (1 - k * 0.88)
    // Close together they have the outline of somebody small, and not of a box
    const [px, py] = [Math.cos(a) * r * (burst ? 1 - (0.6 - 0.35 * Math.sin(a)) * k : 1 - 0.35 * k), (burst ? Math.sin(a) * (1 + 0.5 * k) : Math.sin(a * 1.6 + i) * (1 - k) + Math.sin(a) * 1.5 * k) * r * 0.62]
    c.save()
    c.translate(px, py)
    c.rotate(0.7 * Math.sin(a * 1.3 + i * 5))
    moth(c, size * 2.7 * (0.7 + 0.6 * hash(i * 7)) * (burst ? 1 - 0.45 * k : 1), Math.abs(Math.sin(t * 7 + i)), i + seed)
    c.restore()
  }
}, x, { y, w: wide * 2.3 + size * 3, h: wide * 0.75 + size * 1.5, below: wide * 0.75 + size * 1.5, on: 'blaze', live: true, res: 3, hand: 0, ...how })
}
// Ash that falls all the time: a few large flakes close by, and many small ones. They tumble, and leave
// nothing behind in the water. k: how dense it looks
const FLAKES = 44
export const ash = (b, k = 0.5) => b.set((c, t) => {
  for (let i = 0; i < 130; i++) {
    const near = i < 15
    const name = `flake.${near ? i : 12 + (i % (FLAKES - 12))}`
    const long = near ? 5 + 4.5 * hash(i) ** 2 : 1.9 + 2.6 * hash(i * 3) ** 1.5
    const u = (t * (near ? 0.05 + 0.02 * hash(i) : 0.032 + 0.026 * hash(i)) + hash(i + 40)) % 1
    c.save()
    c.globalAlpha = near ? 1 : 0.72 + 0.28 * hash(i * 5)
    c.translate((hash(i + 90) - 0.5) * 320 + 26 * (u - 0.5) + Math.sin(t * 0.55 + i) * (near ? 8 : 5), -182 * (1 - u))
    c.rotate(i * 2.1 + 0.9 * Math.sin(t * 0.5 + i * 1.3) + t * 0.12 * (i % 2 ? 1 : -1))
    c.scale(1, 0.45 + 0.55 * Math.abs(Math.cos(t * 0.8 + i * 2)))
    const high = long / Math.max(1, wideAt(name, 1))
    c.translate(0, high / 2)
    thing(c, name, high)
    c.restore()
  }
}, 0, { w: 330, h: 184, on: 'act', crisp: true, hand: 0, res: 4, z: -5, live: true, fps: 40, size: 1.1, k: 0.3 + k })

// Banners on tall poles, hanging from their bars. Only the cloth moves. kind: which one on the sheet
export const standards = (b, xs, { kind = 1, high = 128, cloth = 62, ...how } = {}) => xs.forEach((x, i) => b.set((c, t) => {
  c.fillStyle = '#110905'
  // It ends behind the tip of the cloth, or it would be seen through what is cut out of that
  const top = cloth * 0.86 - high
  c.beginPath(); c.moveTo(-1.9, 2); c.lineTo(-1.5, top * 0.45); c.lineTo(-1, top); c.lineTo(1, top); c.lineTo(1.3, top * 0.55); c.lineTo(2, 2); c.fill()
  c.translate(0, cloth - high)
  rippling(c, `banner.${kind}`, cloth, t * 0.8 + i * 2.3, { much: 2.2, firm: 0.16 })
}, x, { w: cloth + 14, h: high + 6, below: 4, hand: 0, res: 7, on: 'act', z: -2, live: true, fps: 24, dark: 0.85, ...how }))

// The sea: a few rows of waves, the last ones in front of everything. y: how high it stands
export const sea = (b, { y = 0, rows = 3, body = 0.5, front = 1, x = 0, half = 260, still = 0.6, ...how } = {}) => {
  for (let i = 0; i < rows; i++) b.set((c, t) => waves(c, half, t * still, i, body + 0.06 * i), x + (i % 2) * 0.4, { y: (typeof y === 'number' ? y : 0) - 0.05 - i * 0.16, on: i < rows - front ? 'mid' : 'act', z: i < rows - front ? undefined : 0.9 + i * 0.1, w: half * 2 + 40, h: 40, below: 60, live: true, fps: 20, res: 2, ...how })
}
// A ship under sail, 12 metres long, bound to the right. sail: 0 for no sails, 1 for
// all of them. With people on board it has to be larger, `aboard`: then its deck is at DECK,
// and it is painted in thinner ink, or nobody would be seen in front of it.
export const DECK = 1.08
export const vessel = (b, x, { size = 1.4, sail = 1, aboard = false, y = 0, ...how } = {}) => b.set((c, t) => vesselDrawn(c, t, { sail: typeof sail === 'function' ? sail(t) : sail }), x, { size: aboard ? 2.07 : size * 0.8, y: aboard ? -0.31 : y, w: 420, h: 256, below: 16, hand: 0, on: 'act', z: -1.2, dark: aboard ? 0.4 : 1, live: true, fps: 20, res: 4, ...how })
