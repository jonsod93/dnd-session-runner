import { pointAt } from './mapGeometry'

export const INK = '#43230f'
const MOTE_COUNT = 36

// Inks in the road up to `head`. With a `trail` length only the last stretch is
// drawn, tapering away at its tail.
export function drawRoad(ctx, points, head, project, trail = null) {
  const tail = trail ? head - trail : -1
  ctx.lineCap = 'round'
  ctx.strokeStyle = INK
  let prev = null
  for (let i = 0; i < points.length; i++) {
    const p = points[i]
    if (p.dist < tail) continue
    const next = project(p.dist > head ? pointAt(points, head) : p)
    // Teleports are a dashed trail: draw every other pair of samples
    if (prev && next && !(p.teleport && i % 4 < 2)) {
      const taper = trail ? Math.min(1, (p.dist - tail) / (trail * 0.6)) : 1
      ctx.lineWidth = 3.4 * next.scale * taper
      ctx.beginPath()
      ctx.moveTo(prev.x, prev.y)
      ctx.lineTo(next.x, next.y)
      ctx.stroke()
    }
    prev = next
    if (p.dist > head) break
  }
}

export function drawStop(ctx, stop, project) {
  const p = project(stop)
  if (!p) return
  ctx.beginPath()
  ctx.ellipse(p.x, p.y, 7 * p.scale, 5 * p.scale, 0, 0, Math.PI * 2)
  ctx.fillStyle = INK
  ctx.fill()
  ctx.lineWidth = 1.6 * p.scale
  ctx.strokeStyle = '#f3dfb0'
  ctx.stroke()
}

export function createMotes() {
  return Array.from({ length: MOTE_COUNT }, () => ({
    x: Math.random(),
    y: Math.random(),
    size: 0.6 + Math.random() * 1.6,
    speed: 0.006 + Math.random() * 0.014,
    phase: Math.random() * Math.PI * 2,
  }))
}

// Dust drifting through the candlelight
export function drawMotes(ctx, motes, time, width, height) {
  ctx.fillStyle = '#ffe2a8'
  for (const m of motes) {
    const y = 1 - ((m.y + time * m.speed) % 1)
    const x = m.x + Math.sin(time * 0.3 + m.phase) * 0.015
    ctx.globalAlpha = 0.25 + 0.25 * Math.sin(time * 0.9 + m.phase)
    ctx.beginPath()
    ctx.arc(x * width, y * height, m.size, 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.globalAlpha = 1
}
