import { arena, bookshelf, cave, docks, domes, dunes, jungle, palm, pillar, rocks, room, rope, ruin, skull, table, tree, undergrowth } from '../scenes/places'
import { house, ship, spire, tent, waves } from '../scenes/props'
import { hash } from './hash'

// Places that come back in many stories, put together from the drawings of the flat scenes.
// b: the beat they belong to.

export const homes = (b, list, how = {}) => list.forEach(([x, seed, size = 1.3, w = 54, h = 46], i) => b.set((c) => house(c, w, h, seed, 0), x, { w: 90, h: 120, size: i % 2 ? size * 0.82 : size, on: i % 2 ? 'far' : 'mid', k: i % 2 ? 0.8 : 1, ...how }))
export const ruins = (b, list, how = {}) => list.forEach(([x, seed, size = 1.4, w = 92, h = 60]) => b.set((c) => ruin(c, w, h, seed), x, { w: w * 1.5, h: h * 1.7, size, ...how }))
export const woods = (b, list, how = {}) => list.forEach(([x, seed, h = 170, gnarl = 1.1]) => b.set((c) => tree(c, h, seed, { gnarl }), x, { w: h * 1.7, h: h * 1.35, size: 1, ...how }))
export const greens = (b, seed, { x = 0, ...how } = {}) => {
  b.set((c) => jungle(c, 440, 200, seed, 1), x, { w: 520, h: 270, size: 1.1, ...how })
  // Leaves close by, in the corners
  for (const [side, n] of [[-1, 2], [1, 5]]) b.set((c) => undergrowth(c, 20, 70, seed + n, 1), side * 3.4, { on: 'near', y: -1, w: 260, h: 130, size: 0.95, dark: 1.1 })
}
export const hollow = (b, seed, { x = 0, size = 1.05, back = 2.8, w = 380, h = 170, ...how } = {}) => { b.set((c) => cave(c, w, h, seed), x, { w: w * 2, h: h * 1.55, size, ...how }); b.mood({ back, dim: 0.22 }) }
export const chamber = (b, seed, { x = 0, size = 1.15, w = 280, h = 130, shelves = true, window = true, back = 1.5 } = {}) => { b.set((c) => room(c, w, h, { seed, shelves, window }), x, { w: w + 20, h: h + 16, size }); b.mood({ back }) }
export const columns = (b, xs, how = {}) => xs.forEach((x, i) => b.set((c) => pillar(c, 150, { broken: how.broken?.includes(i) ? 1 : 0, snake: how.snake }), x, { w: 60, h: 190, size: how.size ?? 1.1, y: -0.1, in: how.in, k: how.k }))
export const sands = (b, seed, { x = 0, h = 62, size = 1.2 } = {}) => b.set((c) => dunes(c, 520, h, seed, 1), x, { w: 760, h: h * 1.6, size })
export const minarets = (b, list, how = {}) => list.forEach(([x, w, h, seed]) => b.set((c) => domes(c, w, h, seed), x, { w: w * 2.4, h: h * 1.9, size: 1.35, ...how }))
export const spires = (b, seed, { xs = [-4.6, -3.5, -2.6, -1.5, -0.4, 0.8, 1.9, 2.9, 4, 5], lit = 1, size = 1.1, ...how } = {}) => xs.forEach((x, i) => b.set((c) => spire(c, 28 + 8 * hash(seed + i), 66 + 56 * hash(seed * 3 + i), i + seed, lit), x, { w: 80, h: 230, size, on: i % 2 ? 'mid' : 'far', ...how }))
export const palms = (b, list) => list.forEach(([x, h, seed]) => b.set((c) => palm(c, h, seed, 1), x, { w: h * 1.6, h: h * 1.5 }))
export const cliffs = (b, list, how = {}) => list.forEach(([x, w, h, seed]) => b.set((c) => rocks(c, w, h, seed, undefined, 0.3), x, { w: w * 1.2, h: h * 1.4, ...how }))
export const shelves = (b, xs) => xs.forEach((x, i) => b.set((c) => bookshelf(c, 62, 126, i + 3), x, { w: 70, h: 136, size: 1.1 }))
export const stands = (b, x, { w = 60, cloth = false, z = 0.45, ...how } = {}) => b.set((c) => table(c, w, { cloth }), x, { w: w + 20, h: 40, on: 'act', z, ...how })
export const pier = (b, x, w = 260, how = {}) => b.set((c) => docks(c, w), x, { w: w + 30, h: 40, below: 40, on: 'act', z: -1.4, y: 0, ...how })
export const tents = (b, list) => list.forEach(([x, w, h, size = 1.2]) => b.set((c) => tent(c, w, h), x, { w: w * 1.5, h: h * 1.6, size }))
export const nooses = (b, list, how = {}) => list.forEach(([x, y, long, seed]) => b.set((c, t) => rope(c, long, t * 0.5, seed), x, { y, w: 50, h: 10, below: long + 50, on: 'mid', live: true, fps: 12, ...how }))
export const ring = (b) => b.set((c) => arena(c, 430, 118), 0, { w: 460, h: 160, size: 1.1 })

// The door at the bottom of the tomb, with a hanged man cut into it. open, blood: 0 to 1
const hanged = () => {
  const p = new Path2D()
  // The rope, and a head that hangs to the side of it, with long hair
  p.rect(1.6, -204, 3, 86)
  p.ellipse(-7, -113, 9.5, 13, 0.62, 0, 7)
  p.moveTo(-1, -124); p.bezierCurveTo(-20, -124, -27, -100, -22, -74); p.lineTo(-18, -86); p.lineTo(-14, -70); p.lineTo(-11, -90); p.lineTo(-6, -98); p.closePath()
  p.ellipse(1, -99, 7.5, 3, -0.3, 0, 7)
  // Shoulders that slope, arms straight down, a gown in rags
  p.moveTo(-3, -98); p.bezierCurveTo(-8, -92, -19, -88, -20, -76); p.lineTo(-24, -36); p.lineTo(-25, -22); p.lineTo(-22, -16); p.lineTo(-19, -24); p.lineTo(-14, -66)
  p.lineTo(-16, -24); p.lineTo(-19, 4); p.lineTo(-13, -4); p.lineTo(-10, 8); p.lineTo(-7, 0); p.lineTo(-7.5, 14); p.lineTo(-4.5, 26); p.lineTo(-2.5, 13); p.lineTo(-1.5, 1)
  p.lineTo(2, 7); p.lineTo(3, 2); p.lineTo(3, 15); p.lineTo(6.5, 27); p.lineTo(8, 14); p.lineTo(8, 0); p.lineTo(12, 6); p.lineTo(15, -3); p.lineTo(19, 3); p.lineTo(16, -26); p.lineTo(14, -66)
  p.lineTo(19, -24); p.lineTo(22, -15); p.lineTo(25, -22); p.lineTo(24, -37); p.lineTo(20, -76); p.bezierCurveTo(19, -88, 9, -92, 5, -98); p.closePath()
  return p
}
export const kingsDoor = (b, open, blood, how = {}) => b.set((c, t) => {
  const gap = 40 * open(t)
  const full = blood(t)
  c.fillStyle = '#2a1c12'
  c.beginPath(); c.moveTo(-92, 4); c.lineTo(-92, -170); c.quadraticCurveTo(-88, -232, 0, -240); c.quadraticCurveTo(88, -232, 92, -170); c.lineTo(92, 4); c.fill()
  // Nothing at all behind it
  c.fillStyle = '#000'
  c.beginPath(); c.moveTo(-66, 4); c.lineTo(-66, -160); c.quadraticCurveTo(-62, -208, 0, -214); c.quadraticCurveTo(62, -208, 66, -160); c.lineTo(66, 4); c.fill()
  for (const side of [-1, 1]) {
    c.save()
    c.beginPath(); c.rect(side < 0 ? -70 : 0, -230, 70, 236); c.clip()
    c.translate(side * gap * 1.5, 0)
    c.fillStyle = '#5a452f'
    c.beginPath(); c.moveTo(-63, 4); c.lineTo(-63, -158); c.quadraticCurveTo(-60, -204, 0, -210); c.quadraticCurveTo(60, -204, 63, -158); c.lineTo(63, 4); c.fill()
    c.translate(0, -34)
    const man = hanged()
    c.fillStyle = '#a98f66'
    c.fill(man)
    // It fills from below
    if (full > 0) { c.save(); c.beginPath(); c.rect(-80, 20 - 220 * full, 160, 240); c.clip(); c.fillStyle = '#150b06'; c.fill(man); c.restore() }
    c.restore()
  }
  c.fillStyle = '#110905'
  if (gap < 1) c.fillRect(-0.7, -210, 1.4, 214)
}, 0.9, { w: 200, h: 250, size: 0.68, on: 'act', z: -4, dark: 0.8, live: true, fps: 15, res: 2, ...how })
// A skull, black against the light
export const bones = (c, size) => {
  skull(c, size, '#110905')
  c.globalCompositeOperation = 'destination-out'
  c.fillStyle = '#000'
  for (const x of [-0.4, 0.4]) { c.beginPath(); c.ellipse(x * size, -0.08 * size, 0.25 * size, 0.29 * size, 0, 0, 7); c.fill() }
  c.beginPath(); c.moveTo(0, 0.3 * size); c.lineTo(-0.11 * size, 0.52 * size); c.lineTo(0.11 * size, 0.52 * size); c.fill()
  for (let i = -2; i <= 2; i++) c.fillRect(i * 0.17 * size - 0.02 * size, 0.78 * size, 0.045 * size, 0.24 * size)
  c.globalCompositeOperation = 'source-over'
}

// Something low to sit on
export const stool = (c) => { c.fillStyle = '#110905'; c.fillRect(-9, -15, 18, 3); c.fillRect(-8, -13, 2.6, 13); c.fillRect(5.4, -13, 2.6, 13); c.fillRect(-7, -7, 14, 1.6) }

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

// A spell that lives: hardly more than a ripple with a hole for a face
export const umbral = (c, t, n) => {
  c.fillStyle = '#110905'
  c.beginPath(); c.moveTo(0, -112)
  for (let i = 1; i <= 10; i++) c.lineTo((8 + i * 2.1) + Math.sin(t * 0.9 + i * 0.8 + n) * (1 + i * 0.5), -112 + i * 8.4)
  for (let k = 0; k < 6; k++) { const x = 26 - k * 10; c.quadraticCurveTo(x - 1, 6 + 12 * Math.sin(t * 0.7 + k + n), x - 5, -22 - 9 * Math.sin(t * 0.6 + k * 2)) }
  for (let i = 10; i >= 1; i--) c.lineTo(-(8 + i * 2.1) + Math.sin(t * 0.9 + i * 0.8 + n + 1) * (1 + i * 0.5), -112 + i * 8.4)
  c.fill()
  c.globalCompositeOperation = 'destination-out'
  c.beginPath(); c.ellipse(0, -92, 4.4, 7.5, 0, 0, 7); c.fill()
  c.lineWidth = 1.8
  for (const r of [17, 24]) { c.beginPath(); c.arc(0, -64, r * 0.55, 0.4 + n, 4.6 + n); c.stroke() }
  c.globalCompositeOperation = 'source-over'
}
// Red moths, on the sheet of fire: with mood({ red: 1 }). k: how close they gather around
// the point they circle.
export const moths = (b, x, y, { count = 26, wide = 60, size = 4, gather = () => 0, seed = 1, ...how } = {}) => b.set((c, t) => {
  c.fillStyle = '#000'
  const k = gather(t)
  for (let i = 0; i < count; i++) {
    const a = t * (0.35 + 0.4 * hash(seed + i)) + i * 2.4
    const r = wide * (0.25 + 0.75 * hash(seed * 3 + i)) * (1 - k * 0.88)
    const [px, py] = [Math.cos(a) * r, Math.sin(a * 1.6 + i) * r * 0.62]
    const s = size * (0.7 + 0.6 * hash(i * 7))
    const open = 0.25 + 0.75 * Math.abs(Math.sin(t * 7 + i))
    for (const side of [-1, 1]) { c.beginPath(); c.moveTo(px, py); c.quadraticCurveTo(px + side * s * 0.5 * open, py - s, px + side * s * 1.1 * open, py - s * 0.7); c.quadraticCurveTo(px + side * s * open, py, px + side * s * 0.5 * open, py + s * 0.1); c.quadraticCurveTo(px + side * s * 0.7 * open, py + s * 0.6, px, py + s * 0.3); c.fill() }
  }
}, x, { y, w: wide * 2.3 + size * 3, h: wide * 0.75 + size * 1.5, below: wide * 0.75 + size * 1.5, on: 'blaze', live: true, res: 3, ...how })
// Ash that falls all the time
export const ash = (b, k = 0.5) => b.set((c, t) => { c.fillStyle = '#110905'; for (let i = 0; i < 90; i++) { const u = (t * (0.035 + 0.03 * hash(i)) + hash(i + 40)) % 1; c.beginPath(); c.ellipse((hash(i + 90) - 0.5) * 300 + Math.sin(t * 0.7 + i) * 6, -170 * (1 - u), 0.9 + hash(i * 3), 0.6, i, 0, 7); c.fill() } }, 0, { w: 320, h: 176, on: 'act', z: -5, live: true, fps: 30, size: 1.1, k })

// The sea: a few rows of waves, the last ones in front of everything. y: how high it stands
export const sea = (b, { y = 0, rows = 3, body = 0.5, front = 1, x = 0, half = 260, still = 0.6, ...how } = {}) => {
  for (let i = 0; i < rows; i++) b.set((c, t) => waves(c, half, t * still, i, body + 0.06 * i), x + (i % 2) * 0.4, { y: (typeof y === 'number' ? y : 0) - 0.05 - i * 0.16, on: i < rows - front ? 'mid' : 'act', z: i < rows - front ? undefined : 0.9 + i * 0.1, w: half * 2 + 40, h: 40, below: 60, live: true, fps: 20, res: 2, ...how })
}
// A ship, 9 metres long. Its deck is at DECK. how.sail: 0 for no sails, 1 for all of them
export const DECK = 1.08
export const vessel = (b, x, { size = 1.4, sail = 1, lit = 0, ...how } = {}) => b.set((c, t) => ship(c, t * 0.5, { furled: 1 - (typeof sail === 'function' ? sail(t) : sail), lit }), x, { size, w: 260, h: 230, below: 30, on: 'act', z: -1.2, live: true, fps: 15, res: 2, ...how })
