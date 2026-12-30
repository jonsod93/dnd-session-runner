import { FAINT, INK, LIGHT, WASH } from '../scenes/figures'
import { hash } from './hash'

// Drawings made for a whole screen, in the units of the flat scenes (a person is 54 high)
// with the ground at 0,0 and facing right. What tells a cat from a lump is its outline, so
// that is where the work goes: fur, twigs, shingles and torn edges.

const lerp = (a, b, k) => a + (b - a) * k
const between = (seed, a, b) => a + (b - a) * hash(seed)
const TAU = Math.PI * 2

// ── Brushes ──────────────────────────────────────────────────────────────────

// A smooth line through all the points
export function spline(points, { closed = false, fine = 7 } = {}) {
  const n = points.length
  const at = (i) => (closed ? points[(i + n) % n] : points[Math.max(0, Math.min(n - 1, i))])
  const out = []
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)]
    for (let k = 0; k < fine; k++) {
      const t = k / fine
      out.push([0, 1].map((j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t)))
    }
  }
  if (!closed) out.push(points.at(-1))
  return out
}
// Rounds what was drawn with a ruler, except where it ends in a point
export function soften(points, times = 3) {
  for (let n = 0; n < times; n++) points = points.flatMap((q, i) => {
    const [a, b] = [points.at(i - 1), points[(i + 1) % points.length]]
    const [u, v] = [[a[0] - q[0], a[1] - q[1]], [b[0] - q[0], b[1] - q[1]]]
    const [m, l] = [Math.hypot(...u) || 1, Math.hypot(...v) || 1]
    const k = (u[0] * v[0] + u[1] * v[1]) / (m * l) > 0.2 ? 0.04 : 0.25
    return [[q[0] + u[0] * k, q[1] + u[1] * k], [q[0] + v[0] * k, q[1] + v[1] * k]]
  })
  return points
}
export const shape = (c, points) => { c.beginPath(); points.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.fill() }
const line = (c, points) => { c.beginPath(); points.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke() }
// Light through the shape: lines cut out of it, or whole holes
const cut = (c, make, alpha = 1) => { const before = c.globalAlpha; c.globalCompositeOperation = 'destination-out'; c.globalAlpha = alpha; make(); c.globalAlpha = before; c.globalCompositeOperation = 'source-over' }

// From thick to thin along a line. widths(k): half of it, k from 0 to 1
export function limb(c, points, widths) {
  const [left, right] = [[], []]
  points.forEach(([x, y], i) => {
    const [ax, ay] = points[Math.max(0, i - 1)]
    const [bx, by] = points[Math.min(points.length - 1, i + 1)]
    const d = Math.hypot(bx - ax, by - ay) || 1
    const w = widths(i / (points.length - 1))
    left.push([x - ((by - ay) / d) * w, y + ((bx - ax) / d) * w])
    right.push([x + ((by - ay) / d) * w, y - ((bx - ax) / d) * w])
  })
  shape(c, [...left, ...right.reverse()])
}

// Hairs along an outline. long: how long they are (a number, or by k along it and x, y).
// lean: how much they lie down, along the outline. droop: how much they hang.
export function fur(c, outline, { long = 2.4, every = 1.1, lean = 0.9, droop = 0.25, seed = 1 } = {}) {
  let around = 0
  for (let i = 0; i < outline.length; i++) { const [a, b] = [outline[i], outline[(i + 1) % outline.length]]; around += a[0] * b[1] - b[0] * a[1] }
  const out = around > 0 ? 1 : -1
  c.beginPath()
  let left = 0
  for (let i = 0; i < outline.length; i++) {
    const [a, b] = [outline[i], outline[(i + 1) % outline.length]]
    const d = Math.hypot(b[0] - a[0], b[1] - a[1])
    if (d < 1e-4) continue
    const [ux, uy] = [(b[0] - a[0]) / d, (b[1] - a[1]) / d]
    const [nx, ny] = [uy * out, -ux * out]
    for (; left < d; left += every * (0.6 + 0.8 * hash(seed + i * 3.7 + left))) {
      const [x, y] = [a[0] + ux * left, a[1] + uy * left]
      const h = hash(seed * 7 + i * 1.3 + left * 5)
      const l = (typeof long === 'function' ? long(i / outline.length, x, y) : long) * (0.45 + 0.9 * h)
      if (l < 0.15) continue
      const w = Math.min(1.1, 0.35 + l * 0.16)
      const tip = [x + nx * l + ux * l * lean, y + ny * l + uy * l * lean + l * droop]
      c.moveTo(x - ux * w - nx * 0.6, y - uy * w - ny * 0.6)
      c.quadraticCurveTo(x + nx * l * 0.5 + ux * l * lean * 0.2, y + ny * l * 0.5 + uy * l * lean * 0.2, tip[0], tip[1])
      c.quadraticCurveTo(x + nx * l * 0.3 + ux * (w + l * lean * 0.4), y + ny * l * 0.3 + uy * (w + l * lean * 0.4), x + ux * w - nx * 0.6, y + uy * w - ny * 0.6)
    }
    left -= d
  }
  c.fill()
}
const hairy = (c, points, how) => { const o = spline(points, { closed: true }); shape(c, o); fur(c, o, how); return o }

// ── What grows ───────────────────────────────────────────────────────────────

// A bare old tree: every branch bends its own way and ends in twigs. gnarl: how twisted
export function tree(c, h, seed, { gnarl = 0.5, leaves = 0, tone = WASH } = {}) {
  let n = seed * 31
  const rnd = () => hash(n++ * 1.37)
  c.fillStyle = tone
  const leaf = (x, y, r) => { const a = rnd() * TAU; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + Math.cos(a - 0.5) * r, y + Math.sin(a - 0.5) * r, x + Math.cos(a) * r * 1.8, y + Math.sin(a) * r * 1.8); c.quadraticCurveTo(x + Math.cos(a + 0.5) * r, y + Math.sin(a + 0.5) * r, x, y); c.fill() }
  const branch = (x, y, angle, long, wide, depth) => {
    const parts = 5 + Math.round(long / 12)
    const points = [[x, y]]
    let a = angle
    const curl = (rnd() - 0.5) * gnarl * 1.5
    for (let i = 0; i < parts; i++) {
      a += curl / parts + (rnd() - 0.5) * gnarl * 0.55
      // Branches reach for the light, unless they are too heavy
      a -= Math.sin(a) * 0.05
      x += Math.sin(a) * (long / parts)
      y -= Math.cos(a) * (long / parts)
      points.push([x, y])
    }
    const end = depth ? 0.55 : 0.12
    limb(c, spline(points, { fine: 3 }), (k) => wide * lerp(1, end, k) * (1 + 0.13 * Math.sin(k * 21 + n)))
    if (leaves && depth < 3) for (let i = 0; i < 4 * leaves; i++) { const p = points[Math.floor(rnd() * points.length)]; leaf(p[0], p[1], 1.6 + rnd() * 1.6) }
    if (!depth) return
    const forks = depth > 3 ? 2 : 2 + (rnd() < 0.35 ? 1 : 0)
    for (let i = 0; i < forks; i++) branch(x, y, a + (i - (forks - 1) / 2) * (0.6 + rnd() * 0.55) + (rnd() - 0.5) * gnarl * 0.7, long * (0.6 + rnd() * 0.24), wide * 0.56, depth - 1)
    // And thinner ones along the way
    for (let i = 1; i < parts; i++) if (rnd() < (depth > 4 ? 0.22 : 0.5)) {
      const side = rnd() < 0.5 ? -1 : 1
      const [px, py] = points[i]
      branch(px, py, a + side * (0.7 + rnd() * 0.7), long * (0.3 + rnd() * 0.25), wide * 0.26, Math.max(0, depth - 3))
    }
  }
  const lean = (rnd() - 0.5) * 0.24
  branch(0, -h * 0.03, lean, h * 0.34, h * 0.042, 6)
  // Roots
  for (let i = 0; i < 6; i++) { const s = i % 2 ? 1 : -1; const far = h * (0.05 + 0.09 * rnd()); limb(c, spline([[s * h * 0.012, -h * (0.09 + 0.05 * rnd())], [s * far * 0.45, -h * 0.028], [s * far, 1.4], [s * far * 1.5, 3]]), (k) => h * 0.024 * (1 - k) + 0.4) }
  shape(c, [[-h * 0.046, 2], [-h * 0.04, -h * 0.1], [h * 0.04, -h * 0.1], [h * 0.046, 2]])
  // Bark, and a hole where a branch once was
  c.strokeStyle = LIGHT
  c.lineCap = 'round'
  cut(c, () => {
    for (let i = 0; i < 9; i++) { const x = (rnd() - 0.5) * h * 0.055; const y = -h * (0.03 + 0.24 * rnd()); c.lineWidth = 0.35 + rnd() * 0.35; line(c, spline([[x, y], [x + rnd() * 1.4 - 0.7, y - h * 0.03], [x + rnd() * 2 - 1, y - h * 0.06]])) }
    if (rnd() < 0.7) { c.beginPath(); c.ellipse(lean * h * 0.1, -h * 0.2, h * 0.008, h * 0.015, 0.2, 0, 7); c.fill() }
  }, 0.4)
}

// A fern: a stalk that bows, with leaves that get smaller towards its curled tip
export function fern(c, x, y, angle, long, { bow = 0.9, leaf = 0.24, seed = 1 } = {}) {
  const stalk = []
  let [a, px, py] = [angle, x, y]
  const n = 26
  for (let i = 0; i <= n; i++) { stalk.push([px, py, a]); a += (Math.sign(angle || 1) * bow * 1.7 * (i / n)) / n * 1.6; px += Math.sin(a) * (long / n); py -= Math.cos(a) * (long / n) }
  limb(c, stalk, (k) => long * 0.008 * (1 - k) + 0.25)
  c.beginPath()
  for (let i = 3; i < n; i++) {
    const k = i / n
    const l = long * leaf * Math.sin(Math.PI * Math.min(1, k * 0.9 + 0.12)) * (0.85 + 0.3 * hash(seed + i))
    const [sx, sy, sa] = stalk[i]
    for (const side of [-1, 1]) {
      const b = sa + side * (1.15 - 0.35 * k)
      const w = l * 0.13 + 0.2
      const [ex, ey] = [sx + Math.sin(b) * l, sy - Math.cos(b) * l + l * 0.1]
      const [nx, ny] = [Math.cos(b) * w, Math.sin(b) * w]
      c.moveTo(sx, sy)
      c.quadraticCurveTo((sx + ex) / 2 + nx, (sy + ey) / 2 + ny, ex, ey)
      c.quadraticCurveTo((sx + ex) / 2 - nx, (sy + ey) / 2 - ny, sx, sy)
    }
  }
  c.fill()
}

// A large leaf with its edge torn into fingers
export function monstera(c, x, y, angle, size, seed = 1) {
  c.save()
  c.translate(x, y)
  c.rotate(angle)
  c.beginPath()
  c.moveTo(0, 0)
  for (const side of [1, -1]) {
    const n = 7
    for (let i = side > 0 ? 0 : n; side > 0 ? i <= n : i >= 0; i -= -side) {
      const k = i / n
      const w = size * 0.52 * Math.sin(Math.PI * (0.1 + 0.88 * k) ** 0.75) * (0.9 + 0.2 * hash(seed + i))
      const y0 = -size * k * 0.98 + size * 0.1 * (1 - k)
      const tip = [side * w, y0 - size * 0.07]
      const deep = [side * w * 0.3, y0 - size * 0.02]
      if (side > 0) { c.lineTo(...deep); c.quadraticCurveTo(side * w * 0.9, y0 + size * 0.03, ...tip); c.quadraticCurveTo(side * w * 0.8, y0 - size * 0.1, side * w * 0.34, y0 - size * 0.07) }
      else { c.lineTo(side * w * 0.34, y0 - size * 0.07); c.quadraticCurveTo(side * w * 0.8, y0 - size * 0.1, ...tip); c.quadraticCurveTo(side * w * 0.9, y0 + size * 0.03, ...deep) }
    }
    if (side > 0) c.lineTo(0, -size * 1.08)
  }
  c.closePath()
  c.fill()
  cut(c, () => { c.lineWidth = size * 0.014; line(c, [[0, 0], [0, -size * 0.95]]) }, 0.5)
  c.restore()
  limb(c, spline([[x, y], [x + size * 0.1 * Math.sign(angle || 1), y + size * 0.4], [x - size * 0.05, y + size * 0.9]]), () => size * 0.012 + 0.2)
}

// Old rainforest: trunks on walls of root, vines, and leaves against the sky
export function jungle(c, w, h, seed, tone = FAINT) {
  let n = seed * 17
  const rnd = () => hash(n++ * 1.91)
  for (const far of [1, 0]) {
    c.fillStyle = c.strokeStyle = far ? '#a8936c' : tone
    const count = far ? 7 : 5
    for (let i = 0; i < count; i++) {
      const x = ((i + 0.5 + (rnd() - 0.5) * 0.7) / count - 0.5) * w
      const r = (far ? 3 : 5.5) + rnd() * (far ? 3 : 6)
      const bend = (rnd() - 0.5) * 16
      const trunk = spline([[x, 2], [x + bend * 0.2, -h * 0.25], [x + bend, -h * 0.6], [x + bend * 0.6, -h * 1.12]])
      limb(c, trunk, (k) => r * (1 - 0.35 * k) * (1 + 0.06 * Math.sin(k * 30 + i)))
      // Roots like walls
      for (let j = 0; j < 5; j++) { const s = j % 2 ? 1 : -1; const out = r * (2 + 2.4 * rnd()); shape(c, spline([[x + s * r * 0.3, -h * (0.14 + 0.14 * rnd())], [x + s * r * 0.95, -h * 0.07], [x + s * out * 0.6, -h * 0.022], [x + s * out, 2.6], [x, 3]], { fine: 5 })) }
      // A creeper that winds up around it
      const wind = Array.from({ length: 40 }, (_, k) => { const u = k / 39; return [x + bend * u + Math.sin(u * 17 + i) * (r * 1.25), -h * u] })
      limb(c, wind, () => 0.55)
      for (let k = 2; k < 40; k += 2) if (rnd() < 0.6) { const [vx, vy] = wind[k]; const a = rnd() * TAU; const l = 2 + rnd() * 3; shape(c, [[vx, vy], [vx + Math.cos(a - 0.4) * l, vy + Math.sin(a - 0.4) * l], [vx + Math.cos(a) * l * 1.7, vy + Math.sin(a) * l * 1.7], [vx + Math.cos(a + 0.4) * l, vy + Math.sin(a + 0.4) * l]]) }
      // Branches with their own small forests
      for (let j = 0; j < 3; j++) { const s = rnd() < 0.5 ? -1 : 1; const y = -h * (0.5 + 0.4 * rnd()); const l = 18 + rnd() * 30; const b = spline([[x + bend * 0.8, y], [x + bend + s * l * 0.5, y - 7 - rnd() * 8], [x + bend + s * l, y - 6 - rnd() * 16]]); limb(c, b, (k) => r * 0.26 * (1 - k) + 0.5); for (let q = 0; q < 4; q++) { const p = b[Math.floor((0.3 + 0.7 * rnd()) * (b.length - 1))]; fern(c, p[0], p[1], (rnd() - 0.5) * 3, 9 + rnd() * 9, { seed: q + j, leaf: 0.3 }) } }
    }
    // Lianas, some of them with leaves
    for (let i = 0; i < 8; i++) {
      const [a, b] = [(rnd() - 0.5) * w, 0]
      const reach = a + (rnd() - 0.5) * 90
      const low = -h * (0.42 + 0.4 * rnd())
      const v = spline([[a, -h * 1.1], [lerp(a, reach, 0.3), lerp(-h, low, 0.8)], [lerp(a, reach, 0.55), low], [reach, -h * (0.9 + b)]], { fine: 14 })
      limb(c, v, () => 0.45 + 0.4 * (i % 2))
      if (i % 2) for (let k = 3; k < v.length; k += 3) { const l = 2 + 3 * rnd(); const s = rnd() - 0.5; shape(c, [v[k], [v[k][0] + s * 3 - 1, v[k][1] + l * 0.7], [v[k][0] + s * 4, v[k][1] + l * 1.7], [v[k][0] + s * 3 + 1.2, v[k][1] + l * 0.7]]) }
    }
    // The roof
    for (let i = 0; i < 46; i++) { const x = (rnd() - 0.5) * w * 1.04; const y = -h * (0.97 + 0.16 * rnd()); if (rnd() < 0.45) fern(c, x, y, Math.PI * (rnd() < 0.5 ? 0.72 : -0.72) + rnd() * 0.6, 26 + rnd() * 22, { bow: 0.4, seed: i }); else monstera(c, x, y, Math.PI + (rnd() - 0.5) * 1.5, 13 + rnd() * 15, i) }
  }
  // It thins out towards the ground, in the damp
  const damp = c.createLinearGradient(0, -h * 0.5, 0, 0)
  damp.addColorStop(0, 'rgba(0,0,0,0)'); damp.addColorStop(1, 'rgba(0,0,0,.4)')
  cut(c, () => { c.fillStyle = damp; c.fillRect(-w, -h * 0.5, w * 2, h * 0.5 + 10) })
}
// Leaves right in front of us. They are out of focus, so only their sweep matters
export function undergrowth(c, w, h, seed) {
  c.fillStyle = INK
  for (let i = 0; i < 2; i++) {
    const x = (i - 0.5) * w * 0.9 + (hash(seed + i) - 0.5) * 20
    // Blades that end in a point, the outer ones bent over
    for (let k = 0; k < 15; k++) {
      const a = (k / 14 - 0.5) * 1.7 + (hash(seed * 3 + i * 7 + k) - 0.5) * 0.3
      const l = h * (0.55 + 0.75 * hash(seed + i * 5 + k * 3)) * (1 - 0.3 * Math.abs(a))
      const foot = x + (k - 7) * 1.3
      const bow = 0.5 + 0.5 * hash(seed + k * 11 + i)
      const leaf = spline([[foot, 16], [foot + Math.sin(a) * l * 0.36, 14 - Math.cos(a) * l * 0.6], [foot + Math.sin(a) * l * 0.8, 12 - Math.cos(a) * l * (1.02 - 0.1 * bow)], [foot + Math.sin(a) * l * (1.1 + 0.3 * bow), 12 - Math.cos(a) * l * (1.16 - 0.38 * bow)]], { fine: 10 })
      const wide = 0.9 + 0.9 * hash(i + k * 5)
      limb(c, leaf, (u) => wide * (0.55 + 0.45 * Math.sin(Math.PI * Math.min(1, u * 1.5 + 0.2))) * (1 - u) ** 0.75 + 0.05)
    }
    fern(c, x + 8 - i * 16, 14, (i ? -1 : 1) * 0.5, h * 0.8, { seed: seed + i })
  }
}
export function palm(c, h, seed, tone = WASH) {
  c.fillStyle = c.strokeStyle = tone
  const lean = (hash(seed) - 0.5) * h * 0.42
  const trunk = spline([[0, 2], [lean * 0.1, -h * 0.35], [lean * 0.55, -h * 0.72], [lean, -h]], { fine: 12 })
  limb(c, trunk, (k) => (h * 0.026 * (1 - 0.45 * k) + (k < 0.06 ? 1.8 : 0)) * (1 + 0.09 * Math.sin(k * h * 0.9)))
  for (let i = 0; i < 13; i++) {
    const a = lerp(-2.25, 2.25, i / 12) + (hash(seed + i) - 0.5) * 0.28
    const l = h * (0.36 + 0.13 * hash(seed * 3 + i))
    const rib = spline([[lean, -h], [lean + Math.sin(a) * l * 0.45, -h - Math.cos(a) * l * 0.42 - l * 0.13], [lean + Math.sin(a) * l * 0.82, -h - Math.cos(a) * l * 0.42 + l * 0.1], [lean + Math.sin(a) * l, -h - Math.cos(a) * l * 0.2 + l * 0.42]], { fine: 9 })
    limb(c, rib, (k) => 0.8 * (1 - k) + 0.25)
    c.beginPath()
    for (let j = 2; j < rib.length - 1; j++) {
      const [x, y] = rib[j]
      const way = Math.atan2(rib[j + 1][1] - y, rib[j + 1][0] - x)
      const k = j / rib.length
      const m = l * 0.3 * Math.sin(Math.PI * (0.14 + 0.84 * k)) * (0.75 + 0.5 * hash(j + i * 9))
      for (const s of [-1, 1]) { const b = way + s * (1.05 - 0.4 * k); const [ex, ey] = [x + Math.cos(b) * m, y + Math.sin(b) * m + m * 0.42]; c.moveTo(x - 0.5, y); c.quadraticCurveTo((x + ex) / 2, (y + ey) / 2 - m * 0.12, ex, ey); c.quadraticCurveTo((x + ex) / 2 + 0.7, (y + ey) / 2 + 0.4, x + 0.6, y) }
    }
    c.fill()
  }
  for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(lean + (i - 1.5) * 2.4, -h + 2.6 + (i % 2) * 1.6, 1.9, 0, 7); c.fill() }
}

// ── What is built ────────────────────────────────────────────────────────────

// A roof of shingles, by its outline: left edge, ridge, right edge. Loose and missing ones
function shingles(c, left, right, seed, { row = 4.2 } = {}) {
  const rows = Math.max(3, Math.round((left[0][1] - left.at(-1)[1]) / row))
  const side = (points, k) => { const at = k * (points.length - 1); const i = Math.min(points.length - 2, Math.floor(at)); return [lerp(points[i][0], points[i + 1][0], at - i), lerp(points[i][1], points[i + 1][1], at - i)] }
  const [L, R] = [[], []]
  for (let r = 0; r <= rows; r++) for (const [points, out, sign] of [[left, L, -1], [right, R, 1]]) {
    const [x, y] = side(points, r / rows)
    const loose = 0.7 + 1.5 * hash(seed + r * 3 + sign)
    out.push([x + sign * loose, y + 0.5], [x + sign * loose * 0.2, y - row * 0.35])
  }
  shape(c, [...L, ...R.reverse()])
  cut(c, () => {
    c.lineWidth = 0.34
    for (let r = 0; r < rows; r++) {
      const [a, b] = [side(left, r / rows), side(right, r / rows)]
      const n = Math.max(3, Math.round((b[0] - a[0]) / 5))
      for (let i = 0; i < n; i++) {
        if (hash(seed + r * 13 + i) < 0.34) continue
        const [x0, x1] = [lerp(a[0], b[0], i / n), lerp(a[0], b[0], (i + 0.9) / n)]
        const y = lerp(a[1], b[1], i / n) - 0.4 + (hash(seed + i * r) - 0.5) * 0.9
        line(c, [[x0, y], [(x0 + x1) / 2, y + 0.7], [x1, y]])
        if (hash(seed * 3 + r * 7 + i) < 0.3) line(c, [[x1, y], [x1 + 0.1, y - row * 0.7]])
      }
    }
  }, 0.36)
}
function pane(c, x, y, w, h, { arch = false, shutters = 0, lit = 0.9, cross = 2 } = {}) {
  cut(c, () => { c.beginPath(); c.moveTo(x - w / 2, y); c.lineTo(x - w / 2, y - h); arch ? c.quadraticCurveTo(x, y - h * 1.45, x + w / 2, y - h) : c.lineTo(x + w / 2, y - h); c.lineTo(x + w / 2, y); c.closePath(); c.fill() }, lit)
  c.lineWidth = Math.max(0.45, w * 0.07)
  line(c, [[x, y], [x, y - h * (arch ? 1.2 : 1)]])
  for (let i = 1; i <= cross; i++) line(c, [[x - w / 2, y - (h * i) / (cross + 1)], [x + w / 2, y - (h * i) / (cross + 1)]])
  c.fillRect(x - w / 2 - 1, y - 0.2, w + 2, 1.1)
  if (shutters) for (const s of [-1, 1]) { c.save(); c.translate(x + s * (w / 2 + 0.3), y); c.rotate(s * 0.03 * shutters); c.fillRect(s > 0 ? 0 : -w * 0.46, -h - 0.4, w * 0.46, h + 0.6); c.restore() }
}

// Land that rises out of the sea: rocks, and grass on top of them
export function island(c, w, h, seed, { tone = WASH } = {}) {
  c.fillStyle = c.strokeStyle = tone
  const top = []
  for (let i = 0; i <= 40; i++) { const k = i / 40; const bump = Math.sin(Math.PI * k) ** 0.45; top.push([(k - 0.5) * w, -h * bump * (0.72 + 0.2 * Math.sin(k * 9 + seed) + 0.16 * hash(seed + i))]) }
  shape(c, [[-w * 0.53, 6], ...top, [w * 0.53, 6]])
  for (let i = 0; i < 16; i++) { const x = (hash(seed + i * 3) - 0.5) * w * 1.08; const r = 3 + 6 * hash(i + seed); shape(c, soften(Array.from({ length: 7 }, (_, k) => [x + Math.cos((k / 7) * TAU) * r * (0.7 + 0.6 * hash(i * 7 + k)), 2 - r * 0.4 + Math.sin((k / 7) * TAU) * r * 0.8]), 2)) }
  for (let i = 4; i < 37; i++) if (hash(i * 5 + seed) < 0.75) { const [x, y] = top[i]; for (let k = 0; k < 5; k++) limb(c, spline([[x + k, y + 1], [x + k + hash(i + k) * 2 - 1, y - 3], [x + k + hash(i * k) * 5 - 2.5, y - 4 - 5 * hash(i + k * 3)]]), (u) => 0.5 * (1 - u)) }
  c.lineWidth = 0.4
  cut(c, () => { for (let i = 0; i < 30; i++) { const x = (hash(i + seed) - 0.5) * w * 0.86; const y = -h * 0.5 * hash(i * 3); line(c, [[x, y], [x + 3 * hash(i) + 1, y + 2], [x + 2, y + 5 + 3 * hash(i * 7)]]) } }, 0.35)
}

// How high the roof of a house is, in units
export const ridge = (h, seed) => h * (1.78 + 0.22 * hash(seed + 3))
// A crooked old house: timber on stone, a floor that leans out over the one below, a roof
// that has carried too much snow
export function house(c, w, h, seed, { tone = WASH } = {}) {
  c.fillStyle = c.strokeStyle = tone
  c.lineCap = c.lineJoin = 'round'
  const skew = (hash(seed) - 0.5) * 6
  const top = ridge(h, seed) - h
  // Stones at the bottom
  shape(c, [[-w * 0.45, 2], ...Array.from({ length: 12 }, (_, i) => [lerp(-w * 0.45, w * 0.45, i / 11) + (hash(seed + i) - 0.5) * 1.4, -h * 0.1 - hash(seed * 5 + i) * 2.4]), [w * 0.45, 2]])
  shape(c, [[-w * 0.42, 1], [-w * 0.415, -h * 0.5], [w * 0.415, -h * 0.5], [w * 0.425, 1]])
  // Ends of the beams, under the upper floor
  for (let i = 0; i < 9; i++) c.fillRect(lerp(-w * 0.46, w * 0.44, i / 8), -h * 0.5, 1.9, 2.4)
  const [ul, ur] = [-w * 0.49 + skew * 0.35, w * 0.49 + skew * 0.35]
  shape(c, [[-w * 0.49, -h * 0.485], [ul, -h], [ur, -h], [w * 0.49, -h * 0.485]])
  // The roof, sagging, with its eaves far out
  const [rl, rr] = [skew - w * 0.2, skew + w * 0.22]
  const left = spline([[-w * 0.63, -h * 0.9], [-w * 0.47, -h * 1.06], [-w * 0.33, -h - top * 0.42], [rl, -h - top]])
  const right = spline([[w * 0.63, -h * 0.9], [w * 0.48, -h * 1.05], [w * 0.35, -h - top * 0.42], [rr, -h - top - 0.8]])
  shingles(c, left, right, seed)
  // Along the ridge, some of the tiles have slipped
  for (let i = 0; i < 8; i++) { const x = lerp(rl - 1, rr + 1, i / 7); if (hash(seed + i * 5) > 0.2) { c.save(); c.translate(x, -h - top - 0.3 + 0.7 * Math.sin((i / 7) * Math.PI)); c.rotate((hash(seed + i) - 0.5) * 0.5); c.fillRect(-1.6, -1.5, 3.4, 2.4); c.restore() } }
  // Under the eaves
  c.lineWidth = 1
  for (const s of [-1, 1]) line(c, [[s * w * 0.49 + skew * 0.2, -h * 0.76], [s * w * 0.6, -h * 0.92]])
  // Chimney, brick by brick, with a pot or two
  const cx = seed % 2 ? w * 0.27 + skew * 0.3 : -w * 0.25 + skew * 0.3
  const high = -h - top * (1.16 + 0.12 * hash(seed + 8))
  const tilt = (hash(seed + 4) - 0.5) * 2.4
  const bricks = (s) => Array.from({ length: 12 }, (_, i) => [cx + s * (3.3 + (i % 2) * 0.35 + 0.4 * hash(seed + i * 3 + s)) + (tilt * i) / 11, lerp(-h - top * 0.3, high, i / 11)])
  shape(c, [...bricks(-1), ...bricks(1).reverse()])
  c.fillRect(cx + tilt - 4.7, high - 1.8, 9.6, 2.2)
  for (const d of seed % 3 ? [-1.9, 1.9] : [0]) shape(c, [[cx + tilt + d - 1.3, high - 1.6], [cx + tilt + d - 1, high - 5.4], [cx + tilt + d - 1.5, high - 6], [cx + tilt + d + 1.5, high - 6], [cx + tilt + d + 1, high - 5.4], [cx + tilt + d + 1.3, high - 1.6]])
  // A dormer in the roof
  const dx = seed % 2 ? -w * 0.12 : w * 0.14
  shape(c, [[dx - 6, -h - top * 0.18], [dx - 5.6, -h - top * 0.46], [dx - 8, -h - top * 0.44], [dx + skew * 0.1, -h - top * 0.76], [dx + 8, -h - top * 0.44], [dx + 5.6, -h - top * 0.46], [dx + 6, -h - top * 0.18]])
  pane(c, dx, -h - top * 0.22, 5, top * 0.2, { arch: true, cross: 1 })
  // Timber frame, as light between the beams
  cut(c, () => { c.lineWidth = 0.4; for (const x of [-0.36, -0.08, 0.08, 0.36]) line(c, [[w * x + skew * 0.3, -h * 0.98], [w * x, -h * 0.51]]); line(c, [[-w * 0.36, -h * 0.52], [-w * 0.1, -h * 0.97]]); line(c, [[w * 0.36, -h * 0.52], [w * 0.1, -h * 0.97]]); line(c, [[-w * 0.47, -h * 0.5], [w * 0.47, -h * 0.5]]) }, 0.4)
  pane(c, -w * 0.24 + skew * 0.2, -h * 0.6, w * 0.15, h * 0.2, { shutters: 1 })
  pane(c, w * 0.23 + skew * 0.2, -h * 0.6, w * 0.15, h * 0.2, { shutters: 1 })
  pane(c, w * 0.24, -h * 0.17, w * 0.14, h * 0.18, { cross: 2 })
  // The door, and a lantern or a sign beside it
  cut(c, () => { c.lineWidth = 0.55; const d = -w * 0.18; line(c, [[d - 4.2, 0], [d - 4.2, -h * 0.29], [d - 2.4, -h * 0.345], [d, -h * 0.36], [d + 2.4, -h * 0.345], [d + 4.2, -h * 0.29], [d + 4.2, 0]]); line(c, [[d - 1.3, 0], [d - 1.3, -h * 0.34]]); line(c, [[d + 1.4, 0], [d + 1.4, -h * 0.34]]) }, 0.55)
  c.lineWidth = 0.8
  if (seed % 2) { line(c, [[-w * 0.42, -h * 0.44], [-w * 0.54, -h * 0.45]]); line(c, [[-w * 0.52, -h * 0.45], [-w * 0.52, -h * 0.4]]); shape(c, [[-w * 0.52 - 3.6, -h * 0.4], [-w * 0.52 + 3.6, -h * 0.39], [-w * 0.52 + 3.2, -h * 0.27], [-w * 0.52 - 3.4, -h * 0.28]]) } else { line(c, [[w * 0.42, -h * 0.42], [w * 0.52, -h * 0.43], [w * 0.52, -h * 0.39]]); shape(c, [[w * 0.52 - 1.5, -h * 0.39], [w * 0.52 + 1.5, -h * 0.39], [w * 0.52 + 1.9, -h * 0.31], [w * 0.52, -h * 0.29], [w * 0.52 - 1.9, -h * 0.31]]) }
  if (seed % 3 === 1) { const x = rr - 1; line(c, [[x, -h - top], [x, -h - top - 12]]); line(c, [[x - 4, -h - top - 8], [x + 4, -h - top - 8]]); shape(c, [[x - 4, -h - top - 12], [x + 1, -h - top - 13], [x + 2, -h - top - 16], [x + 4, -h - top - 12.6], [x, -h - top - 11]]) }
  // Barrels, wood and weeds at its foot
  for (let i = 0; i < 5; i++) { const x = (hash(seed * 9 + i) - 0.5) * w * 1.1; if (i < 2) { c.beginPath(); c.ellipse(x, -4, 3.4, 5, 0, 0, 7); c.fill() } else fern(c, x, 2, (hash(i + seed) - 0.5) * 1.6, 6 + 5 * hash(i), { seed: i }) }
}

// What a fire leaves of a house: a chimney, the ribs of its roof, broken walls
export function ruin(c, w, h, seed, { tone = WASH } = {}) {
  c.fillStyle = c.strokeStyle = tone
  c.lineCap = 'round'
  let n = seed * 23
  const rnd = () => hash(n++ * 1.63)
  // The wall, stone by stone along its broken edge
  const wall = [[-w / 2, 2]]
  let x = -w / 2
  while (x < w / 2) {
    const k = (x + w / 2) / w
    const high = h * (0.2 + 0.62 * Math.abs(Math.cos(k * 4.4 + seed)) ** 1.6 * (0.6 + 0.4 * hash(seed + Math.floor(k * 5)))) * (k < 0.03 || k > 0.97 ? 0.5 : 1)
    const step = 2 + rnd() * 3.6
    const y = -Math.round(high / 3) * 3 - rnd() * 1.1
    wall.push([x + 0.2, y], [x + step - 0.3, y + rnd() - 0.5])
    x += step
  }
  shape(c, [...wall, [w / 2, 2]])
  // The chimney still stands. They always do.
  const cx = w * (hash(seed + 2) < 0.5 ? -0.31 : 0.29)
  const stack = (s) => Array.from({ length: 15 }, (_, i) => [cx + s * (5.4 - i * 0.12 + (i % 2) * 0.5) + i * 0.14, 1 - i * h * 0.105])
  shape(c, [...stack(-1), [cx + 0.6, -h * 1.54], [cx + 2.4, -h * 1.42], ...stack(1).reverse()])
  cut(c, () => { c.lineWidth = 0.3; for (let i = 1; i < 14; i++) for (let j = 0; j < 3; j++) if (rnd() < 0.6) { const y = -i * h * 0.105; line(c, [[cx - 4 + j * 3, y], [cx - 1.6 + j * 3, y + 0.2]]) } }, 0.45)
  // Beams, burnt to points
  const beam = (a, b, wide) => limb(c, spline([a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 1], b], { fine: 9 }), (k) => wide * (1 - 0.65 * k ** 2) * (1 + 0.16 * Math.sin(k * 40 + a[0])))
  const mid = -cx * 0.35
  for (let i = 0; i < 5; i++) { const bx = mid + (i - 2) * w * 0.115; beam([bx - w * 0.05, -h * 0.3], [mid + (i - 2) * w * 0.05 + (rnd() - 0.5) * 5, -h * (1.02 + 0.28 * rnd())], 1.5) }
  beam([mid - w * 0.27, -h * 0.72], [mid + w * 0.27, -h * 0.86], 1.4)
  beam([mid + w * 0.3, -2], [mid + w * 0.12, -h * 0.98], 1.7)
  beam([mid - w * 0.36, 0], [mid - w * 0.02, -h * 0.55], 1.8)
  cut(c, () => {
    // A window that nobody looks out of, and gaps between the stones
    c.beginPath(); const wx = -cx * 0.8; c.moveTo(wx - 4, -h * 0.1); c.lineTo(wx - 4.2, -h * 0.3); c.quadraticCurveTo(wx, -h * 0.42, wx + 4, -h * 0.3); c.lineTo(wx + 4, -h * 0.1); c.fill()
    c.lineWidth = 0.35
    for (let i = 0; i < 46; i++) { const px = (rnd() - 0.5) * w * 0.92; const py = -rnd() * h * 0.34; line(c, [[px, py], [px + 2.8 + rnd() * 2, py + (rnd() - 0.5) * 0.6], [px + 3 + rnd() * 2, py - 2]]) }
  }, 0.5)
  for (let i = 0; i < 12; i++) { const px = (rnd() - 0.5) * w * 1.2; const r = 1.4 + rnd() * 3; shape(c, Array.from({ length: 7 }, (_, k) => [px + Math.cos((k / 7) * TAU) * r * (0.8 + 0.4 * rnd()), 1 + Math.sin((k / 7) * TAU) * r * 0.6])) }
  for (let i = 0; i < 6; i++) fern(c, (rnd() - 0.5) * w * 1.1, 2, (rnd() - 0.5) * 1.8, 7 + rnd() * 7, { seed: i })
}

// A cottage that gets up. up: 0 sitting to 1 standing, step: where it is in its stride
export function hut(c, t, { up = 1, step = 0 } = {}) {
  c.fillStyle = c.strokeStyle = INK
  c.lineCap = c.lineJoin = 'round'
  const rise = 44 * up + Math.sin(t * 1.3) * 1.6 * up
  const y = -rise
  if (up > 0.1) for (const side of [-1, 1]) {
    const go = step ? step + (side > 0 ? 0 : Math.PI) : 0
    const s = step ? Math.sin(go) * 15 : 0
    const lift = step ? Math.max(0, Math.cos(go)) * 12 : 0
    const hip = [side * 15, y + 2]
    const knee = [side * 15 - 13 + s * 0.4, y * 0.56 - lift * 0.4]
    const heel = [side * 15 + s - 1, -4 - lift]
    // A thigh in feathers
    const thigh = spline([[hip[0] - 9, hip[1] - 3], [knee[0] - 5.4, lerp(hip[1], knee[1], 0.55)], [knee[0] - 2.4, knee[1] + 1.4], [knee[0] + 2.6, knee[1] - 0.4], [lerp(hip[0], knee[0], 0.3) + 7.6, lerp(hip[1], knee[1], 0.5)], [hip[0] + 9, hip[1] - 3]], { closed: true })
    shape(c, thigh)
    fur(c, thigh, { long: (k, x, fy) => (fy > hip[1] + 1 ? 5 : 0), every: 1.5, lean: 0.2, droop: 0.9, seed: 4 + side })
    // Then only skin and scales
    limb(c, spline([knee, [lerp(knee[0], heel[0], 0.5) + 1, lerp(knee[1], heel[1], 0.5)], heel], { fine: 9 }), (k) => 2.5 - 0.7 * k + 0.24 * Math.sin(k * 38))
    c.beginPath(); c.arc(...knee, 3.1, 0, 7); c.fill()
    for (const [dx, dy, w] of [[17, 3, 1.7], [12, 5.6, 1.6], [-9, 4, 1.5], [6, 6, 1.4]]) {
      const [ex, ey] = [heel[0] + dx, heel[1] + dy - (step ? lift * 0.15 : 0)]
      const toe = spline([heel, [heel[0] + dx * 0.45, heel[1] + dy * 0.2 - 1.6], [ex, ey - 0.6]], { fine: 8 })
      limb(c, toe, (k) => w * (1 - 0.35 * k) + 0.3 * Math.sin(k * 16))
      limb(c, spline([[ex, ey - 0.9], [ex + Math.sign(dx) * 2.6, ey - 0.6], [ex + Math.sign(dx) * 4.4, ey + 1.8]]), (k) => 1.1 * (1 - k))
    }
    limb(c, spline([[heel[0] - 0.4, heel[1] - 4], [heel[0] - 5, heel[1] - 4.4], [heel[0] - 7, heel[1] - 1.6]]), (k) => 1.2 * (1 - k))
  }
  // The floor, with what hangs under it
  shape(c, [[-46, y + 6], [-45, y + 1.4], [45, y + 0.6], [46.4, y + 5.4]])
  for (let i = 0; i < 9; i++) { const x = -40 + i * 10; const l = 3 + 7 * hash(i + 3); limb(c, spline([[x, y + 5], [x + 1.4 * Math.sin(i), y + 5 + l * 0.6], [x + 2 * Math.sin(i * 2), y + 5 + l]]), (k) => 1.1 * (1 - k) + 0.15) }
  // Planks, none of them the same length
  const left = Array.from({ length: 11 }, (_, i) => [-36 - (i % 2) * 0.9 - 1.1 * hash(i), y + 3 - i * 3.9])
  const right = Array.from({ length: 11 }, (_, i) => [35 + (i % 2) * 0.9 + 1.1 * hash(i + 20), y + 3 - i * 4])
  shape(c, [...left, ...right.reverse()])
  // Thatch
  const eaves = spline([[-49, y - 27], [-40, y - 33], [-26, y - 49], [-16, y - 68], [-12, y - 86], [-4, y - 84.6], [2, y - 85], [10, y - 90], [16, y - 72], [27, y - 52], [40, y - 36], [50, y - 30], [40, y - 31], [20, y - 34], [0, y - 33], [-22, y - 32], [-40, y - 29]], { closed: true })
  shape(c, eaves)
  fur(c, eaves, { long: (k, x, fy) => (fy > y - 37 ? 5.4 : 2.6), every: 0.9, lean: 0.15, droop: 0.95, seed: 9 })
  cut(c, () => { c.lineWidth = 0.32; for (let i = 0; i < 70; i++) { const k = hash(i * 3); const yy = lerp(y - 82, y - 36, k); const half = lerp(9, 41, k ** 1.25); const x = (hash(i * 7) * 2 - 1) * half; line(c, [[x, yy], [x + x * 0.05, yy + 3.2 + 2.4 * hash(i)]]) } }, 0.32)
  // Antlers and a skull on the ridge, and a crooked chimney
  const bough = (x, yy, a, l, w, d) => { const [ex, ey] = [x + Math.sin(a) * l, yy - Math.cos(a) * l]; limb(c, spline([[x, yy], [lerp(x, ex, 0.5) + Math.cos(a) * 1.4, lerp(yy, ey, 0.5)], [ex, ey]]), (k) => w * (1 - 0.55 * k)); if (d) for (const turn of [-0.55, 0.35]) bough(ex, ey, a + turn, l * 0.66, w * 0.5, d - 1) }
  bough(-8, y - 84, -0.7, 10, 1.4, 3)
  bough(-4, y - 84, 0.45, 10, 1.4, 3)
  const pipe = Array.from({ length: 10 }, (_, i) => [18 + i * 0.45 + 0.7 * Math.sin(i), y - 56 - i * 4.4])
  shape(c, [...pipe.map(([x, yy], i) => [x - 4 - (i % 2) * 0.6, yy]), ...pipe.map(([x, yy], i) => [x + 4.4 + (i % 2) * 0.5, yy]).reverse()])
  c.fillRect(16.6, y - 98.4, 12.6, 2.8)
  c.fillRect(19, y - 101, 7.4, 3)
  // Windows with light in them, and the door
  pane(c, -20, y - 11, 9.6, 12, { arch: true, shutters: 1.6 })
  pane(c, 22, y - 11, 9.6, 12, { arch: true, shutters: 1.2 })
  cut(c, () => { c.lineWidth = 0.6; line(c, spline([[-5.4, y + 1], [-5.4, y - 19], [-3.6, y - 24], [1, y - 26], [5.6, y - 24], [7.4, y - 19], [7.4, y + 1]])); for (const x of [-2.2, 1, 4.2]) line(c, [[x, y + 1], [x, y - 24]]); c.beginPath(); c.arc(5.2, y - 11, 0.9, 0, 7); c.fill(); c.beginPath(); c.ellipse(1, y - 17, 1.7, 2.2, 0, 0, 7); c.fill() }, 0.65)
  cut(c, () => { c.lineWidth = 0.3; for (let i = 1; i < 9; i++) for (const s of [-1, 1]) line(c, [[s * 34, y - i * 3.9 + 3], [s * (29.5 - 2 * hash(i)), y - i * 3.9 + 3.1]]) }, 0.4)
  // Charms on strings: bones, feathers, a small lantern
  for (let i = 0; i < 6; i++) { const x = [-45, -41, -31, 31, 40, 46][i]; const l = 6 + 7 * hash(i * 5) + Math.sin(t * 1.1 + i) * 0.5; c.lineWidth = 0.35; const yy = y - 28; line(c, [[x, yy], [x + Math.sin(t * 0.9 + i) * 0.7, yy + l]]); if (i % 3 === 0) { c.beginPath(); c.ellipse(x, yy + l + 1.6, 1.7, 2.1, 0, 0, 7); c.fill(); c.fillRect(x - 1, yy + l + 2.6, 2, 2) } else if (i % 3 === 1) shape(c, [[x, yy + l], [x + 1.6, yy + l + 3.4], [x + 0.3, yy + l + 8], [x - 1.4, yy + l + 3.4]]); else { c.fillRect(x - 3, yy + l, 6, 0.9); for (const d of [-3, 2.4]) { c.beginPath(); c.arc(x + d + 0.3, yy + l + 0.5, 1, 0, 7); c.fill() } } }
}

// ── More of the world ────────────────────────────────────────────────────────

// A tent of hides on poles, held down by ropes
export function tent(c, w, h, { tone = WASH, seed = Math.round(w + h) } = {}) {
  c.fillStyle = c.strokeStyle = tone
  c.lineCap = 'round'
  const side = (s) => spline([[s * w * 0.03, -h], [s * w * 0.15, -h * 0.66], [s * w * 0.33, -h * 0.27], [s * w * 0.5, -h * 0.02]], { fine: 9 })
  const [l, r] = [side(-1), side(1)]
  // Poles that cross above it
  for (const [x, lean] of [[-0.02, 0.09], [0.02, -0.1], [0, 0.015]]) limb(c, [[w * x, -h * 0.86], [w * (x + lean), -h * 1.17 - 4 * hash(seed + x * 99)]], (k) => 1.5 - 0.8 * k)
  const hem = []
  for (let i = 0; i <= 26; i++) { const k = i / 26; hem.push([lerp(r.at(-1)[0], l.at(-1)[0], k), (i % 2 ? 2.6 : 0.4) + 1.4 * hash(seed + i)]) }
  shape(c, [...l, ...hem.reverse(), ...[...r].reverse()])
  // Ropes and pegs
  c.lineWidth = 0.55
  for (const s of [-1, 1]) for (const [k, out] of [[0.55, 0.66], [0.75, 0.6]]) { const p = (s < 0 ? l : r)[Math.floor(k * (l.length - 1))]; line(c, spline([p, [(p[0] + s * w * out) / 2, p[1] * 0.42], [s * w * out, 1]])); limb(c, [[s * w * out - s, -4], [s * w * out + s, 2.6]], () => 0.8) }
  // Its seams, patches, and the way in
  cut(c, () => {
    c.lineWidth = 0.6
    for (const x of [-0.31, -0.17, 0.2, 0.33]) line(c, spline([[w * x * 0.12, -h * 0.94], [w * x * 0.6, -h * 0.46], [w * x, -1]]))
    c.lineWidth = 0.4
    for (const [x, y] of [[-0.24, 0.24], [0.26, 0.3], [-0.12, 0.55]]) { const p = [[-4.6, -4], [4, -4.8], [5, 3.6], [-3.8, 4.4]].map(([a, b]) => [w * x + a, -h * y + b]); line(c, [...p, p[0]]); for (let i = 0; i < 4; i++) for (const u of [0.25, 0.6]) { const [a, b] = [p[i], p[(i + 1) % 4]]; const [px, py] = [lerp(a[0], b[0], u), lerp(a[1], b[1], u)]; line(c, [[px - 0.9, py - 0.9], [px + 0.9, py + 0.9]]) } }
    for (const [k, n] of [[0.36, 7], [0.42, 7]]) for (let i = 0; i < n * 2; i++) { const x = lerp(-w * 0.27, w * 0.27, i / (n * 2 - 1)) * (0.8 + k * 0.5); line(c, [[x - 1.7, -h * k + 2], [x, -h * k - 1.4], [x + 1.7, -h * k + 2]]) }
  }, 0.4)
  cut(c, () => shape(c, spline([[w * 0.012, -h * 0.56], [w * 0.05, -h * 0.28], [w * 0.1, 1], [-w * 0.085, 1], [-w * 0.03, -h * 0.26]], { closed: true, fine: 6 })), 0.55)
  shape(c, spline([[w * 0.012, -h * 0.57], [w * 0.08, -h * 0.3], [w * 0.17, -h * 0.05], [w * 0.11, 1], [w * 0.07, -h * 0.2]], { closed: true, fine: 6 }))
}

// A tower in the desert: onion dome or battlements, balconies, windows like keyholes
export function domes(c, w, h, seed, { tone = WASH } = {}) {
  c.fillStyle = c.strokeStyle = tone
  c.lineCap = 'round'
  shape(c, [[-w * 0.52, 2], [-w * 0.485, -h * 0.4], [-w * 0.47, -h], [w * 0.47, -h], [w * 0.485, -h * 0.4], [w * 0.52, 2]])
  // Ledges
  for (const [y, out] of [[h, 0.57], [h * 0.62, 0.54], [h * 0.12, 0.57]]) { shape(c, [[-w * out, -y - 1.6], [w * out, -y - 1.6], [w * (out - 0.05), -y + 2.6], [-w * (out - 0.05), -y + 2.6]]); for (let i = 0; i < 9; i++) { const x = lerp(-w * (out - 0.08), w * (out - 0.08), i / 8); shape(c, [[x - 1.2, -y + 2], [x, -y + 5.4], [x + 1.2, -y + 2]]) } }
  if (seed % 3) {
    const dome = (x, y, r) => {
      const half = (s) => spline([[x + s * r * 0.8, y], [x + s * r * 1.06, y - r * 0.5], [x + s * r * 0.86, y - r * 1.06], [x + s * r * 0.34, y - r * 1.5], [x + s * r * 0.07, y - r * 1.95]], { fine: 8 })
      shape(c, [...half(-1), ...half(1).reverse()])
      limb(c, [[x, y - r * 1.8], [x, y - r * 2.5]], (k) => 0.9 - 0.4 * k)
      for (const [d, s] of [[1.98, 0.09], [2.2, 0.065]]) { c.beginPath(); c.arc(x, y - r * d, r * s + 0.4, 0, 7); c.fill() }
      c.lineWidth = Math.max(0.6, r * 0.05); c.beginPath(); c.arc(x, y - r * 2.6, r * 0.13 + 0.8, -0.9, 3.9); c.stroke()
      cut(c, () => { c.lineWidth = 0.5; for (const s of [-0.62, -0.32, 0, 0.32, 0.62]) line(c, spline([[x + s * r * 0.8, y - 1], [x + s * r * 1.05, y - r * 0.6], [x + s * r * 0.62, y - r * 1.2], [x + s * r * 0.08, y - r * 1.7]])) }, 0.4)
    }
    dome(0, -h - 1, w * 0.5)
    for (const s of [-1, 1]) if (hash(seed + s) < 0.7) { c.fillRect(s * w * 0.56 - 2.4, -h * 0.74, 4.8, h * 0.13); dome(s * w * 0.56, -h * 0.74, 3.6) }
  } else for (let i = 0; i < 6; i++) { const x = lerp(-w * 0.5, w * 0.5 - w * 0.12, i / 5); shape(c, [[x, -h], [x, -h - 7], [x + w * 0.06, -h - 9.6], [x + w * 0.12, -h - 7], [x + w * 0.12, -h]]) }
  // Keyhole windows with lattice, light behind some
  for (let y = 0.2; y < 0.95; y += 0.21) for (const x of w > 34 ? [-0.29, 0, 0.29] : [-0.22, 0.22]) {
    if (hash(seed * 3 + y * 40 + x * 9) < 0.3) continue
    const [px, py] = [x * w, -h * y]
    cut(c, () => { shape(c, spline([[px - 1.9, py], [px - 2, py - 5], [px - 3, py - 7.6], [px, py - 11.6], [px + 3, py - 7.6], [px + 2, py - 5], [px + 1.9, py]], { fine: 5 })) }, 0.75)
    c.lineWidth = 0.4; line(c, [[px, py], [px, py - 11]]); for (const d of [3, 6]) line(c, [[px - 3, py - d], [px + 3, py - d]])
  }
  cut(c, () => { c.lineWidth = 0.4; for (let i = 0; i < 22; i++) { const x = (hash(seed + i) - 0.5) * w * 0.86; const y = -h * hash(seed * 3 + i); line(c, [[x, y], [x + 4, y + 0.2], [x + 4.2, y - 2.4]]) } }, 0.3)
  const dust = c.createLinearGradient(0, -h * 0.4, 0, 0)
  dust.addColorStop(0, 'rgba(0,0,0,0)'); dust.addColorStop(1, 'rgba(0,0,0,.5)')
  cut(c, () => { c.fillStyle = dust; c.fillRect(-w * 1.2, -h * 0.4, w * 2.4, h * 0.4 + 6) })
}

// A line that breaks like stone does, between points
function crag(points, rough, seed) {
  let n = seed * 13
  for (let round = 0; round < 6; round++) {
    const next = []
    for (let i = 0; i < points.length - 1; i++) {
      const [a, b] = [points[i], points[i + 1]]
      const d = Math.hypot(b[0] - a[0], b[1] - a[1])
      next.push(a)
      if (d < 2.2) continue
      const off = (hash(n++) - 0.5) * d * rough
      next.push([(a[0] + b[0]) / 2 - ((b[1] - a[1]) / d) * off, (a[1] + b[1]) / 2 + ((b[0] - a[0]) / d) * off])
    }
    next.push(points.at(-1))
    points = next
  }
  return points
}
// Cliffs: pillars of rock behind each other, with cracks and a bush here and there
export function rocks(c, w, h, seed, tone = WASH) {
  c.lineCap = 'round'
  let n = seed * 29
  const rnd = () => hash(n++ * 1.73)
  for (const [deep, much] of [[0.45, 1], [0.8, 0.82], [1, 0.62]]) {
    c.fillStyle = c.strokeStyle = tone
    c.globalAlpha = deep
    const top = [[-w * 0.54, 3]]
    const count = 5 + Math.round(rnd() * 2)
    for (let i = 0; i < count; i++) { const k = (i + 0.2 + rnd() * 0.6) / count; const y = -h * much * (0.42 + 0.58 * rnd()) * Math.sin(Math.PI * (0.1 + 0.8 * k)) ** 0.5; const x = (k - 0.5) * w; const half = (w / count) * (0.16 + 0.24 * rnd()); top.push([x - half, y * 0.9], [x, y], [x + half, y * (0.84 + 0.12 * rnd())]) }
    top.push([w * 0.54, 3])
    const edge = crag(top, 0.34, seed + deep * 10)
    shape(c, edge)
    cut(c, () => { c.lineWidth = 0.5; for (let i = 0; i < 16; i++) { const p = edge[Math.floor((0.08 + 0.84 * rnd()) * edge.length)]; line(c, crag([[p[0] + rnd() * 3, p[1] + 3], [p[0] + (rnd() - 0.5) * 12, p[1] * (0.45 + 0.4 * rnd())]], 0.4, n)) } }, 0.4)
    if (deep === 1) for (let i = 0; i < 4; i++) { const p = edge[Math.floor((0.15 + 0.7 * rnd()) * edge.length)]; for (let k = 0; k < 5; k++) limb(c, spline([p, [p[0] + (k - 2) * 1.4, p[1] - 3], [p[0] + (k - 2) * 3, p[1] - 4 - 4 * rnd()]]), (u) => 0.55 * (1 - u) + 0.1) }
  }
  c.globalAlpha = 1
  const mist = c.createLinearGradient(0, -h * 0.35, 0, 0)
  mist.addColorStop(0, 'rgba(0,0,0,0)'); mist.addColorStop(1, 'rgba(0,0,0,.45)')
  cut(c, () => { c.fillStyle = mist; c.fillRect(-w, -h * 0.35, w * 2, h * 0.35 + 6) })
}

// Under the ground: a hole in the dark, with teeth of stone above and below
export function cave(c, w, h, seed) {
  c.fillStyle = '#2a1c12'
  const mouth = [[-w * 0.5, 6]]
  for (let i = 1; i < 12; i++) { const a = Math.PI * (1 - i / 12); const r = 1 + (hash(seed + i) - 0.5) * 0.16; mouth.push([Math.cos(a) * w * 0.5 * r, -Math.sin(a) * h * r]) }
  mouth.push([w * 0.5, 6])
  const edge = crag(mouth, 0.3, seed)
  c.beginPath()
  c.rect(-w, -h * 1.5, w * 2, h * 1.5 + 6)
  edge.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)))
  c.closePath()
  c.fill('evenodd')
  for (let i = 0; i < 34; i++) {
    const [x, y] = edge[Math.floor((0.12 + 0.76 * hash(seed * 7 + i)) * edge.length)]
    const long = h * (0.05 + 0.2 * hash(seed + i * 3) ** 2)
    limb(c, spline([[x, y - 3], [x + hash(i) * 2 - 1, y + long * 0.5], [x + hash(i * 5) * 2 - 1, y + long]], { fine: 6 }), (k) => (2.4 + 4 * hash(i * 9)) * (1 - k) ** 1.5 + 0.2 * Math.sin(k * 40) * (1 - k))
  }
  for (let i = 0; i < 12; i++) { const s = i % 2 ? 1 : -1; const x = s * w * (0.5 - 0.17 * hash(seed + i * 11)); const long = h * (0.05 + 0.13 * hash(i + seed)); limb(c, spline([[x, 7], [x + 1, 6 - long * 0.5], [x + hash(i) * 2, 6 - long]], { fine: 6 }), (k) => (3 + 4 * hash(i * 3)) * (1 - k) ** 1.4) }
  c.strokeStyle = LIGHT
  c.lineCap = 'round'
  cut(c, () => { c.lineWidth = 0.7; for (let i = 0; i < 40; i++) { const [x, y] = edge[Math.floor(hash(seed + i * 13) * edge.length)]; const out = 1.04 + 0.26 * hash(i * 17); line(c, crag([[x * 1.02, y * 1.02 - 3], [x * out, y * out - 5]], 0.5, i + seed)) } }, 0.3)
  // Out towards the dark the edge of the drawing must not show
  cut(c, () => {
    for (const side of [-1, 1]) {
      const away = c.createLinearGradient(side * w * 0.62, 0, side * w, 0)
      away.addColorStop(0, 'rgba(0, 0, 0, 0)'); away.addColorStop(1, 'rgba(0, 0, 0, 1)')
      c.fillStyle = away
      c.fillRect(side > 0 ? w * 0.62 : -w - 2, -h * 1.5 - 2, w * 0.38 + 4, h * 1.5 + 12)
    }
    const above = c.createLinearGradient(0, -h * 1.1, 0, -h * 1.5)
    above.addColorStop(0, 'rgba(0, 0, 0, 0)'); above.addColorStop(1, 'rgba(0, 0, 0, 1)')
    c.fillStyle = above
    c.fillRect(-w - 2, -h * 1.5 - 2, w * 2 + 4, h * 0.4 + 2)
  })
}

// Books, jars and skulls. Nobody has put them back in order.
export function bookshelf(c, w, h, seed) {
  c.fillStyle = c.strokeStyle = WASH
  let n = seed * 41
  const rnd = () => hash(n++ * 1.29)
  shape(c, [[-w * 0.5, 2], [-w * 0.5, -h], [-w * 0.54, -h - 3], [-w * 0.46, -h - 6], [0, -h - 9], [w * 0.46, -h - 6], [w * 0.54, -h - 3], [w * 0.5, -h], [w * 0.5, 2]])
  const rows = Math.round(h / 18)
  for (let r = 0; r < rows; r++) {
    const [top, floor] = [-h + (r * h) / rows + 2, -h + ((r + 1) * h) / rows - 1]
    cut(c, () => c.fillRect(-w * 0.46, top, w * 0.92, floor - top), 0.62)
    let x = -w * 0.46
    while (x < w * 0.45) {
      const kind = rnd()
      const high = (floor - top) * (0.6 + 0.32 * rnd())
      const wide = Math.min(1.6 + 2.4 * rnd(), w * 0.46 - x)
      if (kind < 0.08) x += 3
      else if (kind < 0.13) { c.beginPath(); c.arc(x + 3.4, floor - 3.8, 3.3, 0, 7); c.fill(); c.fillRect(x + 1.6, floor - 2, 3.6, 2); x += 7.4 }
      else if (kind < 0.19) { shape(c, spline([[x + 0.6, floor], [x, floor - 5], [x + 1.8, floor - 8], [x + 1.8, floor - 10.6], [x + 4.2, floor - 10.6], [x + 4.2, floor - 8], [x + 6, floor - 5], [x + 5.4, floor]], { fine: 4 })); x += 6.8 }
      else if (kind < 0.27 && wide > 1) { c.save(); c.translate(x, floor); c.rotate(0.24); c.fillRect(0, -high, wide, high); c.restore(); x += wide + high * 0.22 }
      else { c.fillRect(x, floor - high, wide - 0.35, high); cut(c, () => c.fillRect(x + 0.4, floor - high * 0.8, Math.max(0.3, wide - 1.2), 0.5), 0.4); x += wide }
    }
  }
}

// A camel on the road. gait: where it is in its stride
export function camel(c, t, gait) {
  c.fillStyle = c.strokeStyle = INK
  c.lineCap = 'round'
  const bob = Math.sin(gait * 2) * 0.9
  const leg = (x, phase, back) => {
    const a = Math.sin(gait + phase) * 9
    const lift = Math.max(0, Math.cos(gait + phase)) * 5
    const knee = [x + a * 0.45 + (back ? -3 : 1.4), -21 - lift * 0.4]
    const foot = [x + a, -2.4 - lift]
    limb(c, spline([[x, -42 + bob], [x + (back ? -3 : 0.6), -32 + bob], knee, [lerp(knee[0], foot[0], 0.5) + (back ? 1 : -0.4), -11 - lift * 0.8], foot], { fine: 6 }), (k) => (k < 0.45 ? lerp(back ? 6.4 : 4.8, 2.5, k / 0.45) : 2.2 - 0.6 * Math.sin((k - 0.45) * 3)) + (Math.abs(k - 0.48) < 0.06 ? 0.7 : 0))
    shape(c, spline([[foot[0] - 2.4, foot[1] + 2.4], [foot[0] - 1.6, foot[1] - 0.6], [foot[0] + 1.6, foot[1] - 0.8], [foot[0] + 4.6, foot[1] + 1.4], [foot[0] + 4.4, foot[1] + 2.6]], { closed: true, fine: 4 }))
  }
  leg(-19, Math.PI, true); leg(18, 0.4, false)
  limb(c, spline([[-28, -46 + bob], [-33, -40], [-34, -30 + Math.sin(t * 2) * 1.4], [-32.6, -25]]), (k) => 1.5 - 0.7 * k); fur(c, spline([[-34, -28], [-35, -23], [-32.6, -20], [-31, -25]], { closed: true }), { long: 2.6, every: 0.6, lean: 0.2, droop: 0.9 })
  const body = spline([[-29, -46], [-27, -54], [-18, -57], [-10, -64], [-2, -74], [6, -72], [12, -60], [20, -56], [27, -52], [30, -44], [24, -37], [10, -35], [-8, -36.4], [-22, -37]].map(([x, y]) => [x, y + bob]), { closed: true })
  shape(c, body)
  fur(c, body, { long: (k, x, y) => (y < -60 ? 2.6 : y > -39 ? 1.8 : 0.7), every: 0.7, lean: 0.7, droop: 0.4, seed: 5 })
  // The neck dips before it rises
  const n = Math.sin(gait * 2 + 0.6) * 1.2
  const neck = spline([[24, -47 + bob], [33, -42 + bob], [41, -46 + n], [46, -56 + n], [48.6, -66 + n], [51, -72 + n]], { fine: 8 })
  limb(c, neck, (k) => 7.4 - 4 * k ** 0.7)
  fur(c, spline([[27, -39], [36, -35], [43, -42], [46, -52], [40, -46], [32, -44]].map(([x, y]) => [x, y + n]), { closed: true }), { long: 3, every: 0.7, lean: 0.3, droop: 0.9, seed: 7 })
  shape(c, spline([[46, -68], [46.4, -74], [50, -77.4], [54.6, -76.6], [58.6, -73.4], [63.6, -71.6], [66.6, -69.4], [66.4, -66.8], [63, -65.6], [65, -63.8], [62.6, -62], [57, -63.4], [51, -64.6]].map(([x, y]) => [x, y + n]), { closed: true, fine: 6 }))
  shape(c, spline([[49, -75.4], [46.4, -79.6], [48.6, -81.4], [51.4, -76.6]].map(([x, y]) => [x, y + n]), { closed: true, fine: 4 }))
  cut(c, () => { c.beginPath(); c.ellipse(56, -72.4 + n, 0.9, 0.6, 0.3, 0, 7); c.fill(); c.lineWidth = 0.4; line(c, spline([[58, -66 + n], [62, -66.4 + n], [65, -66.8 + n]])) }, 0.8)
  // Saddle, bags and tassels
  shape(c, spline([[-15, -58], [-13, -66], [-4, -76.4], [7, -75], [15, -61], [14, -44], [9, -39], [-9, -39], [-15, -46]].map(([x, y]) => [x, y + bob]), { closed: true, fine: 6 }))
  for (let i = 0; i < 9; i++) { const x = -14 + i * 3.4; const s = Math.sin(t * 2.4 + i) * 0.6; limb(c, [[x, -40 + bob], [x + s, -34 + bob]], (k) => 0.5 + 0.7 * k) }
  shape(c, spline([[-20, -56], [-12, -58], [-10, -48], [-13, -42], [-20, -43]].map(([x, y]) => [x, y + bob]), { closed: true, fine: 5 }))
  cut(c, () => { c.lineWidth = 0.55; for (const y of [-60, -54, -48]) for (let i = 0; i < 7; i++) line(c, [[-9 + i * 3.2, y + 2 + bob], [-7.4 + i * 3.2, y - 1 + bob], [-5.8 + i * 3.2, y + 2 + bob]]); line(c, spline([[-12, -63 + bob], [0, -61 + bob], [12, -62 + bob]])); line(c, spline([[-13, -44 + bob], [0, -42.6 + bob], [13, -44 + bob]])) }, 0.5)
  c.lineWidth = 0.5
  line(c, spline([[60, -66 + n], [46, -50 + n], [14, -56 + bob]]))
  leg(-14, 0, true); leg(23, Math.PI + 0.4, false)
}

// A flower with torn petals. open: 0 to 1
export function blossom(c, size, open, t, seed) {
  if (open <= 0) return
  c.fillStyle = INK
  for (const [n, far, wide] of [[7, 1, 0.42], [6, 0.68, 0.36], [5, 0.4, 0.26]]) for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU + seed + far * 2 + 0.05 * Math.sin(t + i)
    const l = size * far * (0.35 + 0.65 * open) * (0.88 + 0.24 * hash(seed + i * 3 + far))
    const w = size * wide * (0.25 + 0.75 * open)
    const at = (u, v) => [Math.cos(a) * u - Math.sin(a) * v, Math.sin(a) * u + Math.cos(a) * v]
    c.globalAlpha = 0.72
    shape(c, spline([at(0, 0), at(l * 0.4, -w * 0.72), at(l * 0.82, -w * 0.8), at(l * 1.02, -w * 0.3), at(l * 0.93, 0), at(l * 1.04, w * 0.34), at(l * 0.8, w * 0.82), at(l * 0.38, w * 0.68)], { closed: true, fine: 5 }))
    c.strokeStyle = LIGHT
    cut(c, () => { c.lineWidth = size * 0.018; for (const v of [-0.3, 0, 0.3]) line(c, [at(l * 0.25, w * v * 0.5), at(l * 0.8, w * v)]) }, 0.4)
  }
  c.globalAlpha = 1
  c.beginPath(); c.arc(0, 0, size * 0.13, 0, 7); c.fill()
  for (let i = 0; i < 7; i++) { const a = i * 0.9 + seed; const l = size * 0.34 * open; limb(c, [[0, 0], [Math.cos(a) * l, Math.sin(a) * l]], () => size * 0.012 + 0.1); c.beginPath(); c.arc(Math.cos(a) * l, Math.sin(a) * l, size * 0.03, 0, 7); c.fill() }
}

// ── Stone, bone and letters ──────────────────────────────────────────────────

// A wall of stones within an outline. row: how high they are. open: how much light gets
// through between them.
export function stones(c, outline, { row = 7, seed = 1, tone = INK, open = 0.5 } = {}) {
  const [xs, ys] = [0, 1].map((n) => outline.map((p) => p[n]))
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)]
  c.fillStyle = tone
  const edge = crag([...outline, outline[0]], 0.05, seed)
  shape(c, edge)
  c.save(); c.beginPath(); edge.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.clip()
  c.lineCap = 'round'
  cut(c, () => {
    let n = seed * 31
    for (let y = y1 - row, i = 0; y > y0 - row; y -= row * (0.86 + 0.3 * hash(n++)), i++) {
      c.lineWidth = 0.42
      line(c, spline(Array.from({ length: 9 }, (_, k) => [lerp(x0, x1, k / 8), y + (hash(n++) - 0.5) * 1.1]), { fine: 4 }))
      for (let x = x0 + row * (i % 2 ? 0.8 : 1.7); x < x1; x += row * (1.3 + 1.1 * hash(n++))) if (hash(n++) > 0.1) line(c, [[x, y + 0.5], [x + (hash(n++) - 0.5) * 0.9, y + row - 0.6]])
    }
    // Some are cracked
    c.lineWidth = 0.32
    for (let i = 0; i < 7; i++) { const [x, y] = [lerp(x0, x1, hash(n++)), lerp(y0, y1, hash(n++))]; line(c, crag([[x, y], [x + (hash(n++) - 0.5) * 16, y + 8 + 14 * hash(n++)]], 0.45, n)) }
  }, open)
  c.restore()
}
// Along an arch, or a pointed one: the line through the middle of its stones
const archLine = (w, h, pointed) => { const out = [[-w / 2, 2]]; const spring = -h * (pointed ? 0.56 : 1) + (pointed ? 0 : w / 2); for (let i = 1; i < 8; i++) out.push([-w / 2, spring * (i / 8)]); const n = 72; for (let i = 0; i <= n; i++) { const k = i / n; if (pointed) { const u = k < 0.5 ? k * 2 : 2 - k * 2; const x = -w / 2 * (1 - (1 - Math.cos(u * Math.PI / 2)) ** 0.9); out.push([k < 0.5 ? x : -x, spring - (h + spring) * Math.sin(u * Math.PI / 2) ** 0.92]) } else { const a = Math.PI * (1 - k); out.push([Math.cos(a) * w / 2, spring - Math.sin(a) * w / 2]) } } for (let i = 7; i >= 0; i--) out.push([w / 2, i ? spring * (i / 8) : 2]); return out }
// A gate of cut stones, open. pointed: as in a church.
export function gateway(c, w, h, { thick = 10, seed = 1, tone = INK, pointed = false } = {}) {
  c.fillStyle = tone
  c.lineCap = 'round'
  const way = archLine(w, h, pointed)
  limb(c, way, (k) => (thick / 2) * (1 + 0.05 * Math.sin(k * 90 + seed)))
  cut(c, () => {
    c.lineWidth = 0.5
    let far = 0
    for (let i = 1; i < way.length; i++) { const [[ax, ay], [x, y]] = [way[i - 1], way[i]]; const d = Math.hypot(x - ax, y - ay) || 1; far += d; if (far > thick * 0.75) { far = 0; const [nx, ny] = [-(y - ay) / d, (x - ax) / d]; line(c, [[x + nx * thick * 0.46, y + ny * thick * 0.46], [x - nx * thick * 0.42, y - ny * thick * 0.42]]) } }
    c.lineWidth = 0.4; line(c, archLine(w - thick * 0.44, h - thick * 0.22, pointed))
  }, 0.5)
  // Feet, and a stone at the top that holds it all
  for (const s of [-1, 1]) for (const [y, more] of [[0, 1.5], [-4, 1.24], [-h * 0.5, 1.2]]) shape(c, soften([[s * w / 2 - thick * more / 2, y + 2], [s * w / 2 - thick * more / 2, y - 2.6], [s * w / 2 + thick * more / 2, y - 2.6], [s * w / 2 + thick * more / 2, y + 2]], 1))
  shape(c, soften([[-thick * 0.34, -h + thick * 0.7], [-thick * 0.52, -h - thick * 0.72], [thick * 0.52, -h - thick * 0.72], [thick * 0.34, -h + thick * 0.7]], 1))
}
// A door that has been shut for a long time. planks: of wood, otherwise of stone.
export function portal(c, w, h, { seed = 1, tone = INK, pointed = false, planks = false } = {}) {
  c.fillStyle = tone
  c.lineCap = 'round'
  const outline = archLine(w, h, pointed)
  shape(c, crag([...outline, outline[0]], 0.03, seed))
  c.save(); c.beginPath(); outline.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.clip()
  cut(c, () => {
    c.lineWidth = 0.6
    line(c, archLine(w * 0.86, h * 0.94, pointed))
    line(c, [[0, 0], [0.4, -h * 0.5], [0, -h]])
    if (planks) {
      c.lineWidth = 0.42
      for (let i = -3; i <= 3; i++) if (i) line(c, spline([[i * w * 0.115, 0], [i * w * 0.115 + hash(seed + i) - 0.5, -h * 0.5], [i * w * 0.115, -h]]))
      for (const y of [0.2, 0.62]) { c.lineWidth = 0.7; for (const d of [0, 6]) line(c, [[-w * 0.42, -h * y - d], [w * 0.42, -h * y - d]]); for (let i = -4; i <= 4; i++) { c.beginPath(); c.arc(i * w * 0.09, -h * y - 3, 0.8, 0, 7); c.fill() } }
    } else {
      // Carved: rings within rings, and signs nobody reads any more
      const y = -h * 0.62
      for (const q of [0.3, 0.255, 0.12]) { c.beginPath(); c.arc(0, y, w * q, 0, 7); c.stroke() }
      for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU; const [x0, x1] = [w * 0.15, w * (0.2 + 0.04 * hash(seed + i))]; line(c, [[Math.cos(a) * x0, y + Math.sin(a) * x0], [Math.cos(a + 0.1) * x1, y + Math.sin(a + 0.1) * x1]]) }
      c.lineWidth = 0.5
      for (const s of [-1, 1]) for (let i = 0; i < 7; i++) { const [x, v] = [s * w * (0.12 + 0.09 * (i % 3)), -h * (0.1 + 0.075 * Math.floor(i / 3))]; const k = hash(seed * 3 + i + s); line(c, [[x - 2, v], [x + (k - 0.5) * 3, v - 4], [x + 2, v - 1 - 3 * k]]); if (k > 0.5) line(c, [[x, v - 4], [x + 1, v + 1]]) }
      c.lineWidth = 0.35; for (let i = 0; i < 6; i++) { const x = (hash(seed + i * 5) - 0.5) * w; line(c, crag([[x, -h * hash(seed + i)], [x + (hash(i) - 0.5) * 20, -h * hash(seed + i) + 24]], 0.4, seed + i)) }
    }
  }, 0.5)
  c.restore()
  for (const s of [-1, 1]) { c.strokeStyle = tone; if (planks) { cut(c, () => { c.lineWidth = 0.8; c.beginPath(); c.arc(s * w * 0.075, -h * 0.4, 2.6, 0, 7); c.stroke() }, 0.8) } }
}
// Seen from the front. size: about half of it. eyes: whether light comes through them.
export function skull(c, size, { tone = INK, seed = 1 } = {}) {
  c.save(); c.scale(size, size)
  c.fillStyle = c.strokeStyle = tone
  c.lineCap = c.lineJoin = 'round'
  const half = [[0, -1.16], [0.36, -1.13], [0.68, -0.96], [0.85, -0.66], [0.86, -0.36], [0.77, -0.16], [0.79, 0], [0.76, 0.14], [0.64, 0.24], [0.55, 0.32], [0.5, 0.46], [0.45, 0.56], [0.34, 0.6], [0, 0.61]]
  shape(c, spline([...half, ...half.slice(1, -1).reverse().map(([x, y]) => [-x * 0.98, y + 0.01])], { closed: true, fine: 6 }))
  // The jaw, a little loose
  shape(c, spline([[-0.66, 0.24], [-0.6, 0.62], [-0.44, 0.92], [-0.22, 1.05], [0, 1.08], [0.22, 1.05], [0.44, 0.92], [0.6, 0.62], [0.66, 0.24], [0.55, 0.3], [0.47, 0.66], [0.3, 0.77], [0, 0.8], [-0.3, 0.77], [-0.47, 0.66], [-0.55, 0.3]], { closed: true, fine: 5 }))
  for (let i = -4; i <= 4; i++) { const x = i * 0.088; shape(c, spline([[x - 0.036, 0.56], [x - 0.04, 0.67], [x, 0.7], [x + 0.04, 0.67], [x + 0.036, 0.56]], { closed: true, fine: 3 })); shape(c, spline([[x - 0.034, 0.84], [x - 0.036, 0.735], [x, 0.71], [x + 0.036, 0.735], [x + 0.034, 0.84]], { closed: true, fine: 3 })) }
  cut(c, () => {
    for (const s of [-1, 1]) shape(c, spline([[s * 0.13, -0.2], [s * 0.2, -0.36], [s * 0.4, -0.42], [s * 0.6, -0.33], [s * 0.64, -0.13], [s * 0.54, 0.05], [s * 0.34, 0.09], [s * 0.18, 0]], { closed: true, fine: 6 }))
    for (const s of [-1, 1]) shape(c, spline([[s * 0.015, 0.12], [s * 0.07, 0.16], [s * 0.14, 0.33], [s * 0.1, 0.38], [s * 0.03, 0.33]], { closed: true, fine: 5 }))
  })
  cut(c, () => {
    c.lineWidth = 0.018
    line(c, crag([[-0.1, -1.14], [0.02, -0.9], [-0.05, -0.68]], 0.5, seed)); line(c, crag([[0.5, -1.02], [0.42, -0.8], [0.52, -0.62]], 0.5, seed + 2))
    for (const s of [-1, 1]) { line(c, spline([[s * 0.8, -0.42], [s * 0.7, -0.3], [s * 0.72, -0.12]])); line(c, spline([[s * 0.6, 0.18], [s * 0.42, 0.24], [s * 0.34, 0.42]])); line(c, spline([[s * 0.16, -0.46], [s * 0.36, -0.53], [s * 0.6, -0.45]])) }
  }, 0.6)
  c.restore()
}
// A letter with a seal, from behind
export function letter(c, w, h) {
  c.fillStyle = INK
  shape(c, crag([[-w / 2, -h / 2], [w / 2, -h / 2 + 0.6], [w / 2 - 0.5, h / 2], [-w / 2 + 0.3, h / 2 - 0.4], [-w / 2, -h / 2]], 0.03, 3))
  c.lineCap = 'round'
  cut(c, () => { c.lineWidth = 0.7; line(c, spline([[-w / 2 + 1, -h / 2 + 1], [-w * 0.2, -h * 0.08], [0, h * 0.13], [w * 0.2, -h * 0.08], [w / 2 - 1, -h / 2 + 1]])); c.lineWidth = 0.5; line(c, [[-w / 2 + 1, h / 2 - 1], [-w * 0.12, h * 0.02]]); line(c, [[w / 2 - 1, h / 2 - 1], [w * 0.12, h * 0.02]]) }, 0.7)
  const seal = spline(Array.from({ length: 15 }, (_, i) => { const a = (i / 15) * TAU; const r = h * (0.17 + 0.035 * hash(i * 3)); return [Math.cos(a) * r, h * 0.12 + Math.sin(a) * r] }), { closed: true, fine: 5 })
  cut(c, () => shape(c, seal.map(([x, y]) => [x * 1.12, h * 0.12 + (y - h * 0.12) * 1.12])), 0.6)
  shape(c, seal)
  cut(c, () => { c.lineWidth = 0.45; c.beginPath(); c.arc(0, h * 0.12, h * 0.115, 0, 7); c.stroke(); for (let i = 0; i < 5; i++) { const a = (i / 5) * TAU - Math.PI / 2; line(c, [[0, h * 0.12], [Math.cos(a) * h * 0.09, h * 0.12 + Math.sin(a) * h * 0.09]]) } }, 0.7)
}
// A water lily that opened on land
export function lily(c, size) {
  c.fillStyle = INK
  limb(c, spline([[0, 0], [size * 0.05, -size * 0.6], [-size * 0.02, -size * 1.1]]), (k) => size * (0.05 - 0.015 * k))
  for (const [n, wide, long, y] of [[9, 1.42, 1, 0], [7, 1.0, 0.94, -0.04], [5, 0.58, 0.88, -0.08]]) for (let i = 0; i < n; i++) {
    const a = lerp(-wide, wide, i / (n - 1))
    const at = (u, w) => [Math.sin(a) * size * long * u + Math.cos(a) * w * size, -size * (1.08 - y) - Math.cos(a) * size * long * u + Math.sin(a) * w * size + 0.16 * size * Math.abs(a) * u]
    const petal = spline([at(0, 0), at(0.34, 0.13), at(0.72, 0.11), at(1, 0), at(0.72, -0.11), at(0.34, -0.13)], { closed: true, fine: 6 })
    cut(c, () => { c.lineWidth = size * 0.035; c.beginPath(); petal.forEach(([x, v], k) => (k ? c.lineTo(x, v) : c.moveTo(x, v))); c.stroke() }, 0.7)
    shape(c, petal)
  }
}
// One of the two of stone who reach for each other over a gap, looking to the right
export function colossus(c, h, seed = 1) {
  c.fillStyle = WASH
  c.lineCap = 'round'
  const at = (list) => list.map(([x, y]) => [x, -h * y])
  // A cloak in folds, down to the rock they were cut from
  const body = crag([...spline(at([[-50, -0.03], [-49, 0.2], [-43, 0.46], [-39, 0.62], [-34, 0.71], [-22, 0.77], [-12, 0.8], [2, 0.795], [12, 0.76], [20, 0.68], [23, 0.52], [23, 0.34], [28, 0.16], [38, -0.03]]), { fine: 5 })], 0.05, seed)
  shape(c, body)
  // The head, bowed: hair, brow, nose, beard
  shape(c, crag(spline(at([[-12, 0.77], [-17, 0.83], [-19, 0.89], [-16, 0.95], [-8, 0.99], [2, 0.99], [9, 0.962], [12, 0.93], [13.6, 0.915], [18.4, 0.885], [14.6, 0.876], [15.4, 0.862], [13.6, 0.853], [14.6, 0.838], [15.6, 0.812], [12, 0.782], [5, 0.75], [0, 0.72]]), { closed: true, fine: 5 }), 0.04, seed + 1))
  limb(c, spline(at([[-15, 0.96], [-22, 0.88], [-24, 0.79], [-20, 0.7]])), (k) => 6 - 3 * k)
  // The arm, in its sleeve, and the hand
  shape(c, crag(spline(at([[0, 0.755], [24, 0.748], [52, 0.712], [80, 0.668], [94, 0.65], [95, 0.6], [84, 0.545], [70, 0.52], [58, 0.55], [36, 0.585], [10, 0.6]]), { closed: true, fine: 6 }), 0.05, seed + 2))
  for (const [y, l, w] of [[0.634, 128, 3.2], [0.614, 133, 3.4], [0.594, 129, 3.2], [0.576, 121, 2.9]]) limb(c, spline(at([[88, y + 0.004], [106, y + 0.004], [l - 6, y - 0.004], [l, y - 0.018]])), (k) => w * (1 - 0.35 * k) * (1 + 0.12 * Math.sin(k * 14)))
  limb(c, spline(at([[92, 0.64], [103, 0.668], [113, 0.67], [119, 0.655]])), (k) => 3.6 - 1.4 * k)
  cut(c, () => {
    c.lineWidth = 0.8
    for (const fold of [[[-30, 0.68], [-22, 0.42], [-32, 0.05]], [[-14, 0.7], [-8, 0.4], [-14, 0]], [[4, 0.58], [8, 0.3], [6, 0]], [[14, 0.52], [15, 0.28], [22, 0.02]], [[22, 0.72], [46, 0.655], [66, 0.545]], [[40, 0.71], [62, 0.65], [80, 0.57]], [[8, 0.71], [30, 0.65], [44, 0.59]], [[-6, 0.95], [-10, 0.88], [-6, 0.8]], [[0, 0.96], [-3, 0.9], [2, 0.82]], [[7, 0.915], [10, 0.92], [12, 0.913]], [[6, 0.84], [8, 0.8], [9, 0.77]], [[1, 0.83], [2, 0.79], [4, 0.755]]]) line(c, spline(at(fold)))
    c.lineWidth = 0.5
    for (let i = 0; i < 12; i++) { const [x, y] = [lerp(-40, 20, hash(seed + i)), -h * hash(seed + i * 3) * 0.7]; line(c, crag([[x, y], [x + 12 * (hash(i) - 0.5), y + 16]], 0.45, seed + i)) }
  }, 0.36)
}
// A spirit that is the roots of a tree, with branches for arms. heal: how far she is
// herself again, 0 to 1
export function rootMother(c, t, { heal = 0 } = {}) {
  c.fillStyle = c.strokeStyle = INK
  c.lineCap = 'round'
  const sway = Math.sin(t * 0.8)
  let n = 5
  const rnd = () => hash(n++ * 1.37)
  // Roots out over the ground
  for (let i = 0; i < 17; i++) { const s = i % 2 ? 1 : -1; const far = 34 + 74 * rnd(); const h = -4 - 9 * rnd(); limb(c, spline([[s * 5, -30 - 10 * rnd()], [s * far * 0.3, h - 9], [s * far * 0.62, h * 0.5 + 2], [s * far * 0.85, 1 + rnd() * 2], [s * far, 5]]), (k) => (6.4 + 2 * (i % 3)) * (1 - k) ** 0.8 + 0.4) }
  // Her body: roots that have grown around each other
  const W = (k) => 11 + 9 * (1 - k) ** 2.4 - 4.6 * Math.exp(-(((k - 0.5) * 5) ** 2)) + 5 * Math.exp(-(((k - 0.86) * 7) ** 2))
  const strands = Array.from({ length: 11 }, (_, i) => { const phase = i * 0.93; return spline(Array.from({ length: 9 }, (_, j) => { const k = j / 8; return [W(k) * Math.sin(phase + k * 2.3) + sway * 1.6 * k, -8 - 72 * k] }), { fine: 5 }) })
  for (const s of strands) limb(c, s, (k) => 4.4 - 1.4 * k)
  cut(c, () => { c.lineWidth = 0.5; strands.forEach((s, i) => { if (i % 2) line(c, s.map(([x, y]) => [x + 2.6, y])) }) }, 0.34)
  // Arms that end in branches
  const branch = (x, y, a, long, wide, deep) => {
    const b = a + (rnd() - 0.5) * 0.7
    const bent = a * 0.5 + b * 0.5 + sway * 0.012 * (5 - deep)
    const mid = [x + Math.sin(bent) * long * 0.52, y - Math.cos(bent) * long * 0.52]
    const end = [mid[0] + Math.sin(b) * long * 0.5, mid[1] - Math.cos(b) * long * 0.5]
    limb(c, spline([[x, y], mid, end], { fine: deep > 2 ? 6 : 4 }), (k) => wide * (1 - 0.42 * k))
    if (deep) for (let i = 0; i < (deep > 2 ? 3 : 2); i++) { const k = rnd(); const from = k < 0.4 ? mid : end; branch(from[0], from[1], b + (i % 2 ? 1 : -1) * (0.3 + 0.55 * rnd()), long * (0.58 + 0.18 * rnd()), wide * 0.55, deep - 1) }
    else if (heal > 0.02) for (let i = 0; i < 2; i++) { const [lx, ly] = [end[0] + (rnd() - 0.5) * 6, end[1] + (rnd() - 0.5) * 6]; const s = 2.6 * heal; shape(c, spline([[lx - s, ly], [lx, ly - s * 0.6], [lx + s * 1.2, ly], [lx, ly + s * 0.6]], { closed: true, fine: 3 })) }
  }
  for (const s of [-1, 1]) {
    const hand = [s * 58, -86 + 3 * sway * s]
    limb(c, spline([[s * 8, -74], [s * 26, -80], [s * 40, -70], hand]), (k) => 6.6 - 2.6 * k)
    for (let i = 0; i < 4; i++) branch(hand[0], hand[1], s * (0.15 + i * 0.42), 25, 2.9, 3)
    branch(s * 28, -78, s * 0.2, 26, 2.6, 2)
  }
  // The head, a little bowed, with hair of twigs
  const [hx, hy] = [sway * 1.8, -98]
  limb(c, [[sway * 1.4, -74], [hx, hy + 8]], () => 4.6)
  for (let i = 0; i < 13; i++) branch(hx + (i - 6) * 1.1, hy - 7, (i - 6) * 0.2, 17, 1.9, 2)
  shape(c, spline([[hx - 8.4, hy - 7], [hx - 9, hy], [hx - 6.8, hy + 7], [hx - 2.6, hy + 12], [hx, hy + 13], [hx + 2.6, hy + 12], [hx + 6.8, hy + 7], [hx + 9, hy], [hx + 8.4, hy - 7], [hx + 4, hy - 13], [hx - 4, hy - 13]], { closed: true }))
  cut(c, () => {
    for (const s of [-1, 1]) { const open = 0.5 + 0.8 * heal; shape(c, spline([[hx + s * 1.8, hy], [hx + s * 3.8, hy - 1.5 * open], [hx + s * 6, hy - 0.5], [hx + s * 4, hy + 1.1 * open]], { closed: true, fine: 5 })) }
    c.lineWidth = 0.5; line(c, spline([[hx, hy], [hx - 0.7, hy + 4], [hx + 0.6, hy + 4.8]])); line(c, spline([[hx - 2.4, hy + 8], [hx, hy + 7.4 + 0.8 * heal], [hx + 2.4, hy + 8]]))
    for (const s of [-1, 1]) line(c, spline([[hx + s * 7, hy - 6 + 1.8 * heal], [hx + s * 4.4, hy - 4.4 - 0.7 * heal], [hx + s * 1.6, hy - 3.4 - 1.2 * heal]]))
  }, 0.85)
  // What has settled on her and does not belong there
  if (heal < 1) for (const [x, y, r] of [[-31, -84, 9], [34, -76, 11], [-13, -44, 7.5], [15, -56, 8.5], [6, -24, 7]]) {
    c.save(); c.translate(x, y); c.rotate(r + 0.05 * sway); c.globalAlpha = 1 - heal
    cut(c, () => { c.beginPath(); c.arc(0, 0, r * 0.95, 0, 7); c.fill() }, 0.5 * (1 - heal))
    for (let i = 0; i < 7; i++) { const a = (i / 7) * TAU; const at = (u, w) => [Math.cos(a) * r * u - Math.sin(a) * r * w, Math.sin(a) * r * u + Math.cos(a) * r * w]; shape(c, spline([at(0.12, 0), at(0.5, 0.2), at(1.08, 0.06), at(0.6, -0.16)], { closed: true, fine: 5 })) }
    c.beginPath(); c.arc(0, 0, r * 0.2, 0, 7); c.fill()
    c.restore()
  }
  c.globalAlpha = 1
}
