import { INK, LIGHT, figure, ink } from './figures'
import { STAND, breathe, clamp, hash, lerp } from './motion'
import { tree } from './places'
import { NIGHTMARE } from './traced'
import { DARK, GOLD, flames, glow } from './props'

// Creatures, in map units with the ground at 0,0 and facing right

const RED = '#c22417'
const eye = (ctx, x, y, r = 1.6, color = RED) => {
  if (color === RED) glow(ctx, x, y, r * 3.4, '194, 36, 23', 0.8)
  const before = ctx.fillStyle
  ctx.fillStyle = color
  ctx.beginPath()
  ctx.ellipse(x, y, r, r * 0.6, 0.3, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = before
}

// A thick line through points, from one width to another
function body(p, points, widths) {
  const left = []
  const right = []
  points.forEach(([x, y], i) => {
    const [ax, ay] = points[Math.max(0, i - 1)]
    const [bx, by] = points[Math.min(points.length - 1, i + 1)]
    const length = Math.hypot(bx - ax, by - ay) || 1
    const w = widths(i / (points.length - 1))
    left.push([x - ((by - ay) / length) * w, y + ((bx - ax) / length) * w])
    right.push([x + ((by - ay) / length) * w, y - ((bx - ax) / length) * w])
  })
  p.poly([...left, ...right.reverse()])
}

// A serpent that rises from its own coils. rise: 0 lying to 1 reared up. down: dying.
export function serpent(ctx, t, { size = 1, hood = false, rise = 1, strike = 0, tone = INK, eyes = RED } = {}) {
  ctx.save()
  ctx.scale(size, size)
  const high = 118 * rise + 12
  const neck = Array.from({ length: 16 }, (_, i) => {
    const k = i / 15
    const wave = Math.sin(t * 1.4 - k * 3) * 6 * (1 - Math.abs(k - 0.5))
    return [Math.sin(k * 3.1) * -26 * (0.4 + rise * 0.6) + wave + k * k * 34 + strike * k * k * 62, -14 - high * k + strike * k * k * 44]
  })
  const [hx, hy] = neck[15]
  ink(ctx, (p) => {
    // Coils on the ground
    for (let i = 0; i < 3; i++) {
      p.dot([(i - 1) * 9, -9 - i * 7], 47 - i * 11, 9.5 - i)
      p.cut(Array.from({ length: 9 }, (_, k) => [(i - 1) * 9 + Math.cos(Math.PI * k / 8) * (45 - i * 11), -8 - i * 7 + Math.sin(Math.PI * k / 8) * 7]), 0.7, LIGHT, 0.35)
    }
    body(p, [[20, -6], [48, -5], [66, -4], [80, -8 + Math.sin(t * 2) * 2], [92, -3]], (k) => 6 * (1 - k) + 0.6)
    body(p, neck, (k) => 12 - k * 5)
    if (hood) body(p, neck.slice(9), (k) => 7 + Math.sin(k * Math.PI) * 24)
    p.poly([[hx - 9, hy + 5], [hx - 8, hy - 7], [hx + 4, hy - 11], [hx + 19, hy - 6], [hx + 29, hy], [hx + 22, hy + 2], [hx + 11, hy + 3], [hx + 21, hy + 8 + strike * 5], [hx + 7, hy + 9]])
    for (let i = 2; i < 14; i++) p.cut([[neck[i][0] + 5, neck[i][1] + 1], [neck[i][0] + 9 - i * 0.3, neck[i][1] - 1]], 0.7, LIGHT, 0.4)
  }, { tone })
  ctx.strokeStyle = INK
  ctx.lineWidth = 0.9
  ctx.beginPath()
  const flick = Math.sin(t * 7) > 0.2 ? 13 : 4
  ctx.moveTo(hx + 22, hy + 3)
  ctx.lineTo(hx + 25 + flick, hy + 5)
  ctx.lineTo(hx + 29 + flick, hy + 2)
  ctx.moveTo(hx + 25 + flick, hy + 5)
  ctx.lineTo(hx + 29 + flick, hy + 8)
  ctx.stroke()
  if (eyes) eye(ctx, hx + 7, hy - 4, 2, eyes)
  ctx.restore()
}

// Anything on four legs. Everything in units of a wolf, 60 long.
//   kind    'jackal', 'cat' (with a mane of blades), 'glaive' (spined, with scythes)
//   gait    phase of the walk, or 0 when standing
export function quadruped(ctx, t, { kind = 'jackal', gait = 0, size = 1, lying = 0, leap = 0, tone = INK, eyes = RED, ghost = false } = {}) {
  ctx.save()
  ctx.scale(size, size)
  ctx.rotate(-leap * 0.35)
  const s = gait ? 1 : 0
  const bob = Math.sin(gait * 2) * 1.6 * s
  const belly = lerp(-27, -9, lying)
  const heavy = kind === 'glaive' ? 1.45 : kind === 'cat' ? 1.12 : 0.9
  const leg = (p, x, phase, back) => {
    const a = Math.sin(gait + phase) * 13 * s
    const lift = Math.max(0, Math.cos(gait + phase)) * 7 * s
    if (lying) {
      p.limb([x, belly], [x + (back ? 8 : 15), -3], 5 * heavy, 2.6 * heavy)
      p.limb([x + (back ? 8 : 15), -3], [x + (back ? 19 : 29), -1.6], 2.4 * heavy, 1.8)
      return
    }
    const knee = [x + a * 0.5 + (back ? -5 : 3), belly * 0.52 - lift * 0.4]
    p.limb([x, belly - 3], knee, 5.6 * heavy, 2.7 * heavy, 5 * heavy)
    p.limb(knee, [x + a + (back ? 1 : 0), -1.6 - lift], 2.5 * heavy, 1.6 * heavy)
    p.limb([x + a + (back ? 1 : 0), -1.6 - lift], [x + a + 6, -1.2 - lift], 1.7 * heavy, 1)
  }
  const y = belly - 7 + bob
  const head = [37 + (kind === 'glaive' ? 9 : 0), y - (lying ? 5 : 15) + Math.sin(t * 1.6) * 1.4]
  ink(ctx, (p) => {
    leg(p, -21, Math.PI, true)
    leg(p, 20, 0, false)
    if (kind === 'cat') {
      // A tail that ends in a tuft of blades
      const tip = [-58, y - 14 + Math.sin(t * 1.9) * 8]
      body(p, [[-24, y - 2], [-40, y + 3], [-52, y - 3], tip], (k) => 3 - k * 1.6)
      for (const a of [-0.7, 0, 0.7]) p.poly([[tip[0] + 2, tip[1] - 1.6], [tip[0] - Math.cos(a) * 14, tip[1] - Math.sin(a) * 13 - 4], [tip[0] + 2, tip[1] + 1.6]])
    } else body(p, [[-24, y - 3], [-36, y + 2], [-47, y + 7 + Math.sin(t * 3) * 3]], (k) => (kind === 'glaive' ? 7 : 3.6) * (1 - k * 0.8))
    p.soft([[-34, y - 6], [-26, y - 13 * heavy], [-4, y - 10 * heavy], [16, y - 14 * heavy], [31, y - 9], [31, y + 6], [18, y + 11 * heavy], [-4, y + 6 * heavy], [-24, y + 9 * heavy]])
    body(p, [[20, y - 4], [29, y - 9], head], (k) => (10 - k * 4) * heavy)
    const [hx, hy] = head
    if (kind === 'jackal') p.poly([[hx - 7, hy + 5], [hx - 7, hy - 5], [hx - 6, hy - 18], [hx - 1, hy - 7], [hx + 3, hy - 17], [hx + 5, hy - 5], [hx + 19, hy + 1], [hx + 19, hy + 4], [hx + 8, hy + 5], [hx + 14, hy + 8], [hx + 2, hy + 8]])
    else if (kind === 'cat') {
      for (let i = 0; i < 9; i++) {
        const a = 1.2 + i * 0.46
        p.poly([[hx + Math.cos(a - 0.18) * 6, hy + Math.sin(a - 0.18) * 6], [hx + Math.cos(a) * (19 + 5 * (i % 2)), hy + Math.sin(a) * (19 + 5 * (i % 2))], [hx + Math.cos(a + 0.18) * 6, hy + Math.sin(a + 0.18) * 6]])
      }
      p.poly([[hx - 8, hy + 6], [hx - 6, hy - 8], [hx + 4, hy - 8], [hx + 11, hy - 1], [hx + 12, hy + 3], [hx + 6, hy + 4], [hx + 9, hy + 8], [hx, hy + 9]])
      // Something like a sun between its horns
      p.curve((path) => {
        path.moveTo(hx - 3, hy - 7)
        path.quadraticCurveTo(hx - 15, hy - 20, hx - 5, hy - 32)
        path.quadraticCurveTo(hx - 9, hy - 19, hx, hy - 8)
      })
      p.curve((path) => {
        path.moveTo(hx + 1, hy - 8)
        path.quadraticCurveTo(hx + 15, hy - 18, hx + 8, hy - 31)
        path.quadraticCurveTo(hx + 9, hy - 18, hx - 1, hy - 7)
      })
    } else {
      p.poly([[hx - 13, hy + 9], [hx - 10, hy - 9], [hx + 4, hy - 10], [hx + 25, hy - 1], [hx + 27, hy + 3], [hx + 10, hy + 3], [hx + 23, hy + 11], [hx + 8, hy + 13]])
      for (let i = 0; i < 11; i++) {
        const x = -30 + i * 6.4
        p.poly([[x - 3, y - 10], [x - 10, y - 25 - 9 * hash(i)], [x + 4, y - 11]])
      }
      // The glaives on its forelegs
      for (const [x, a] of [[24, 0], [31, 0.4]]) p.curve((path) => {
        path.moveTo(x, y - 2)
        path.quadraticCurveTo(x + 21, y - 29 - a * 20, x + 41, y - 1 + Math.sin(t * 3 + a) * 5)
        path.quadraticCurveTo(x + 21, y - 15 - a * 12, x + 4, y + 5)
      })
    }
    leg(p, -15, 0, true)
    leg(p, 25, Math.PI, false)
    p.cut([[-20, y + 1], [-3, y - 1], [15, y + 1]], 0.7, LIGHT, 0.25)
  }, { tone, gap: ghost ? 0 : 1.6 })
  if (eyes) eye(ctx, head[0] + 2, head[1] - 1, 1.6, eyes)
  if (kind === 'cat') glow(ctx, head[0] + 1, head[1] - 21, 13, GOLD, 0.6)
  ctx.restore()
}

const nightmareBody = new Path2D(NIGHTMARE)
const STARING = [[-40.5, -61.6, 3.4], [-10, -89.1, 3.8], [11.6, -55.4, 3], [42.7, -105.3, 2.8], [-7.3, -77.5, 2.4], [-18.9, -66.2, 2]]

// What came out of a dream. dead: 0 to 1, on its back with its limbs in the air.
export function nightmare(ctx, t, { size = 1, dead = 0 } = {}) {
  ctx.save()
  ctx.scale(size, size)
  if (dead) {
    ctx.translate(-6, -84 * 0.62)
    ctx.scale(1, 0.72)
    ctx.rotate(Math.PI * 0.94)
    ctx.translate(0, 60)
  } else {
    const heave = Math.sin(t * 1.3)
    ctx.rotate(heave * 0.018)
    ctx.scale(1 + heave * 0.012, 1 + Math.sin(t * 1.3 + 1) * 0.025)
  }
  ctx.globalCompositeOperation = 'destination-out'
  ctx.lineWidth = 2.4
  ctx.stroke(nightmareBody)
  ctx.globalCompositeOperation = 'source-over'
  ctx.fillStyle = '#1c1210'
  ctx.fill(nightmareBody, 'evenodd')
  if (!dead) {
    // Feelers around the mouth and along the belly
    ctx.strokeStyle = '#1c1210'
    ctx.lineCap = 'round'
    for (const [x, y, a, l, n] of [[-34, -91, -2, 15, 0], [-28, -96, -1.7, 17, 1], [-22, -99, -1.4, 16, 2], [-16, -101, -1.1, 13, 3], [-22, -52, 2.2, 18, 4], [-8, -46, 1.7, 20, 5], [6, -70, 0.1, 15, 6], [26, -62, -0.5, 17, 7]]) {
      ctx.lineWidth = 1.8
      ctx.beginPath()
      ctx.moveTo(x, y)
      const sway = Math.sin(t * 1.8 + n * 1.3) * 0.5
      ctx.quadraticCurveTo(x + Math.cos(a) * l * 0.6, y + Math.sin(a) * l * 0.6, x + Math.cos(a + sway) * l, y + Math.sin(a + sway) * l)
      ctx.stroke()
    }
  }
  STARING.forEach(([x, y, r], i) => {
    const open = dead ? (i % 3 ? 0 : 0.3) : clamp(Math.sin(t * 0.8 + i * 2.2) * 5 + 4)
    if (!open) return
    ctx.fillStyle = '#efe0b8'
    ctx.beginPath()
    ctx.ellipse(x, y, r, r * 0.86 * open, 0, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = INK
    ctx.beginPath()
    ctx.arc(x + Math.sin(t * 0.7 + i) * r * 0.3, y, r * 0.4 * open, 0, Math.PI * 2)
    ctx.fill()
  })
  ctx.restore()
}

// Corruption creeping over the ground
export function rot(ctx, t, reach) {
  if (reach <= 0) return
  ctx.strokeStyle = INK
  ctx.lineCap = 'round'
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2 + hash(i) * 0.3
    const l = reach * (0.55 + 0.6 * hash(i + 5))
    ctx.lineWidth = 2.6
    ctx.beginPath()
    ctx.moveTo(Math.cos(a) * 20, Math.sin(a) * 7)
    for (let k = 1; k <= 5; k++) {
      const b = a + (hash(i * 7 + k) - 0.5) * 0.7
      ctx.lineTo(Math.cos(b) * (20 + (l * k) / 5), Math.sin(b) * (7 + (l * 0.4 * k) / 5))
      ctx.lineWidth *= 0.8
    }
    ctx.stroke()
    glow(ctx, Math.cos(a) * l, Math.sin(a) * l * 0.4, 13, DARK, 0.4, 0.5)
  }
}

export function treant(ctx, t, { down = 0 } = {}) {
  ctx.save()
  ctx.rotate(down * -1.35)
  const sway = Math.sin(t * 0.9) * 0.04
  ink(ctx, (p) => {
    p.poly([[-24, 3], [-13, -22], [-14, -72], [-22, -92], [16, -96], [13, -70], [12, -24], [25, 3], [9, -3], [2, 4], [-7, -3]])
    const bough = (x, y, a, l, w, depth) => {
      const ex = x + Math.sin(a) * l
      const ey = y - Math.cos(a) * l
      p.limb([x, y], [ex, ey], w, w * 0.55)
      if (!depth) return
      for (const turn of [-0.55, 0.1, 0.65]) bough(ex, ey, a + turn + sway * 4, l * 0.62, w * 0.55, depth - 1)
    }
    bough(-12, -88, -0.7, 26, 5, 2)
    bough(4, -92, 0.12, 28, 6, 2)
    bough(12, -80, 0.95, 25, 5, 2)
    // Arms
    p.limb([-12, -66], [-36, -46 + Math.sin(t) * 3], 5.5, 3.4)
    p.limb([-36, -46 + Math.sin(t) * 3], [-31, -22], 3.4, 2)
    p.limb([11, -64], [37, -54 + Math.sin(t + 1) * 4], 5.5, 3.4)
    p.limb([37, -54 + Math.sin(t + 1) * 4], [54, -66], 3.4, 1.6)
    p.cut([[-6, -76], [-3, -75]], 2.6, LIGHT, 0.8)
    p.cut([[5, -77], [8, -78]], 2.6, LIGHT, 0.8)
    p.cut([[-4, -63], [2, -61], [7, -64]], 1.4, LIGHT, 0.5)
  }, { tone: '#2c1e14' })
  ctx.restore()
}

// A young chimera on a beam: lion, goat and dragon. 0,0 is the middle of the beam, and
// awake how far its three heads have come down to look.
export function chimera(ctx, t, awake) {
  const breath = Math.sin(t * 1.2)
  const wing = 0.5 + 0.5 * awake
  const heads = [
    // [root, how far out, how far down], and a sway of its own
    { root: [-26, -20], to: [-66, 10 + 14 * awake], n: 0 },
    { root: [-8, -28], to: [-22, 4 + 34 * awake], n: 1 },
    { root: [16, -26], to: [36, 6 + 24 * awake], n: 2 },
  ].map((h) => ({ ...h, to: [h.to[0] + Math.sin(t * 0.9 + h.n * 2) * 6, h.to[1] + Math.sin(t * 1.3 + h.n) * 3] }))
  ink(ctx, (p) => {
    p.poly([[-150, -3], [150, -6], [150, 3], [-150, 5]])
    // Wings folded up under the roof
    for (const side of [-1, 1]) p.poly([[side * 6 + 14, -30], [side * 30 + 14, -56 * wing - 14], [side * 70 + 14, -60 * wing - 10], [side * 62 + 14, -34], [side * 78 + 14, -26], [side * 54 + 14, -20], [side * 56 + 14, -8], [side * 24 + 14, -14]])
    p.soft([[-40, -4], [-42, -22], [-18, -37 - breath * 2], [18, -36 - breath * 2], [46, -24], [48, -4]])
    // Paws in front, hooves behind, and claws around the beam
    for (const [x, w] of [[-34, 5], [-20, 5], [34, 5.6], [22, 5]]) {
      p.limb([x, -13], [x - 2, 0], w, w * 0.7)
      for (const d of [-3, 0, 3]) p.limb([x - 2 + d, 1], [x - 3 + d * 1.4, 8], 1.1, 0.4)
    }
    body(p, [[44, -14], [66, -9], [80, 10], [74, 30 + Math.sin(t * 1.7) * 5], [86, 40 + Math.sin(t * 1.7) * 6]], (k) => 4 - k * 3)
    heads.forEach(({ root, to }, i) => body(p, [root, [(root[0] + to[0]) / 2 - 6, Math.min(root[1], to[1]) + (to[1] - root[1]) * 0.3], to], (k) => (i === 2 ? 6.4 : 8) - k * 2.6))
    const [[lx, ly], [gx, gy], [dx, dy]] = heads.map((h) => h.to)
    const k = 1.45
    const lion = ([a, b]) => [lx + a * k, ly + b * k]
    const goat = ([a, b]) => [gx + a * k, gy + b * k]
    const drake = ([a, b]) => [dx + a * k, dy + b * k]
    // Lion, with a mane of loose locks
    for (let i = 0; i < 17; i++) {
      const a = 0.75 + i * 0.32
      const l = 16 + 3.4 * hash(i)
      p.soft([lion([Math.cos(a - 0.3) * 6, Math.sin(a - 0.3) * 6]), lion([Math.cos(a - 0.2) * l, Math.sin(a - 0.2) * l]), lion([Math.cos(a) * (l + 3), Math.sin(a) * (l + 3) + 2]), lion([Math.cos(a + 0.3) * 7, Math.sin(a + 0.3) * 7])])
    }
    p.dot([lx, ly], 11 * k)
    p.poly([[-4, -8], [-12, -6], [-17, -3], [-20, 1], [-19, 4], [-12, 3.4], [-17, 9], [-11, 12], [-4, 11], [3, 5]].map(lion))
    // Goat
    p.poly([[7, -8], [-2, -9], [-7, -2], [-12, 8], [-13, 13], [-8, 15.6], [-4, 13], [4, 7], [9, 1]].map(goat))
    p.poly([[-8, 13], [-10, 24], [-4, 14]].map(goat))
    p.poly([[4, -4], [17, -1], [6, 2]].map(goat))
    for (const s of [0, 4]) p.curve((path) => {
      path.moveTo(...goat([s - 2, -7]))
      path.bezierCurveTo(...goat([s + 1, -25]), ...goat([s + 19, -29]), ...goat([s + 24, -13]))
      path.bezierCurveTo(...goat([s + 17, -23]), ...goat([s + 6, -18]), ...goat([s + 3.4, -6]))
    })
    // Dragon
    p.poly([[-9, -6], [-20, -17], [-6, -11], [-10, -25], [0, -11], [6, -9], [14, -5], [27, -1], [31, 2], [30, 5], [14, 4.4], [27, 11], [25, 14], [8, 13], [-6, 9]].map(drake))
    for (let i = 0; i < 5; i++) p.cut([drake([13 + i * 3.4, 4.6]), drake([13.8 + i * 3.4, 7.6])], 1.2, LIGHT, 0.8)
    for (let i = 0; i < 3; i++) p.cut([lion([-17 + i * 2.4, 4]), lion([-16 + i * 2.4, 7])], 1.2, LIGHT, 0.8)
    // Folds of the wings
    for (const side of [-1, 1]) for (const x of [36, 50]) p.cut([[side * 12 + 14, -22], [side * x + 14, -52 * wing - 8]], 0.7, LIGHT, 0.3)
  }, { gap: 1.2 })
  const [[lx, ly], [gx, gy], [dx, dy]] = heads.map((h) => h.to)
  eye(ctx, lx - 11, ly - 4, 1.9)
  eye(ctx, gx - 3, gy + 1, 1.7)
  eye(ctx, dx + 10, dy - 4, 1.9)
}

export function cat(ctx, t, { still = false } = {}) {
  const flick = Math.sin(t * 1.7) * 5
  ink(ctx, (p) => {
    body(p, [[-7, -3], [-15, -4], [-19, -11], [-15 + flick * 0.4, -20]], (k) => 1.9 - k * 0.8)
    p.soft([[-10, 1], [-9, -13], [-1, -19], [6, -15], [6, 1]])
    p.poly([[1, -14], [0, -23], [2, -29], [5, -24.5], [8.6, -29], [10, -22], [11, -17], [7, -13]])
    // Not entirely alive
    for (const y of [-4, -7, -10]) p.cut([[-5, y], [0, y - 1]], 0.7, LIGHT, 0.6)
  }, { gap: 1 })
  if (!still) eye(ctx, 7.6, -20, 1.1, '#e8c25a')
}

export function troll(ctx, t) {
  const breath = Math.sin(t * 1.1) * 2.4
  ink(ctx, (p) => {
    p.soft([[-44, 3], [-46, -16], [-20, -34 - breath], [8, -30 - breath], [24, -14], [24, 3]])
    p.dot([29, -9], 13, 11)
    p.poly([[36, -13], [51, -9 + Math.sin(t) * 0.5], [38, -4]])
    p.poly([[23, -17], [16, -31], [30, -19]])
    p.limb([4, -9], [36, -1], 6, 4)
    p.limb([-34, -7], [-60, -1], 7, 4)
    p.cut([[32, -10], [36, -9.4]], 1, LIGHT, 0.6)
  }, { tone: '#2a1c12' })
}

export function raven(ctx, t, { flying = 1 } = {}) {
  const beat = Math.sin(t * 7) * flying
  ink(ctx, (p) => {
    p.soft([[-17, 1], [-9, -5], [4, -7], [11, -4], [6, 3], [-7, 4]])
    p.poly([[-12, -2], [-28, 1], [-25, 5], [-10, 3]])
    p.dot([12, -6], 4.4)
    p.poly([[14, -8.4], [23, -5], [14, -3.8]])
    for (const side of [1, 0.75]) {
      const tip = -26 * beat * side - 4
      p.poly([[-7, -3], [-15 * side - 4, tip], [-7, tip - 5], [0, tip * 0.8], [7, -4]])
    }
  }, { gap: 1 })
  ctx.fillStyle = LIGHT
  ctx.beginPath()
  ctx.arc(13, -7, 0.9, 0, 7)
  ctx.fill()
}

export function camel(ctx, t, gait) {
  const s = gait ? 1 : 0
  ink(ctx, (p) => {
    for (const [x, phase] of [[-21, 0], [-15, 2.2], [15, 3.1], [21, 5.2]]) {
      const a = Math.sin(gait + phase) * 8 * s
      p.limb([x, -30], [x + a * 0.4 + 1, -15], 3.4, 1.9)
      p.limb([x + a * 0.4 + 1, -15], [x + a, -1], 1.9, 1.5)
      p.limb([x + a, -1], [x + a + 3.4, -0.8], 1.7, 1.2)
    }
    p.soft([[-31, -29], [-29, -43], [-15, -46], [-2, -63], [10, -45], [25, -43], [29, -31], [10, -25], [-15, -25]])
    body(p, [[23, -37], [35, -32], [41, -47], [43, -58]], (k) => 5 - k * 2)
    p.poly([[38, -60], [44, -65], [56, -60], [57, -55], [45, -54]])
    body(p, [[-29, -37], [-34, -27], [-33, -20]], () => 1)
    p.poly([[-15, -44], [-13, -28], [8, -28], [9, -44], [-2, -52]])
    p.cut([[-13, -33], [7, -33]], 0.9, LIGHT, 0.5)
  }, { tone: '#33241a' })
}

// Somebody made of fire
export function flameCook(ctx, t) {
  glow(ctx, 0, -30, 46, GOLD, 0.6)
  flames(ctx, 0, -1, 26, 62, t, 21)
  flames(ctx, 13 + Math.sin(t * 2) * 3, -27, 12, 20, t, 22)
  flames(ctx, -11, -25, 11, 17, t, 23)
  ctx.fillStyle = INK
  ctx.beginPath()
  ctx.ellipse(-3, -47, 1.3, 1.9, 0, 0, 7)
  ctx.ellipse(4, -47, 1.3, 1.9, 0, 0, 7)
  ctx.fill()
  // A chef's hat, somehow not on fire
  ink(ctx, (p) => {
    p.poly([[-9, -55], [-9, -64], [9, -64], [9, -55]])
    p.soft([[-13, -62], [-15, -74], [-4, -79], [7, -78], [15, -72], [12, -62]])
  }, { tone: '#e9dcb8', gap: 0.6 })
}

// A dragon of light, straight from the legends
export function spiritDragon(ctx, t, { size = 1 } = {}) {
  ctx.save()
  ctx.scale(size, size)
  const beat = Math.sin(t * 2.1)
  glow(ctx, 0, -62, 150, '255, 244, 214', 0.6)
  const spine = Array.from({ length: 22 }, (_, i) => {
    const k = i / 21
    return [-96 + 176 * k, -40 - Math.sin(k * 3.1) * 44 - k * 22 + Math.sin(t * 1.5 - k * 6) * 9]
  })
  const [hx, hy] = spine[21]
  ink(ctx, (p) => {
    for (const side of [1, 0.7]) {
      const [x, y] = spine[13]
      const lift = beat * 26 * side
      p.poly([[x - 8, y], [x - 26 * side, y - 62 - lift], [x - 74 * side, y - 92 - lift * 1.7], [x - 60 * side, y - 58 - lift], [x - 84 * side, y - 42 - lift * 0.9], [x - 58 * side, y - 30 - lift * 0.4], [x - 60 * side, y - 8], [x - 26, y - 4]])
    }
    body(p, spine, (k) => 1.2 + 15 * Math.sin(Math.min(1, k * 1.25) * Math.PI * 0.82) ** 1.4)
    for (const [i, a] of [[9, 0], [11, 1], [15, 2], [16, 3]]) {
      const [x, y] = spine[i]
      p.limb([x, y + 7], [x + 9 + Math.sin(t * 2 + a) * 4, y + 26], 4.5, 2)
      p.limb([x + 9 + Math.sin(t * 2 + a) * 4, y + 26], [x + 19, y + 31], 2, 0.6)
    }
    p.poly([[hx - 12, hy + 7], [hx - 14, hy - 10], [hx - 32, hy - 25], [hx - 5, hy - 14], [hx + 12, hy - 10], [hx + 35, hy - 2], [hx + 34, hy + 2], [hx + 13, hy + 3], [hx + 28, hy + 12], [hx + 6, hy + 13]])
    for (let i = 4; i < 20; i++) p.poly([[spine[i][0] - 3, spine[i][1] - 7], [spine[i][0] - 8, spine[i][1] - 21], [spine[i][0] + 4, spine[i][1] - 8]])
  }, { tone: '#fbf0cf', gap: 0 })
  ctx.fillStyle = INK
  ctx.beginPath()
  ctx.ellipse(hx + 6, hy - 5, 2, 1.2, 0.3, 0, 7)
  ctx.fill()
  ctx.restore()
}

// A living spell, more light than body
export function umbrial(ctx, t, seed) {
  const h = 58
  for (let i = 0; i < 6; i++) {
    const k = i / 5
    glow(ctx, Math.sin(t * 1.8 + seed + k * 5) * 5 * (1 - k * 0.4), -h * k, 20 - k * 6, '255, 246, 220', 0.6)
  }
  figure(ctx, { height: h, build: 0.8, seed, hat: 'hood', robe: 1, sleeves: true, cape: 60, tone: '#fdf5da' }, { ...breathe(STAND, t, seed), wind: 0.5 + 0.3 * Math.sin(t + seed) }, t)
  ctx.strokeStyle = 'rgba(43, 28, 16, 0.6)'
  ctx.lineWidth = 0.9
  ctx.beginPath()
  for (let i = 0; i < 3; i++) {
    const a = t * 1.3 + (i * Math.PI * 2) / 3 + seed
    ctx.moveTo(Math.cos(a) * 19, -h * 0.58 + Math.sin(a) * 19)
    ctx.arc(0, -h * 0.58, 19, a, a + 1.2)
  }
  ctx.stroke()
}

// The spirit of the land beneath Zah'raan: roots and flowers, gone wrong
export function rootSpirit(ctx, t, { heal = 0 } = {}) {
  const sway = Math.sin(t * 0.8) * 0.025
  for (const [side, h, seed] of [[1, 150, 94], [-1, 138, 97]]) {
    ctx.save()
    ctx.scale(side, 1)
    ctx.translate(5, -26)
    ctx.rotate(0.42)
    tree(ctx, h, seed, { gnarl: 1.7, tone: '#1c1210', sway })
    ctx.restore()
  }
  ink(ctx, (p) => {
    // A body of roots that have grown around each other
    for (let i = 0; i < 7; i++) {
      const x = (i - 3) * 5
      body(p, [[(i - 3) * 13, 2], [x * 1.3, -22], [-x * 0.8 + Math.sin(i * 2) * 5, -48], [x * 0.7, -76]], (k) => 6.4 - k * 2.4)
    }
    for (let i = 0; i < 6; i++) body(p, [[(i - 2.5) * 9, -5], [(i - 2.5) * 22, -4], [(i - 2.5) * 31, 3 + 3 * hash(i)]], (k) => 5 * (1 - k) + 0.6)
    p.soft([[-13, -72], [-15, -90], [-4, -101], [8, -99], [15, -88], [12, -72], [0, -66]])
    // Flowers gone wrong
    for (const [x, y, r] of [[-30, -92, 12], [33, -84, 14], [-19, -40, 9], [22, -48, 10]]) {
      for (let i = 0; i < 6; i++) {
        const a = i * 1.05 + r
        p.poly([[x, y], [x + Math.cos(a - 0.3) * r * 0.7, y + Math.sin(a - 0.3) * r * 0.7], [x + Math.cos(a) * r, y + Math.sin(a) * r], [x + Math.cos(a + 0.3) * r * 0.7, y + Math.sin(a + 0.3) * r * 0.7]])
      }
    }
  }, { tone: '#1c1210', gap: 1 })
  for (const [x, y] of [[-6, -88], [6, -89]]) eye(ctx, x, y, 2.2, heal > 0.5 ? LIGHT : RED)
  if (heal > 0) {
    glow(ctx, 0, -60, 110, '255, 246, 220', heal * 0.8)
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2 + t * 0.2
      glow(ctx, Math.cos(a) * 62, -70 + Math.sin(a) * 46, 9, GOLD, heal)
    }
  }
}
