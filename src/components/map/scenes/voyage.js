import { pointAt } from '../../tilted/mapGeometry'
import { waves } from './props'

// Open water on the map, as [left, top, right, bottom] on the plane (see mapGeometry.js).
// Roughly drawn: only the shores that the road crosses have to be right. Rivers are not in
// it: the only one they sail is the one below (see downTheRiver).
const SEA = [
  [0, 2388, 2700, 3240], // off Saltmere, to Leviathan and the Traitor Isles
  [2700, 2805, 5760, 3240], // the Great Sea, up to Shadara's Cove
  [4200, 1258, 4720, 1545], // Tidecaller Passage, up to Vel'zarath
]

const atSea = ({ x, y }) => SEA.some(([left, top, right, bottom]) => x >= left && x < right && y >= top && y < bottom)

// Both look to the left in their drawing. wide: on the map, at its usual scale. deep: how
// much of the picture is under the water
const VESSELS = { ship: { wide: 46, deep: 0.05 }, leviathan: { wide: 170, deep: 0.1 } }
const pictures = {}
const picture = (name) => { if (!pictures[name]) { pictures[name] = new Image(); pictures[name].src = `/ink/${name}.webp` } return pictures[name] }

// From Leviathan on the city itself carries them, until just before the sharp turn towards
// Shadara's Cove: [from, to] along the route
const BEFORE = 260
function aboardTheCity(nodes, waypoints) {
  const from = waypoints.findIndex(({ label }) => label?.startsWith('Leviathan'))
  const cove = waypoints.findIndex(({ label }, i) => i > from && label?.startsWith('Shadara'))
  return from < 0 || cove < 0 ? [Infinity, Infinity] : [nodes[from].dist, nodes[cove - 1].dist - BEFORE]
}

// The Desert Rose takes them on board in Tir'al'kar, and follows the river down to the sea:
// [from, to] along the route
function downTheRiver(nodes, waypoints) {
  const from = waypoints.findIndex(({ label }) => label?.startsWith("Tir'al'kar"))
  const to = waypoints.findIndex(({ label }, i) => i > from && label?.startsWith("Vel'zarath"))
  return from < 0 || to < 0 ? [Infinity, Infinity] : [nodes[from].dist - 0.5, nodes[to - 1].dist]
}

// How far ahead and behind they look to know which way to face, and how much of that has to be
// sideways. A river winds, and the ship should not turn at every bend
const LOOK = 40
const SIDEWAYS = 0.5

// What carries the party over the sea. Draws it, and returns how much of it is there: 0 on
// land, 1 at sea. ctx: for the vessel, which stays sharp, for the ink would swallow windows
// and railings. ink: for the sea around it, and the wake (see inkWater.js)
export function createVoyage(nodes, waypoints) {
  const [from, to] = aboardTheCity(nodes, waypoints)
  const [source, mouth] = downTheRiver(nodes, waypoints)
  Object.keys(VESSELS).forEach(picture)
  let lead = 1 // which way it faces, easing from -1 to 1
  let pace = 0 // 0 lying still, 1 on the move
  let last = null
  let afloat = null
  let city = null // 0 for the ship, 1 for Leviathan

  return function draw({ ctx, ink, project, points, head, time, dt, alpha }) {
    const moving = last !== null && Math.abs(head - last) > 0.05
    last = head
    pace += ((moving ? 1 : 0) - pace) * Math.min(1, dt * 7)

    const here = pointAt(points, head)
    const towards = (value, wanted, speed) => (value === null ? wanted : Math.min(1, Math.max(0, value + Math.sign(wanted - value) * Math.min(dt * speed, Math.abs(wanted - value)))))
    afloat = towards(afloat, atSea(here) || (head >= source && head < mouth) ? 1 : 0, 2.5)
    city = towards(city, head >= from - 0.5 && head < to ? 1 : 0, 0.9)
    const p = project(here)
    if (!p || afloat * alpha <= 0.01) return afloat
    const before = pointAt(points, Math.max(0, head - LOOK))
    const after = pointAt(points, head + LOOK)
    if (moving && Math.abs(after.x - before.x) > SIDEWAYS * Math.hypot(after.x - before.x, after.y - before.y)) {
      lead += (Math.sign(after.x - before.x) - lead) * Math.min(1, dt * 6)
    }

    ctx.save()
    ctx.imageSmoothingQuality = 'high'
    ctx.translate(p.x, p.y)
    ctx.scale(p.scale, p.scale)
    // The road fades out behind it, or it would be seen between the sails
    for (const [name, much] of [['leviathan', city], ['ship', 1 - city]]) {
      const { wide } = VESSELS[name]
      if (much <= 0.01) continue
      ctx.save()
      ctx.globalCompositeOperation = 'destination-out'
      ctx.globalAlpha = alpha * afloat * much
      ctx.translate(0, -wide * 0.27)
      ctx.scale(1, 0.72)
      const gap = ctx.createRadialGradient(0, 0, wide * 0.36, 0, 0, wide * 0.56)
      gap.addColorStop(0, '#000')
      gap.addColorStop(1, 'rgba(0, 0, 0, 0)')
      ctx.fillStyle = gap
      ctx.fillRect(-wide * 0.6, -wide * 0.6, wide * 1.2, wide * 1.2)
      ctx.restore()
    }
    // Its shadow on the water
    const lies = (VESSELS.ship.wide * 0.8 * (1 - city) + VESSELS.leviathan.wide * 0.72 * city) / 2
    ctx.save()
    ctx.globalAlpha = alpha * afloat
    ctx.scale(1, 0.13)
    const shadow = ctx.createRadialGradient(0, 0, lies * 0.2, 0, 0, lies * 1.15)
    shadow.addColorStop(0, 'rgba(29, 17, 10, .55)')
    shadow.addColorStop(1, 'rgba(29, 17, 10, 0)')
    ctx.fillStyle = shadow
    ctx.fillRect(-lies * 1.2, -lies * 1.2, lies * 2.4, lies * 2.4)
    ctx.restore()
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
      ctx.translate(0, Math.sin(time * 1.6 * slow) * 0.5 + high * (deep + 0.55 * (1 - much)))
      ctx.rotate(Math.sin(time * 1.1 * slow) * 0.03 * slow)
      ctx.scale(lead < 0 ? 1 : -1, 1)
      ctx.drawImage(img, -wide / 2, -high, wide, high)
      ctx.restore()
    }
    ctx.restore()

    ink.save()
    ink.translate(p.x, p.y)
    ink.scale(p.scale, p.scale)
    ink.globalAlpha = alpha * afloat
    // Ink is stirred up at the stern, and stays behind
    const half = (VESSELS.ship.wide * (1 - city) + VESSELS.leviathan.wide * 0.8 * city) / 2
    if (pace > 0.05) {
      ink.fillStyle = '#1d110a'
      for (let i = 0; i < 9; i++) {
        const beat = (time * 0.4 + i * 0.37) % 1
        const long = half * (0.13 + 0.07 * Math.sin(i * 2.4 + 1)) * Math.sin(Math.PI * beat) * pace
        ink.beginPath()
        ink.ellipse(-lead * half * (0.66 + 0.5 * beat), half * (0.012 - 0.05 * ((i * 0.37) % 1) * (0.4 + beat)), Math.max(0, long), Math.max(0, long * 0.075), 0, 0, Math.PI * 2)
        ink.fill()
      }
    }
    const span = 0.18 + 0.31 * city
    ink.scale(span, span)
    waves(ink, 150, time * (1 + pace), 1, 0.6)
    ink.restore()
    return afloat
  }
}
