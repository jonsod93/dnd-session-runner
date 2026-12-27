import { LOGIN_STOPS } from '../../data/loginStops'

// Size of the login map plane in CSS pixels. Tiles are cut to match by
// scripts/build-login-map.mjs.
export const PLANE = { width: 5760, height: 3240, cols: 8, rows: 6 }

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
  const lift = Math.hypot(b.x - a.x, b.y - a.y) * 0.18
  return {
    x: a.x + (b.x - a.x) * t,
    y: a.y + (b.y - a.y) * t - Math.sin(Math.PI * t) * lift,
  }
}

// Turns waypoints into evenly sampled points with cumulative distance, plus the
// event stops along them.
export function buildRoute(waypoints) {
  const nodes = waypoints.map((wp) => toPlane(wp.position))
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
      push(nodes[0], false)
    } else {
      const a = nodes[i - 1]
      const b = nodes[i]
      const steps = Math.max(1, Math.round(Math.hypot(b.x - a.x, b.y - a.y) / SAMPLE_PX))
      // Teleports break the curve, so don't let it bend towards the far side
      const before = i >= 2 && !waypoints[i - 1].teleport ? nodes[i - 2] : a
      const after = i + 1 < nodes.length && !waypoints[i + 1].teleport ? nodes[i + 1] : b
      for (let s = 1; s <= steps; s++) {
        const t = s / steps
        push(wp.teleport ? teleportArc(a, b, t) : catmullRom(before, a, b, after, t), !!wp.teleport)
      }
    }
    if (wp.type === 'event') {
      stops.push({ ...nodes[i], dist, name: LOGIN_STOPS[wp.label] ?? null })
    }
  })

  return { points, stops, length: dist }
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

const RAD = Math.PI / 180

// The same transform for the DOM plane (CSS) and the overlay canvas (maths), so
// the route stays glued to the map while names stay upright and sharp.
export function planeTransform({ x, y, zoom, tilt, spin }) {
  return `rotateX(${tilt}deg) rotateZ(${spin}deg) scale(${zoom}) translate(${-x}px, ${-y}px)`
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
