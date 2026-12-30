// The flat scenes are drawn with straight lines and perfect circles, which is fine as small
// as they are there. Over a whole screen nothing may look as if it came out of a ruler box.
// This lets the same drawings be made as if somebody had cut them out by hand and painted
// them with a brush: every outline wavers, a little, and always in the same way.

const chance = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x) }
const noise = (s, seed) => { const i = Math.floor(s); const f = s - i; const k = f * f * (3 - 2 * f); return (chance(i + seed * 57) * (1 - k) + chance(i + 1 + seed * 57) * k) * 2 - 1 }

const Native = typeof Path2D === 'undefined' ? class {} : Path2D

// Remembers the points of what is drawn, next to a path that works as usual anywhere else
const recorder = (Base) => class extends Base {
  begin([x, y]) { (this.lines ??= []).push([[x, y]]) }
  add([x, y]) { this.lines?.length ? this.lines.at(-1).push([x, y]) : this.begin([x, y]) }
  get last() { return this.lines?.at(-1)?.at(-1) ?? [0, 0] }
  moveTo(x, y) { super.moveTo(x, y); this.begin([x, y]) }
  lineTo(x, y) { super.lineTo(x, y); this.add([x, y]) }
  quadraticCurveTo(a, b, x, y) { const [px, py] = this.last; super.quadraticCurveTo(a, b, x, y); this.along(Math.hypot(a - px, b - py) + Math.hypot(x - a, y - b), (k) => { const u = 1 - k; return [u * u * px + 2 * u * k * a + k * k * x, u * u * py + 2 * u * k * b + k * k * y] }) }
  bezierCurveTo(a, b, c, d, x, y) { const [px, py] = this.last; super.bezierCurveTo(a, b, c, d, x, y); this.along(Math.hypot(a - px, b - py) + Math.hypot(c - a, d - b) + Math.hypot(x - c, y - d), (k) => { const u = 1 - k; return [u * u * u * px + 3 * u * u * k * a + 3 * u * k * k * c + k * k * k * x, u * u * u * py + 3 * u * u * k * b + 3 * u * k * k * d + k * k * k * y] }) }
  arc(x, y, r, from, to, back) { super.arc(x, y, r, from, to, back); this.round(x, y, r, r, 0, from, to, back) }
  ellipse(x, y, rx, ry, turn, from, to, back) { super.ellipse(x, y, rx, ry, turn, from, to, back); this.round(x, y, rx, ry, turn, from, to, back) }
  round(x, y, rx, ry, turn, from, to, back) {
    let way = to - from
    if (Math.abs(way) >= Math.PI * 2) way = Math.sign(way) * Math.PI * 2
    else if (back && way > 0) way -= Math.PI * 2
    else if (!back && way < 0) way += Math.PI * 2
    const at = (k) => { const a = from + way * k; const [u, v] = [Math.cos(a) * rx, Math.sin(a) * ry]; return [x + u * Math.cos(turn) - v * Math.sin(turn), y + u * Math.sin(turn) + v * Math.cos(turn)] }
    this.add(at(0))
    this.along(Math.abs(way) * Math.max(rx, ry), at)
  }
  rect(x, y, w, h) { super.rect(x, y, w, h); this.begin([x, y]); this.add([x + w, y]); this.add([x + w, y + h]); this.add([x, y + h]); this.end() }
  closePath() { super.closePath(); this.end() }
  end() { const line = this.lines?.at(-1); if (line) { line.closed = true; this.lines.push([[...line[0]]]) } }
  along(long, at) { const n = Math.max(3, Math.min(90, Math.ceil(long / 1.1))); for (let i = 1; i <= n; i++) this.add(at(i / n)) }
}
const Recorded = recorder(Native)
export { Recorded }

// The same outline by hand. filled: from a shape, rather than a line
function byHand(lines, filled, much) {
  const path = new Native()
  let seed = 0
  for (const line of lines) {
    if (line.length < 2) continue
    seed++
    const loop = filled || line.closed
    const points = loop && Math.hypot(line[0][0] - line.at(-1)[0], line[0][1] - line.at(-1)[1]) > 0.01 ? [...line, line[0]] : line
    let long = 0
    for (let i = 1; i < points.length; i++) long += Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1])
    const waver = Math.min(0.62, 0.0062 * long) * much
    const step = Math.max(0.75, long / 900)
    let gone = 0
    path.moveTo(...points[0])
    for (let i = 1; i < points.length; i++) {
      const [[ax, ay], [bx, by]] = [points[i - 1], points[i]]
      const d = Math.hypot(bx - ax, by - ay)
      if (d < 0.001) continue
      const [nx, ny] = [-(by - ay) / d, (bx - ax) / d]
      const n = Math.max(1, Math.round(d / step))
      for (let k = 1; k <= n; k++) {
        const s = gone + (d * k) / n
        // It has to meet itself where it began
        const near = Math.min(1, s / 3, (long - s) / 3)
        // Long waves, the trembling of a hand, and now and then a hair of the brush
        const off = waver * near * (0.62 * noise(s / 13, seed) + 0.4 * noise(s / 4.1, seed + 9) + 0.24 * noise(s / 1.35, seed + 21) + 1.1 * Math.max(0, noise(s / 2.3, seed + 33) - 0.72))
        path.lineTo(ax + ((bx - ax) * k) / n + nx * off, ay + ((by - ay) * k) / n + ny * off)
      }
      gone += d
    }
    if (loop) path.closePath()
  }
  return path
}

// Makes everything that `draw` does on this canvas by hand. much: how unsteady, 1 is usual
export function handmade(ctx, much = 1) {
  if (typeof Path2D === 'undefined' || ctx.byHand) return ctx
  ctx.byHand = true
  const own = { fill: ctx.fill.bind(ctx), stroke: ctx.stroke.bind(ctx), clip: ctx.clip.bind(ctx), fillRect: ctx.fillRect.bind(ctx) }
  let now = new Recorded()
  const made = (path, filled) => {
    if (!path.lines) return path
    const key = filled ? 'filled' : 'lined'
    const size = path.lines.reduce((sum, l) => sum + l.length, 0)
    if (path[key]?.size !== size) path[key] = { size, path: byHand(path.lines, filled, much) }
    return path[key].path
  }
  // Not every drawing uses paths of its own
  ctx.beginPath = () => { now = new Recorded() }
  for (const name of ['moveTo', 'lineTo', 'quadraticCurveTo', 'bezierCurveTo', 'arc', 'ellipse', 'rect', 'closePath']) ctx[name] = (...all) => now[name](...all)
  ctx.fill = (path, rule) => (path instanceof Native ? own.fill(made(path, true), rule ?? 'nonzero') : own.fill(made(now, true), path ?? 'nonzero'))
  ctx.stroke = (path) => own.stroke(made(path ?? now, false))
  ctx.clip = (path, rule) => (path instanceof Native ? own.clip(path, rule ?? 'nonzero') : own.clip(now, path ?? 'nonzero'))
  ctx.fillRect = (x, y, w, h) => {
    if (Math.min(Math.abs(w), Math.abs(h)) < 0.6 || typeof ctx.fillStyle !== 'string') return own.fillRect(x, y, w, h)
    const p = new Recorded()
    p.rect(x, y, w, h)
    own.fill(made(p, true))
  }
  return ctx
}

// Drawings make their own paths: while one is painted, those remember their points as well
export function withHands(paint) {
  if (typeof Path2D === 'undefined') return paint()
  const before = globalThis.Path2D
  globalThis.Path2D = Recorded
  try { return paint() } finally { globalThis.Path2D = before }
}
