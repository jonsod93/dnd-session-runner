import { pointAt } from '../../tilted/mapGeometry'
import { waves } from './props'

// Open water on the map, as [left, top, right, bottom] on the plane (see mapGeometry.js).
// Roughly drawn: only the shores that the road crosses have to be right. Rivers are not in
// it, since the ship is only for the sea.
const SEA = [
  [0, 2388, 2700, 3240], // off Saltmere, to Leviathan and the Traitor Isles
  [2700, 2805, 5760, 3240], // the Great Sea, up to Shadara's Cove
  [4200, 1258, 4720, 1545], // Tidecaller Passage, up to Vel'zarath
]

const atSea = ({ x, y }) => SEA.some(([left, top, right, bottom]) => x >= left && x < right && y >= top && y < bottom)

// Both look to the left in their drawing. wide: on the map, at its usual scale. deep: how
// much of the picture is under the water
const VESSELS = { ship: { wide: 92, deep: 0.05 }, leviathan: { wide: 205, deep: 0.1 } }
const pictures = {}
const picture = (name) => { if (!pictures[name]) { pictures[name] = new Image(); pictures[name].src = `/ink/${name}.webp` } return pictures[name] }

// From Leviathan on the city itself carries them, until just before the sharp turn towards
// Shadara's Cove: [from, to] along the route
const BEFORE = 95
function aboardTheCity(nodes, waypoints) {
  const from = waypoints.findIndex(({ label }) => label?.startsWith('Leviathan'))
  const cove = waypoints.findIndex(({ label }, i) => i > from && label?.startsWith('Shadara'))
  return from < 0 || cove < 0 ? [Infinity, Infinity] : [nodes[from].dist, nodes[cove - 1].dist - BEFORE]
}

// What carries the party over the sea. Draws it, and returns how much of it is there: 0 on
// land, 1 at sea.
export function createVoyage(nodes, waypoints) {
  const [from, to] = aboardTheCity(nodes, waypoints)
  Object.keys(VESSELS).forEach(picture)
  let lead = 1 // which way it faces, easing from -1 to 1
  let pace = 0 // 0 lying still, 1 on the move
  let last = null
  let afloat = null
  let city = null // 0 for the ship, 1 for Leviathan

  return function draw({ ctx, project, points, head, time, dt, alpha }) {
    const moving = last !== null && Math.abs(head - last) > 0.05
    last = head
    pace += ((moving ? 1 : 0) - pace) * Math.min(1, dt * 7)

    const here = pointAt(points, head)
    const towards = (value, wanted, speed) => (value === null ? wanted : Math.min(1, Math.max(0, value + Math.sign(wanted - value) * Math.min(dt * speed, Math.abs(wanted - value)))))
    afloat = towards(afloat, atSea(here) ? 1 : 0, 2.5)
    city = towards(city, head >= from - 0.5 && head < to ? 1 : 0, 0.9)
    const p = project(here)
    if (!p || afloat * alpha <= 0.01) return afloat
    const before = project(pointAt(points, Math.max(0, head - 12)))
    const after = project(pointAt(points, head + 12))
    if (moving && before && after && Math.abs(after.x - before.x) > 3) {
      lead += (Math.sign(after.x - before.x) - lead) * Math.min(1, dt * 6)
    }

    ctx.save()
    ctx.translate(p.x, p.y)
    ctx.scale(p.scale, p.scale)
    // One comes up out of the water as the other goes down in it
    for (const [name, much] of [['leviathan', city], ['ship', 1 - city]]) {
      const img = picture(name)
      if (much <= 0.01 || !img.naturalWidth) continue
      const { wide, deep } = VESSELS[name]
      const high = (wide * img.naturalHeight) / img.naturalWidth
      const slow = name === 'ship' ? 1 : 0.5
      ctx.save()
      ctx.globalAlpha = alpha * afloat * Math.min(1, much * 1.6)
      ctx.beginPath()
      ctx.rect(-wide, -high * 1.4, wide * 2, high * 1.4 + 1.5)
      ctx.clip()
      ctx.translate(0, Math.sin(time * 1.6 * slow) * 0.8 + high * (deep + 0.55 * (1 - much)))
      ctx.rotate(Math.sin(time * 1.1 * slow) * 0.03 * slow)
      ctx.scale(lead < 0 ? 1 : -1, 1)
      ctx.drawImage(img, -wide / 2, -high, wide, high)
      ctx.restore()
    }
    ctx.globalAlpha = alpha * afloat
    const span = 0.36 + 0.26 * city
    ctx.scale(span, span)
    waves(ctx, 150, time * (1 + pace), 1, 0.6)
    ctx.restore()
    return afloat
  }
}
