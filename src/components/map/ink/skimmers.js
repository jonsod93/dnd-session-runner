import { INK } from '../scenes/figures'
import { limb, shape, spline } from './shapes'
import { hash } from './hash'

// How the caravan of Solan Varoth crosses the dunes: platforms on slim hulls, with silk sails
// shaped like the claw of a crab, drawn by sand lizards in harness. In the units of the flat
// scenes, 31 to a metre, with the sand at 0,0 and heading right.

const line = (c, points) => { c.beginPath(); points.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke() }
const cut = (c, make, alpha = 1) => { c.save(); c.globalCompositeOperation = 'destination-out'; c.globalAlpha = alpha; make(); c.restore() }
const mix = (a, b, k) => a + (b - a) * k

// How high the deck is, in metres
export const PLATFORM = 1.16
const DECK = -36

// A hull like that of a canoe, with both ends swept up
function hull(c, long, x, y, deep, { rows = true } = {}) {
  const half = long / 2
  shape(c, spline([
    [x - half - 9, y - deep - 13], [x - half - 3, y - deep - 5], [x - half * 0.8, y - deep + 1.4], [x - half * 0.3, y - deep + 3], [x + half * 0.35, y - deep + 2.6], [x + half * 0.82, y - deep - 0.6], [x + half + 6, y - deep - 10], [x + half + 17, y - deep - 22],
    [x + half + 13, y - deep - 9], [x + half * 0.95, y - deep * 0.42], [x + half * 0.7, y - 1.4], [x + half * 0.2, y + 1.6], [x - half * 0.45, y + 1.4], [x - half * 0.86, y - deep * 0.3], [x - half - 5, y - deep * 0.95],
  ], { closed: true, fine: 9 }))
  if (!rows) return
  cut(c, () => {
    c.lineWidth = 0.8; c.lineCap = 'round'
    line(c, spline([[x - half * 0.93, y - deep + 4], [x - half * 0.3, y - deep + 7], [x + half * 0.4, y - deep + 6.4], [x + half * 0.95, y - deep + 0.6]], { fine: 10 }))
    c.lineWidth = 0.5
    line(c, spline([[x - half * 0.8, y - deep + 8], [x, y - deep + 11.4], [x + half * 0.8, y - deep + 6.4]], { fine: 10 }))
  }, 0.5)
}

// A sail between two curved spars that meet at its foot. open: 0 furled, 1 full of wind
function claw(c, t, x, y, high, open, seed) {
  const swell = open * (1 + 0.05 * Math.sin(t * 1.3 + seed))
  const lean = 0.05 + 0.02 * Math.sin(t * 0.9 + seed * 2)
  c.save()
  c.translate(x, y)
  c.rotate(lean)
  const spar = (side, spread) => spline([[0, 0], [side * spread * 0.62, -high * 0.3], [side * spread * 1.06, -high * 0.66], [side * spread * 0.94, -high]], { fine: 10 })
  const back = spar(-1, mix(2, high * 0.44, swell))
  const front = spar(1, mix(2, high * 0.27, swell))
  const [a, b] = [back.at(-1), front.at(-1)]
  // The upper edge is hollow, as in the claw of a crab
  const top = spline([a, [mix(a[0], b[0], 0.28), a[1] + high * 0.2 * swell], [mix(a[0], b[0], 0.6), a[1] + high * 0.235 * swell], [mix(a[0], b[0], 0.86), a[1] + high * 0.12 * swell], b], { fine: 8 })
  c.save()
  c.globalAlpha *= 0.62
  shape(c, [...back, ...top, ...[...front].reverse()])
  c.restore()
  // Seams in the silk
  if (open > 0.2) cut(c, () => {
    c.lineWidth = 0.7; c.lineCap = 'round'
    for (const k of [0.2, 0.4, 0.6, 0.8]) { const to = top[Math.round(k * (top.length - 1))]; line(c, spline([[to[0] * 0.08, -high * 0.12], [to[0] * 0.66 + 3 * Math.sin(t * 1.3 + k * 5), to[1] * 0.55], [to[0], to[1] + 2]], { fine: 8 })) }
  }, 0.42 * open)
  limb(c, back, (k) => 1.7 - 0.9 * k)
  limb(c, front, (k) => 1.9 - 1 * k)
  // Ribbons from the tips
  for (const [[px, py], n] of [[a, 0], [b, 1]]) limb(c, spline(Array.from({ length: 6 }, (_, k) => [px - k * 5.2, py + Math.sin(t * 3 - k * 0.9 + n * 2 + seed) * k * 0.9 + k * 0.7]), { fine: 5 }), (k) => 1.1 * (1 - k))
  c.restore()
}

// sail: 0 furled, 1 set. reins: where the harnesses of the lizards are, [x, y] seen from the
// middle of the platform. long: of the platform
export function skimmer(c, t, { sail = 1, reins = [], long = 214, seed = 0 } = {}) {
  c.fillStyle = c.strokeStyle = INK
  const half = long / 2
  // The hull on the other side, and the beams that tie the two together
  c.save(); c.globalAlpha = 0.72; hull(c, long * 1.02, 9, -7, 13, { rows: false }); c.restore()
  hull(c, long * 1.06, 0, 0, 16)
  for (let i = 0; i < 6; i++) {
    const x = -half * 0.84 + (i / 5) * half * 1.68
    limb(c, spline([[x - 1, -12], [x + (i % 2 ? 1 : -1), -22], [x, DECK + 3]], { fine: 5 }), (k) => 2.5 - 0.6 * k)
    // Struts, and the rope they are lashed with
    if (i < 5) limb(c, [[x + 2, -14], [x + half * 0.3, DECK + 4]], () => 0.8)
    cut(c, () => { c.lineWidth = 0.55; for (let k = 0; k < 3; k++) line(c, [[x - 3, DECK + 7 + k * 2], [x + 3, DECK + 6 + k * 2]]) }, 0.55)
  }
  // Planks, no two of them alike
  const edge = (side) => Array.from({ length: 23 }, (_, i) => [-half - 4 + (i / 22) * (long + 8), side ? DECK + 5 + hash(i * 3 + seed) * 1.5 : DECK + (hash(i * 7 + seed) - 0.5) * 0.7])
  shape(c, [...edge(0), ...edge(1).reverse()])
  cut(c, () => { c.lineWidth = 0.6; for (let i = 1; i < 22; i++) { const x = -half + (i / 22) * long + hash(i) * 3; line(c, [[x, DECK + 1.6], [x + 0.6, DECK + 4.4]]) } }, 0.42)
  // A low rail with cloth hung over it, open in the middle
  const post = (x, h) => limb(c, [[x, DECK + 1], [x + 0.3, DECK - h]], (k) => 1 - 0.2 * k)
  for (const [from, to] of [[-half, -half * 0.8], [half * 0.72, half]]) {
    for (const k of [0, 0.5, 1]) post(mix(from, to, k), 13)
    limb(c, spline([[from - 1, DECK - 12.6], [(from + to) / 2, DECK - 11.4], [to + 1, DECK - 12.6]], { fine: 8 }), () => 0.8)
  }
  // Shelter at the stern: silk over bent poles, with fringes
  const [sx, wide, high] = [-half * 0.74, long * 0.13, 47]
  const flap = 1.4 * Math.sin(t * 1.7 + seed)
  shape(c, [...spline([[sx - wide, DECK - high * 0.6 + flap * 0.4], [sx - wide * 0.5, DECK - high * 0.93], [sx, DECK - high], [sx + wide * 0.55, DECK - high * 0.94], [sx + wide * 1.1, DECK - high * 0.66 + flap]], { fine: 8 }), ...spline([[sx + wide * 1.02, DECK - high * 0.57 + flap], [sx + wide * 0.4, DECK - high * 0.8], [sx, DECK - high * 0.84], [sx - wide * 0.5, DECK - high * 0.76], [sx - wide * 0.94, DECK - high * 0.5 + flap * 0.4]], { fine: 8 })])
  for (const k of [-0.88, 0.94]) limb(c, spline([[sx + wide * k, DECK], [sx + wide * k * 1.02, DECK - high * 0.36], [sx + wide * k * 0.98, DECK - high * 0.66]], { fine: 5 }), () => 1.1)
  for (let i = 0; i < 9; i++) { const k = i / 8; const [x, y] = [mix(sx - wide * 0.9, sx + wide * 1.02, k), DECK - high * (0.52 + 0.3 * Math.sin(Math.PI * k))]; limb(c, [[x, y - 1], [x + 0.5 * Math.sin(t * 2 + i), y + 4.4]], (u) => 0.8 * (1 - u)) }
  // Cushions to lie back on
  for (const [x, y, w, h] of [[-5, 4.4, 15, 5], [4, 4, 13, 4.6], [-1, 11.4, 13, 4.4], [-14, 13, 7, 9]]) shape(c, spline([[sx + x - w, DECK - y + h * 0.4], [sx + x - w * 0.9, DECK - y - h * 0.8], [sx + x, DECK - y - h], [sx + x + w * 0.92, DECK - y - h * 0.7], [sx + x + w, DECK - y + h * 0.5], [sx + x, DECK - y + h]], { closed: true, fine: 6 }))
  // Masts, stays and sails
  for (const [x, h, n] of [[-half * 0.24, 128, 0], [half * 0.44, 108, 1]]) {
    limb(c, spline([[x, DECK + 2], [x + 1.4, DECK - h * 0.45], [x + 4, DECK - h * 0.84]], { fine: 8 }), (k) => 2.5 - 1.2 * k)
    c.lineWidth = 0.5
    line(c, [[x + 4, DECK - h * 0.82], [x - half * 0.42, DECK]]); line(c, [[x + 4, DECK - h * 0.82], [x + half * 0.4, DECK]])
    claw(c, t, x + 5, DECK - 13, h, sail, n + seed)
  }
  // To the harnesses
  for (const [x, y] of reins) {
    c.lineWidth = 0.9
    const from = [half + 12, DECK + 5]
    line(c, spline([from, [mix(from[0], x, 0.4), mix(from[1], y, 0.4) + 5 + Math.sin(t * 5 + x)], [mix(from[0], x, 0.75), mix(from[1], y, 0.75) + 3], [x, y]], { fine: 9 }))
  }
}

// How wide it is from the tip of the tail to the neck
const GIRTH = [0.5, 1.7, 3.2, 5, 7.6, 11, 13.2, 13.6, 12.6, 10.4, 8, 6.8]
// A sand lizard, low and long, with a frill of thorns. gait: where it is in its stride, or
// null for one at rest. Its harness is tied at HARNESS
export const HARNESS = [16, -40]
export function sandLizard(c, t, { gait = null, seed = 0 } = {}) {
  c.save()
  c.fillStyle = c.strokeStyle = INK
  const walks = gait !== null
  const g = gait ?? 0
  const sway = (k) => (walks ? Math.sin(g - k * 4) * 3.4 : Math.sin(t * 0.8 - k * 3 + seed) * 1.6) * (1 - k) ** 1.4
  const bob = walks ? Math.sin(g * 2) * 1.1 : 0.5 * Math.sin(t * 1.3 + seed)
  const low = walks ? 0 : 5
  // Legs that stand out to the sides, with long toes
  const leg = (hx, hy, phase, fore) => {
    const swing = walks ? Math.sin(g + phase) * 12 : fore ? 3 : -2
    const lift = walks ? Math.max(0, Math.cos(g + phase)) * 7 : 0
    const foot = [hx + (fore ? 9 : 4) + swing, -1.6 - lift]
    const knee = fore ? [hx - 7 + swing * 0.45, hy + 13 - lift * 0.3] : [hx + 13 + swing * 0.3, hy + 9 - lift * 0.4]
    const heel = [foot[0] - 5, foot[1] - 5]
    limb(c, spline([[hx, hy], knee, heel, foot], { fine: 8 }), (k) => mix(fore ? 6.2 : 7.8, 2.1, k ** 0.7))
    for (let i = 0; i < 4; i++) limb(c, spline([[foot[0] - 2, foot[1] - 0.6], [foot[0] + 3 + i * 1.5, foot[1] - 2.4 + i * 0.8 + lift * 0.1], [foot[0] + 7 + i * 1.7, foot[1] + 0.2 + i * 0.5 + lift * 0.35]], { fine: 5 }), (k) => 1.25 * (1 - k) + 0.12)
  }
  const [hip, front] = [[-34, -24 + bob + low], [21, -27 - bob + low]]
  leg(hip[0] + 4, hip[1], Math.PI, false); leg(front[0] + 5, front[1], 0, true)
  const nod = (walks ? Math.sin(g * 2 + 0.7) * 1.4 : Math.sin(t * 0.7 + seed) * 1.1) + low * 0.6
  const back = spline([[-128, -7 + sway(0)], [-108, -8 + sway(0.12)], [-88, -11 + sway(0.25)], [-68, -16 + sway(0.4)], [-50, -21 + bob + low], [-34, -26 + bob + low], [-14, -29 + bob * 0.4 + low], [8, -30 - bob * 0.6 + low], [24, -32 - bob + low], [38, -37 - bob + low], [50, -43 + nod], [58, -46 + nod]], { fine: 8 })
  const girth = (k) => { const at = k * (GIRTH.length - 1); const i = Math.min(GIRTH.length - 2, Math.floor(at)); return mix(GIRTH[i], GIRTH[i + 1], at - i) }
  limb(c, back, girth)
  // Thorns all along it, largest over the shoulders
  for (let i = 4; i < back.length - 3; i += 2) {
    const k = i / (back.length - 1)
    const [[x, y], [px, py]] = [back[i], back[i + 1]]
    const d = Math.hypot(px - x, py - y) || 1
    const [ax, ay] = [(px - x) / d, (py - y) / d]
    const w = girth(k) * 0.92
    const size = (1.6 + 7.4 * Math.sin(Math.PI * k ** 1.7) ** 1.5) * (0.75 + 0.5 * hash(i + seed))
    const [bx, by] = [x + ay * w, y - ax * w]
    shape(c, spline([[bx - ax * 2.2, by - ay * 2.2], [bx + ay * size * 0.6 - ax * 0.8, by - ax * size * 0.6 - ay * 0.8], [bx + ay * size - ax * size * 0.55, by - ax * size - ay * size * 0.55], [bx + ay * size * 0.4 + ax * 1.2, by - ax * size * 0.4 + ay * 1.2], [bx + ax * 2.4, by + ay * 2.4]], { closed: true, fine: 4 }))
  }
  // The head, with a frill behind it
  c.save()
  c.translate(56, -46 + nod)
  c.rotate(0.06 + 0.02 * Math.sin(t * 1.1 + seed) + low * 0.012)
  for (let i = 0; i < 6; i++) { const a = -2.5 + i * 0.36; const l = 15 - Math.abs(i - 1.6) * 2.2; limb(c, spline([[2, 0], [2 + Math.cos(a) * l * 0.6, Math.sin(a) * l * 0.62], [2 + Math.cos(a - 0.25) * l * 1.15, Math.sin(a - 0.25) * l * 1.15]], { fine: 5 }), (k) => 2.8 * (1 - k)) }
  shape(c, spline([[-8, -5], [-1, -8.4], [7, -9.6], [13, -8.8], [19, -6], [28, -3.6], [36, -2.4], [39.6, 0], [38, 2.2], [29, 3], [22, 3.6], [30, 4.6], [35, 4.8], [33, 6.6], [22, 8], [10, 8.4], [2, 9.4], [-6, 7]], { closed: true, fine: 6 }))
  // Skin that hangs under the throat
  shape(c, spline([[-4, 6], [9, 7.6], [6, 13 + 0.8 * Math.sin(t * 2)], [-2, 14], [-8, 9]], { closed: true, fine: 5 }))
  cut(c, () => {
    c.beginPath(); c.ellipse(12.6, -4.6, 1.9, 1.25, 0.25, 0, 7); c.fill()
    c.lineWidth = 0.6; c.lineCap = 'round'
    line(c, spline([[37.6, 2.4], [28, 3.2], [19, 3], [10, 1.4]], { fine: 6 }))
    c.beginPath(); c.arc(35, -0.6, 0.6, 0, 7); c.fill()
  }, 0.9)
  c.fillStyle = INK; c.beginPath(); c.ellipse(12.8, -4.6, 0.45, 1.1, 0.1, 0, 7); c.fill()
  c.restore()
  // Folds in its hide, and the straps of the harness
  cut(c, () => {
    c.lineCap = 'round'; c.lineWidth = 0.55
    for (let i = 0; i < 9; i++) { const x = -44 + i * 7.4 + hash(i + seed) * 3; const y = -22 - 5 * hash(i * 5) + low; line(c, spline([[x, y - 5], [x + 2.2, y], [x + 0.6, y + 5]], { fine: 5 })) }
  }, 0.36)
  cut(c, () => {
    c.lineWidth = 1.1
    for (const x of [9, 13]) line(c, spline([[x, -43.4 - bob * 0.6 + low], [x + 3.4, -31 + low], [x + 1, -18 + low]], { fine: 8 }))
    line(c, spline([[14, -30 + low], [26, -27 + low], [38, -27 + low]], { fine: 8 }))
  }, 0.66)
  leg(hip[0], hip[1] + 1, 0, false); leg(front[0], front[1] + 1, Math.PI, true)
  c.restore()
}
