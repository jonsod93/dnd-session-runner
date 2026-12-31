import { earlierVisits } from '../../../data/loginStops'
import { hash } from './motion'

// Where ash is falling, one entry per visit
const ASH = { "Vel'zarath": [1] }

export const ashAt = (waypoints, index) => ASH[waypoints[index].label]?.[earlierVisits(waypoints, index)] ?? 0

const FLAKES = Array.from({ length: 150 }, (_, i) => ({
  x: hash(i), y: hash(i + 200), size: 0.9 + hash(i + 400) ** 2 * 3.4, speed: 0.025 + hash(i + 600) * 0.05, phase: hash(i + 800) * 7,
}))

// Ash falling over the whole view
export function drawAsh(ctx, view, time, alpha) {
  if (alpha <= 0.01) return
  ctx.fillStyle = `rgba(60, 50, 42, ${0.2 * alpha})`
  ctx.fillRect(0, 0, view.width, view.height)
  for (const f of FLAKES) {
    const y = (f.y + time * f.speed) % 1
    const x = (f.x + time * 0.008 + Math.sin(time * 0.5 + f.phase) * 0.02 + 1) % 1
    ctx.globalAlpha = alpha * (0.5 + 0.4 * Math.sin(f.phase + time * 0.7))
    ctx.fillStyle = f.phase > 3 ? '#2b221c' : '#b9ad98'
    ctx.beginPath()
    ctx.ellipse(x * view.width, y * view.height, f.size, f.size * 0.6, time + f.phase, 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.globalAlpha = 1
}
