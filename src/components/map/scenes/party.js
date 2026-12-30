import { pointAt } from '../../tilted/mapGeometry'
import { PARTY, unarmed } from './cast'
import { figure } from './figures'
import { STAND, blend, breathe, clamp, pop, walking } from './motion'
import { raccoon, ship, smoke, waves } from './props'

const SIZE = 0.62
const SPACING = 20
const TRAVELLERS = PARTY.map(unarmed)

// The party on the road: on foot, or aboard what carries them (see TRAVEL in
// index.js). Remembers which way they were going.
export function createTravellers() {
  let lead = 1 // which way they face, easing from -1 to 1
  let pace = 0 // 0 standing, 1 on the move
  let last = null
  let vehicle = null
  let boarded = -9

  return function draw({ ctx, project, points, head, time, dt, alpha, carriedBy }) {
    const moving = last !== null && Math.abs(head - last) > 0.05
    last = head
    if (carriedBy !== vehicle) {
      vehicle = carriedBy
      boarded = time
    }
    pace += ((moving ? 1 : 0) - pace) * Math.min(1, dt * 7)

    const here = pointAt(points, head)
    const p = project(here)
    if (!p || alpha <= 0.01) return
    const from = project(pointAt(points, Math.max(0, head - 12)))
    const to = project(pointAt(points, head + 12))
    if (moving && from && to && Math.abs(to.x - from.x) > 3) {
      lead += (Math.sign(to.x - from.x) - lead) * Math.min(1, dt * 6)
    }
    const face = lead < 0 ? -1 : 1
    const up = Math.max(0.05, pop(time, boarded))

    ctx.save()
    ctx.globalAlpha = alpha
    ctx.translate(p.x, p.y)
    ctx.scale(p.scale, p.scale)

    if (vehicle) {
      const sand = vehicle === 'sand-ship'
      const k = 0.36
      ctx.scale(k, k)
      if (sand) smoke(ctx, -face * 80, 4, time, 3, { rise: 26, size: 26, alpha: 0.4 * pace })
      ctx.save()
      ctx.translate(0, Math.sin(time * 1.6) * 2)
      ctx.rotate(Math.sin(time * 1.1) * 0.03)
      ctx.globalAlpha = alpha * up
      ctx.scale(face, 1)
      ship(ctx, time, { furled: 0.7 * (1 - pace) })
      ctx.restore()
      if (!sand) waves(ctx, 150, time * (1 + pace), 1, 0.6)
    } else {
      // Nearest last, so they overlap the right way round
      const row = TRAVELLERS.map((look, i) => ({ look, x: (1.5 - i) * SPACING * lead, z: i % 2 ? -4 : 3, i }))
      for (const { look, x, z, i } of row.sort((a, b) => a.z - b.z)) {
        const pose = blend(breathe(STAND, time, i), walking(time * 10.5 + i * 1.7), clamp(pace))
        ctx.save()
        ctx.translate(x, z)
        ctx.globalAlpha = alpha * up
        ctx.scale(SIZE * face, SIZE)
        figure(ctx, look, pose, time)
        ctx.restore()
      }
      ctx.save()
      ctx.translate(-0.4 * SPACING * lead, 9)
      ctx.globalAlpha = alpha * up
      ctx.scale(SIZE * face, SIZE)
      raccoon(ctx, time * 14 * (pace > 0.3 ? 1 : 0), time)
      ctx.restore()
    }
    ctx.restore()
  }
}
