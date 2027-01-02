import { paste } from './cutout'
import { INK } from '../scenes/figures'
import { fur, limb, shape, spline } from './art'
import { hash } from './hash'
import { pinned, rippling, spear, steel } from './things'

// Animals and things, drawn for a whole screen. In the units of the flat scenes, with the
// ground at 0,0 and facing right.

const lerp = (a, b, k) => a + (b - a) * k
const cut = (c, make, alpha = 1) => { const before = c.globalAlpha; c.globalCompositeOperation = 'destination-out'; c.globalAlpha = alpha; make(); c.globalAlpha = before; c.globalCompositeOperation = 'source-over' }
const line = (c, points) => { c.beginPath(); points.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke() }
const coat = (c, points, how) => { const o = spline(points, { closed: true }); shape(c, o); fur(c, o, how) }
const eye = (c, x, y, r) => cut(c, () => { c.beginPath(); c.ellipse(x, y, r, r * 0.62, 0.3, 0, 7); c.fill() }, 0.95)

// A raven on the wing, looking right, around its own body. Five drawings, one after the other: with its
// wings up, on their way down and below it, and with its claws out to land. lands: 0 to 1
const BEATS = [[0, [399, 256]], [1, [1208, 230]], [4, [1188, 799], true], [1, [1208, 230]]]
// Far slower than a real one: each drawing is there for a while, and then flows into the next
export const BEAT = 1.5 // drawings a second
export function raven(c, t, { lands = 0 } = {}) {
  const smooth = (k) => { const u = Math.min(1, Math.max(0, k)); return u * u * (3 - 2 * u) }
  const show = ([kind, body, flip], k) => {
    if (k <= 0) return
    c.save(); c.globalAlpha *= k
    pinned(c, `raven.${kind}`, 0.082, body, { flip, tone: INK })
    c.restore()
  }
  const at = t * BEAT
  const n = Math.floor(at)
  const next = smooth((at - n - 0.45) / 0.55)
  const down = smooth((lands - 0.8) / 0.15)
  show(BEATS[n % BEATS.length], Math.min(1, 2 - 2 * next) * Math.min(1, 2 - 2 * down))
  show(BEATS[(n + 1) % BEATS.length], Math.min(1, 2 * next) * Math.min(1, 2 - 2 * down))
  show([3, [338, 850]], Math.min(1, 2 * down))
}

// ── Things ───────────────────────────────────────────────────────────────────

// A bridge, and everything that it is made of: what the dead carried. w: from end to end
export function swordBridge(c, w) {
  const arch = (k) => [-w / 2 + w * k, -112 * k * (1 - k)]
  const slope = (k) => Math.atan2(-112 * (1 - 2 * k), w)
  const put = (k, off, turn, draw) => { const [x, y] = arch(k); c.save(); c.translate(x, y + off); c.rotate(slope(k) + turn); draw(); c.restore() }
  const ALONG = Math.PI / 2 // they are held with the point up
  // The deck: blades across blades, hilts out to either side
  const n = 66
  for (let i = 0; i < n; i++) {
    const k = i / (n - 1)
    const long = 30 + 16 * hash(i)
    put(k, 1 + 6 * hash(i * 3), (i % 2 ? ALONG : -ALONG) + (hash(i * 7) - 0.5) * 0.3, () => { c.translate(0, long * 0.4); i % 11 === 5 ? (c.translate(0, -long * 0.4), spear(c, i % 8, long + 24)) : steel(c, (i * 5 + 2) % 8, long) })
  }
  // Below, points hang down like icicles
  for (let i = 0; i < 30; i++) { const k = (i + 0.5) / 30; put(k, 4, Math.PI - slope(k) + (hash(i * 5) - 0.5) * 0.7, () => steel(c, (i * 3 + 1) % 8, 12 + 20 * hash(i * 9) * (0.4 + Math.sin(k * Math.PI)))) }
  // Railings of swords, planted upright, with spears across them
  for (let i = 0; i <= 24; i++) { const k = i / 24; const long = 23 + 4 * hash(i); put(k, 4 - long, Math.PI - slope(k) + (hash(i * 11) - 0.5) * 0.2, () => steel(c, [0, 2, 7, 4, 5, 0, 3][i % 7], long)) }
  for (let i = 0; i < 8; i++) put((i + 0.5) / 8, -17 + 2 * hash(i), (i % 2 ? ALONG : -ALONG) + 0.03 * (hash(i * 3) - 0.5), () => spear(c, [0, 2, 5, 1, 6, 4, 7, 2][i], w / 7.4))
}

// A compass with somebody's finger for a needle. turn: which way it points
export function compass(c, turn) {
  c.fillStyle = c.strokeStyle = INK
  c.lineCap = 'round'
  // Lid and hinge
  c.lineWidth = 1.5; c.beginPath(); c.arc(0, -30.4, 3, 0, 7); c.stroke()
  shape(c, [[-3.4, -25.4], [-2.6, -29], [2.6, -29], [3.4, -25.4]])
  c.lineWidth = 2.3; c.beginPath(); c.arc(0, 0, 25, 0, 7); c.stroke()
  c.lineWidth = 0.5; c.beginPath(); c.arc(0, 0, 21.8, 0, 7); c.stroke(); c.beginPath(); c.arc(0, 0, 17.4, 0, 7); c.stroke()
  for (let i = 0; i < 60; i++) { const a = (i / 60) * Math.PI * 2; c.lineWidth = i % 5 ? 0.24 : 0.7; line(c, [[Math.cos(a) * 21.8, Math.sin(a) * 21.8], [Math.cos(a) * (i % 5 ? 20.4 : 19), Math.sin(a) * (i % 5 ? 20.4 : 19)]]) }
  c.globalAlpha = 0.34
  for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; const l = i % 2 ? 9.6 : 16.6; const w = i % 2 ? 1.6 : 2.6; shape(c, [[Math.cos(a) * l, Math.sin(a) * l], [Math.cos(a + 0.4) * w, Math.sin(a + 0.4) * w], [0, 0]]); c.lineWidth = 0.3; line(c, [[Math.cos(a) * l, Math.sin(a) * l], [Math.cos(a - 0.4) * w, Math.sin(a - 0.4) * w]]) }
  c.globalAlpha = 1
  c.save()
  c.rotate(turn)
  // Cut where it once joined a hand, two joints, and a nail that kept growing
  shape(c, spline([[-14.6, -2.4], [-13.2, -3.5], [-9.4, -3], [-5.6, -3.4], [-2.6, -3.9], [0.4, -3.4], [4, -2.7], [6.6, -3], [9.4, -2.8], [12.4, -2.3], [14.6, -1.5], [15.9, -0.3], [15.4, 1], [13.4, 1.9], [10.4, 2.5], [7, 2.3], [4.2, 2.1], [1.4, 2.8], [-1.8, 3.1], [-5, 2.7], [-9, 3], [-13, 3.5], [-15, 2.6]], { closed: true }))
  shape(c, [[-13.6, -3.2], [-15.9, -2.3], [-14.8, -1.5], [-17, -0.6], [-15.2, 0.3], [-16.6, 1.5], [-14.4, 1.7], [-13.4, 3.2]])
  shape(c, spline([[9.6, -2.9], [13, -2.9], [16.6, -1.9], [20.6, 0.5], [16.4, 0.1], [13.4, -0.7], [10.2, -1.1]], { closed: true, fine: 5 }))
  cut(c, () => { c.lineWidth = 0.34; line(c, spline([[9.4, -2.2], [9.9, -1], [13.4, -0.4], [16.2, 0.3]])); c.lineWidth = 0.26; for (const [x, h] of [[-3.4, 2.6], [-2.4, 3], [-1.4, 2.6], [6, 1.8], [7, 2]]) line(c, spline([[x, -h + 0.2], [x + 0.5, -h * 0.4], [x + 0.1, 0]])) }, 0.75)
  c.restore()
  c.beginPath(); c.arc(0, 0, 1.3, 0, 7); c.fill()
}

// Which parts of their drawing, what is in the middle and at the top, and how large
const SEEN = [
  [['o.arm', 'o.other', 'o.torso', 'o.head'], 240, 26, 0.112],
  [['s.pocket', 's.torso', 's.head'], 893, 6, 0.113],
  [['m.torso', 'm.arm', 'm.potion', 'm.head'], 180, 14, 0.165],
  [['c.scroll', 'c.pocket', 'c.torso', 'c.head'], 392, 8, 0.118],
]
export function poster(c, who) {
  c.fillStyle = '#d8c08e'
  shape(c, spline([[-16, 0.6], [-16.6, -14], [-15.8, -28], [-16.6, -41], [-6, -42], [4, -41], [16, -42.4], [16.8, -30], [16, -18], [16.6, -3], [12, -1.4], [8.4, 1.4], [2, -0.4], [-6, 1.2]], { closed: true, fine: 5 }))
  c.strokeStyle = INK; c.lineWidth = 0.5
  c.stroke()
  c.fillStyle = INK
  for (const x of [-14, 13.6]) { c.beginPath(); c.arc(x, -39.4, 0.7, 0, 7); c.fill() }
  // As they are everywhere else, from the chest up
  const [names, x, y, size] = SEEN[who]
  c.save()
  c.beginPath(); c.rect(-15.2, -41.2, 30.6, 33.4); c.clip()
  c.translate(0, -40.6); c.scale(size, size); c.translate(-x, -y)
  paste(c, names, INK)
  c.restore()
  // What it says, and what they are worth
  c.fillStyle = '#d8c08e'; c.fillRect(-15, -8.2, 30, 8)
  c.fillStyle = INK
  for (let i = 0; i < 9; i++) c.fillRect(-9.6 + i * 2.2, -7.4, 1.3 + 0.4 * hash(i + who), 2.4)
  for (let i = 0; i < 7; i++) c.fillRect(-10 + i * 3, -3.4, 2 + 0.6 * hash(i * 3 + who), 0.7)
  c.beginPath(); c.arc(12, -3.2, 1.7, 0, 7); c.fill()
}

// Four legs for something that hunts. y: its belly. gait: where it is in its stride
function hunting(c, y, gait, { front, back, thick = 1, long = 1 }) {
  const run = gait ? 1 : 0
  return (x, phase, hind) => {
    // Standing still, no two legs stand in the same place
    const a = run ? Math.sin(gait + phase) * 13 * long : (hind ? -1 : 1) * (phase ? 5 : -3)
    const lift = Math.max(0, Math.cos(gait + phase)) * 7 * run
    const foot = [x + a + (hind ? -2 : 1), -1.6 - lift]
    const way = hind
      ? [[x + 2, y - 8], [x + 5 + a * 0.3, y + 4], [x + 6 + a * 0.5, y * 0.62 - lift * 0.4], [x - 5 + a * 0.8, y * 0.34 - lift], [foot[0] - 2, -5 - lift], foot]
      : [[x, y - 8], [x - 1 + a * 0.2, y + 3], [x - 3 + a * 0.5, y * 0.56 - lift * 0.5], [x + a * 0.8, y * 0.26 - lift], foot]
    limb(c, spline(way, { fine: 6 }), (k) => thick * (k < 0.4 ? lerp(hind ? back : front, 3, k / 0.4) : lerp(3, 1.5, (k - 0.4) / 0.6)))
    shape(c, spline([[foot[0] - 2.2 * thick, foot[1] + 1.6], [foot[0] - 1.6 * thick, foot[1] - 1.6], [foot[0] + 2.4 * thick, foot[1] - 1.4], [foot[0] + 5.4 * thick, foot[1] + 0.4], [foot[0] + 5 * thick, foot[1] + 1.7]], { closed: true, fine: 4 }))
    for (const d of [2.6, 4, 5.2]) shape(c, [[foot[0] + d * thick, foot[1]], [foot[0] + (d + 1.8) * thick, foot[1] + 1.9], [foot[0] + (d - 0.6) * thick, foot[1] + 1.6]])
  }
}

// Tattoos that leave the skin they are on, and coil through the air to somebody else: magic,
// and nothing alive. from, to: [x, y]. u: how far they have come, 0 on the one, 1 on the other
// jackal: which of the designs runs ahead of them, and large: how high it is
export function tattoos(c, t, { from, to, u, high = 14, count = 6, long = 0.34, seed = 0, jackal, large = 34 }) {
  if (u <= 0 || u >= 1) return
  if (jackal !== undefined) {
    // Out of the skin and into it again, with its body behind it
    const whole = Math.min(1, u / 0.22, (1 - u) / 0.16)
    const v = Math.min(1, u * 1.08)
    const way = Math.sign(to[0] - from[0])
    c.save()
    c.translate(from[0] + (to[0] - from[0]) * v, from[1] + (to[1] - from[1]) * v - high * Math.sin(Math.PI * v))
    c.rotate(way * (0.75 - 0.35 * v + 0.06 * Math.sin(t * 6)))
    c.scale(0.25 + 0.75 * whole, 0.25 + 0.75 * whole)
    c.translate(0, large * 0.35)
    rippling(c, `jackal.${jackal}`, large, t * 5, { much: 2.2, firm: 0.35, flip: way < 0 })
    c.restore()
  }
  c.fillStyle = INK
  const N = 44
  for (let i = 0; i < count; i++) {
    const [wild, wide] = [hash(seed + i * 3.1), hash(seed + i * 7.7) - 0.5]
    // One after the other, and the last one has arrived when u is 1
    const head = u * (1.4 + long) - (0.4 * i) / Math.max(1, count - 1)
    const at = (v) => {
      const free = Math.sin(Math.PI * v)
      const round = v * (24 + 9 * wild) - t * 2.4 + i * 2.1
      const coil = (4.4 + 3 * wild) * free
      return [from[0] + (to[0] - from[0]) * v + Math.cos(round) * coil * 1.25, from[1] + (to[1] - from[1]) * v - high * (0.55 + 0.75 * wild) * free + wide * 30 * free + Math.sin(round) * coil]
    }
    // Only what is on its way, so that both ends are drawn out to a point
    const [lead, tail] = [Math.min(1, head), Math.max(0, head - long)]
    if (lead - tail < 0.03) continue
    const line = Array.from({ length: N }, (_, k) => at(lead + (tail - lead) * (k / (N - 1))))
    const thick = (k) => (1 + 0.5 * wild) * Math.sin(Math.PI * k ** 0.72) ** 0.8 * (0.8 + 0.35 * Math.sin(k * 19 + i))
    limb(c, line, thick)
    // Thorns that curl off it, like the marks on his shoulders
    for (let k = 7; k < N - 8; k += 7) {
      const [[x, y], [px, py]] = [line[k], line[k + 1]]
      const d = Math.hypot(px - x, py - y)
      if (d < 0.2) continue
      const [ax, ay] = [(px - x) / d, (py - y) / d]
      const side = (k / 7) % 2 ? 1 : -1
      const size = 4.2 * thick(k / (N - 1))
      limb(c, spline([[x, y], [x + ax * size * 0.5 - ay * side * size * 0.7, y + ay * size * 0.5 + ax * side * size * 0.7], [x + ax * size * 1.5 - ay * side * size * 0.75, y + ay * size * 1.5 + ax * side * size * 0.75]], { fine: 5 }), (v) => 0.8 * thick(k / (N - 1)) * (1 - v))
    }
  }
}

