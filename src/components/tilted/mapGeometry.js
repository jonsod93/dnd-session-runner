import { LOGIN_PLACES, LOGIN_STOPS, portraitsFor } from '../../data/loginStops'

// Coordinate space for the login map. Tiles are cut to match by
// scripts/build-login-map.mjs.
export const PLANE = { width: 5760, height: 3240, cols: 16, rows: 12 }

// The DOM plane is laid out this much larger and scaled back down, so the
// browser rasterises it sharply enough for close-ups.
export const PLANE_RES = 2

// Travel path positions are Leaflet [lat, lng] on a 23040 x 12960 map, y up
const UNITS_PER_PX = 4

const SAMPLE_PX = 10

function toPlane([lat, lng]) {
  return { x: lng / UNITS_PER_PX, y: PLANE.height - lat / UNITS_PER_PX }
}

function catmullRom(p0, p1, p2, p3, t) {
  const axis = (a, b, c, d) =>
    0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t)
  return { x: axis(p0.x, p1.x, p2.x, p3.x), y: axis(p0.y, p1.y, p2.y, p3.y) }
}

function teleportArc(a, b, t) {
  // Bows to the left of the travel direction, like the flat map's teleports, so
  // a trip there and back draws two arcs instead of one on top of the other
  const dx = b.x - a.x
  const dy = b.y - a.y
  const bow = 0.44 * t * (1 - t)
  return { x: a.x + dx * t + dy * bow, y: a.y + dy * t - dx * bow }
}

const loginStop = (node, label) => ({
  ...node, label, name: LOGIN_STOPS[label] ?? null, portraits: portraitsFor(label),
})

// Turns waypoints into evenly sampled points with cumulative distance. `nodes`
// are the waypoints themselves, `stops` the events that the login screen shows.
export function buildRoute(waypoints) {
  const spots = waypoints.map((wp) => toPlane(wp.position))
  const nodes = []
  const points = []
  const stops = []
  let dist = 0

  const push = (p, teleport) => {
    const last = points[points.length - 1]
    if (last) dist += Math.hypot(p.x - last.x, p.y - last.y)
    points.push({ x: p.x, y: p.y, dist, teleport })
  }

  waypoints.forEach((wp, i) => {
    if (i === 0) {
      push(spots[0], false)
    } else {
      const a = spots[i - 1]
      const b = spots[i]
      const steps = Math.max(1, Math.round(Math.hypot(b.x - a.x, b.y - a.y) / SAMPLE_PX))
      // Teleports break the curve, so don't let it bend towards the far side
      const before = i >= 2 && !waypoints[i - 1].teleport ? spots[i - 2] : a
      const after = i + 1 < spots.length && !waypoints[i + 1].teleport ? spots[i + 1] : b
      for (let s = 1; s <= steps; s++) {
        const t = s / steps
        push(wp.teleport ? teleportArc(a, b, t) : catmullRom(before, a, b, after, t), !!wp.teleport)
      }
    }
    const node = { ...spots[i], dist, teleport: i > 0 && !!wp.teleport }
    nodes.push(node)
    if (wp.type === 'event') stops.push(loginStop(node, wp.label))
  })

  for (const { label, position } of LOGIN_PLACES) {
    if (stops.some((s) => s.label === label)) continue
    stops.push(loginStop({ ...toPlane(position), dist: 0, teleport: false }, label))
  }

  return { points, nodes, stops }
}

export function pointAt(points, dist) {
  let lo = 0
  let hi = points.length - 1
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1
    if (points[mid].dist <= dist) lo = mid
    else hi = mid
  }
  const a = points[lo]
  const b = points[hi]
  const span = b.dist - a.dist
  const t = span > 0 ? Math.min(1, Math.max(0, (dist - a.dist) / span)) : 0
  return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t }
}

// Tiles covering the ground visible around a point. The tilt shows more land
// beyond the point than in front of it.
// `reach` widens the area for cameras further away.
export function tilesAround({ x, y }, reach = 1) {
  const w = PLANE.width / PLANE.cols
  const h = PLANE.height / PLANE.rows
  const tiles = []
  for (let row = 0; row < PLANE.rows; row++) {
    for (let col = 0; col < PLANE.cols; col++) {
      const inX = (col + 1) * w > x - 1100 * reach && col * w < x + 1100 * reach
      const inY = (row + 1) * h > y - 900 * reach && row * h < y + 500 * reach
      if (inX && inY) tiles.push(`${row}-${col}`)
    }
  }
  return tiles
}

export const PERSPECTIVE = 1400
export const TILT = 46

const RAD = Math.PI / 180

// The same transform for the DOM plane (CSS) and the overlay canvas (maths), so
// the route stays glued to the map while names stay upright and sharp.
export function planeTransform({ x, y, zoom, tilt, spin }) {
  return `rotateX(${tilt}deg) rotateZ(${spin}deg) scale(${zoom / PLANE_RES}) translate(${-x * PLANE_RES}px, ${-y * PLANE_RES}px)`
}

export function createProjector({ x, y, zoom, tilt, spin }, { focusX, focusY, perspective }) {
  const cosT = Math.cos(tilt * RAD)
  const sinT = Math.sin(tilt * RAD)
  const cosS = Math.cos(spin * RAD)
  const sinS = Math.sin(spin * RAD)
  return (p) => {
    const dx = (p.x - x) * zoom
    const dy = (p.y - y) * zoom
    const rx = dx * cosS - dy * sinS
    const ry = dx * sinS + dy * cosS
    const depth = perspective - ry * sinT
    if (depth < perspective * 0.2) return null // at or behind the camera
    const scale = perspective / depth
    return { x: focusX + rx * scale, y: focusY + ry * cosT * scale, scale: scale * zoom }
  }
}
