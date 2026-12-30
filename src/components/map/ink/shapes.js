// The lines everything is drawn with. On their own, so that the flat scenes can use what is
// drawn with them without all of art.js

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

export const shape = (c, points) => { c.beginPath(); points.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.fill() }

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
