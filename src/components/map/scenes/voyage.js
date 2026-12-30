import { pointAt } from '../../tilted/mapGeometry'
import { ship, waves } from './props'

// Open water on the map, as [left, top, right, bottom] on the plane (see mapGeometry.js).
// Roughly drawn: only the shores that the road crosses have to be right. Rivers are not in
// it, since the ship is only for the sea.
const SEA = [
  [0, 2388, 2700, 3240], // off Saltmere, to Leviathan and the Traitor Isles
  [2700, 2805, 5760, 3240], // the Great Sea, up to Shadara's Cove
  [4200, 1258, 4720, 1545], // Tidecaller Passage, up to Vel'zarath
]

const atSea = ({ x, y }) => SEA.some(([left, top, right, bottom]) => x >= left && x < right && y >= top && y < bottom)

// The ship that carries the party over the sea. Draws it, and returns how much of it is
// there: 0 on land, 1 at sea.
export function createVoyage() {
  let lead = 1 // which way it faces, easing from -1 to 1
  let pace = 0 // 0 lying still, 1 on the move
  let last = null
  let afloat = null

  return function draw({ ctx, project, points, head, time, dt, alpha }) {
    const moving = last !== null && Math.abs(head - last) > 0.05
    last = head
    pace += ((moving ? 1 : 0) - pace) * Math.min(1, dt * 7)

    const here = pointAt(points, head)
    const wanted = atSea(here) ? 1 : 0
    afloat = afloat === null ? wanted : Math.min(1, Math.max(0, afloat + Math.sign(wanted - afloat) * dt * 2.5))
    const p = project(here)
    if (!p || afloat * alpha <= 0.01) return afloat
    const from = project(pointAt(points, Math.max(0, head - 12)))
    const to = project(pointAt(points, head + 12))
    if (moving && from && to && Math.abs(to.x - from.x) > 3) {
      lead += (Math.sign(to.x - from.x) - lead) * Math.min(1, dt * 6)
    }

    ctx.save()
    ctx.globalAlpha = alpha * afloat
    ctx.translate(p.x, p.y)
    ctx.scale(p.scale * 0.36, p.scale * 0.36)
    ctx.save()
    ctx.translate(0, Math.sin(time * 1.6) * 2)
    ctx.rotate(Math.sin(time * 1.1) * 0.03)
    ctx.scale(lead < 0 ? -1 : 1, 1)
    ship(ctx, time, { furled: 0.7 * (1 - pace) })
    ctx.restore()
    waves(ctx, 150, time * (1 + pace), 1, 0.6)
    ctx.restore()
    return afloat
  }
}
