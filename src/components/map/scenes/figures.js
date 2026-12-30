import { hash, lerp } from './motion'

// People as ink silhouettes, like the puppets of a shadow play: one dark shape, told
// apart by posture, clothes and what they carry, with a few pale lines where the
// light comes through.

export const INK = '#110905'
export const WASH = '#5d482f' // further away, and thinner
export const FAINT = '#8f7a58' // further still
export const LIGHT = '#e8d6ab' // the page behind, showing through
const PALE = '#f4e9cb' // white hair, or as good as
const RAD = Math.PI / 180

const cached = new Map()
const svgPath = (d) => {
  if (!cached.has(d)) cached.set(d, new Path2D(d))
  return cached.get(d)
}

// Paints parts as one shape. `build` gets the tools to add them.
//   gap  how much is cleared around it, so that it stands out from what is behind
export function ink(ctx, build, { tone = INK, gap = 1.7 } = {}) {
  const parts = []
  const cuts = []
  let own = tone
  const add = (path) => { parts.push({ path, tone: own }) }
  build({
    // From here on in another tone, or back to its own
    use: (other) => { own = other ?? tone },
    shape: (d) => add(svgPath(d)),
    poly: (points) => {
      const path = new Path2D()
      points.forEach(([x, y], i) => (i ? path.lineTo(x, y) : path.moveTo(x, y)))
      path.closePath()
      add(path)
    },
    curve: (draw) => {
      const path = new Path2D()
      draw(path)
      add(path)
    },
    // Rounded, through the middles of the points
    soft: (points) => {
      const path = new Path2D()
      const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]
      path.moveTo(...mid(points[points.length - 1], points[0]))
      points.forEach((p, i) => path.quadraticCurveTo(...p, ...mid(p, points[(i + 1) % points.length])))
      path.closePath()
      add(path)
    },
    // From a to b, and thickest a little way down, like an arm or a leg
    limb: ([ax, ay], [bx, by], from, to, middle = (from + to) / 2) => {
      const path = new Path2D()
      const length = Math.hypot(bx - ax, by - ay) || 1
      const nx = -(by - ay) / length
      const ny = (bx - ax) / length
      const cx = lerp(ax, bx, 0.38)
      const cy = lerp(ay, by, 0.38)
      const bulge = 2 * middle - (from + to) / 2
      path.moveTo(ax + nx * from, ay + ny * from)
      path.quadraticCurveTo(cx + nx * bulge, cy + ny * bulge, bx + nx * to, by + ny * to)
      path.lineTo(bx - nx * to, by - ny * to)
      path.quadraticCurveTo(cx - nx * bulge, cy - ny * bulge, ax - nx * from, ay - ny * from)
      path.closePath()
      add(path)
      for (const [x, y, r] of [[ax, ay, from], [bx, by, to]]) {
        const end = new Path2D()
        end.arc(x, y, r, 0, Math.PI * 2)
        add(end)
      }
    },
    dot: ([x, y], rx, ry = rx) => {
      const path = new Path2D()
      path.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2)
      add(path)
    },
    // Lines cut out of the shape
    cut: (points, width = 1, color = LIGHT, alpha = 0.6) => {
      const path = new Path2D()
      points.forEach(([x, y], i) => (i ? path.lineTo(x, y) : path.moveTo(x, y)))
      cuts.push({ path, width, color, alpha })
    },
    carve: (d, width = 1, color = LIGHT, alpha = 0.6) => cuts.push({ path: svgPath(d), width, color, alpha }),
  })
  ctx.lineJoin = 'round'
  ctx.lineCap = 'round'
  if (gap) {
    ctx.globalCompositeOperation = 'destination-out'
    ctx.lineWidth = gap * 2
    for (const { path } of parts) ctx.stroke(path)
    ctx.globalCompositeOperation = 'source-over'
  }
  for (const part of parts) {
    if (part.tone === PALE) {
      // White needs a line around it, or it is lost against the page
      ctx.strokeStyle = tone
      ctx.lineWidth = 1.7
      ctx.stroke(part.path)
    }
    ctx.fillStyle = part.tone
    ctx.fill(part.path)
  }
  const alpha = ctx.globalAlpha
  for (const line of cuts) {
    ctx.globalAlpha = alpha * line.alpha
    ctx.strokeStyle = line.color
    ctx.lineWidth = line.width
    ctx.stroke(line.path)
  }
  ctx.globalAlpha = alpha
}

const go = ([x, y], angle, length) => [x + Math.sin(angle * RAD) * length, y + Math.cos(angle * RAD) * length]

// Cloth or hair that hangs from a point, streams back in the wind and frays at the end
function drape(p, from, { length, top, bottom, wind, t, seed, sway = 7, rest = 3, fray = 5 }) {
  const steps = 7
  const front = []
  const back = []
  let at = from
  for (let i = 0; i <= steps; i++) {
    const k = i / steps
    const angle = -rest - wind * 44 * (1 - k * 0.25) + Math.sin(t * 2.3 - i * 0.8 + seed) * sway * k * (0.5 + wind)
    const half = lerp(top, bottom, k ** 0.8) / 2
    front.push([at[0] + Math.cos(angle * RAD) * half, at[1] - Math.sin(angle * RAD) * half])
    back.push([at[0] - Math.cos(angle * RAD) * half, at[1] + Math.sin(angle * RAD) * half])
    if (i < steps) at = go(at, angle, length / steps)
  }
  const [a, b] = [front[steps], back[steps]]
  const tatters = Array.from({ length: fray * 2 - 1 }, (_, i) => {
    const k = (i + 1) / (fray * 2)
    const down = i % 2 ? -1 : 2 + hash(seed * 7 + i) * bottom * 0.3
    return [lerp(a[0], b[0], k), lerp(a[1], b[1], k) + down]
  })
  p.poly([...front, ...tatters, ...back.reverse()])
}

const FACE = [[-1, -7.6], [3.2, -7.9], [5.9, -5.6], [6, -2.6], [5.7, -1.4], [8.1, 1.8], [6.3, 2.5], [6.9, 3.7], [6.1, 4.5], [6.3, 5.6], [5, 7.4], [1.6, 6.8], [-0.4, 9.5], [-4.4, 8], [-7.2, 3], [-7.3, -1.6], [-5.6, -5.6]]
const TUSKED = [[-1, -6.8], [3.6, -7.2], [6.6, -4.6], [8.2, -1.8], [6.8, -0.4], [9, 2.2], [8.9, 3], [9.9, 0.2], [11, 4], [9.6, 7.6], [5, 9], [0, 8.4], [-3, 11], [-6, 8], [-7.6, 2], [-7.4, -2.4], [-4.8, -5.8]]

const CAT = [[-2, -7], [-4.5, -12.5], [0.5, -8.5], [2, -8.2], [3.6, -12.4], [5, -6.4], [6.4, -2.4], [10.4, 1.2], [10.6, 3.4], [8, 5.4], [3, 7], [-0.5, 10], [-6, 9], [-8, 3], [-7.6, -3]]
const DRAGON = [[-1, -7.6], [-6, -11], [-14, -13], [-9, -6.4], [-7.4, -2], [-8, 3], [-6, 9], [0, 10], [3, 7], [9, 6.6], [14, 5], [12, 3.4], [15, 3], [15.6, 0.4], [13, -2.4], [7, -4.4], [4, -7.4]]
const KOBOLD = [[-1, -6.4], [-3, -10], [-5, -6.6], [-15, -12], [-16, -4], [-7.6, 0], [-7, 5], [-4, 8], [0, 9], [4, 6.6], [11, 5.6], [14.4, 3.4], [15, 0.6], [12, -2], [7, -3.6], [4, -6.6]]
// A shifter: heavy brow, broad nose, whiskers down to a strong jaw
const SHIFTER = [[-1, -7.4], [3.4, -7.8], [6.4, -5.2], [7.1, -2.4], [6.2, -1], [9, 1.9], [7.4, 3], [8, 4], [7, 4.9], [7.4, 6.2], [6.8, 8.8], [3.4, 9.8], [2.6, 8.6], [0.6, 10.6], [-0.6, 8.8], [-3, 10], [-4.6, 6.4], [-7.2, 3], [-7.3, -1.6], [-5.6, -5.6]]
const FACES = { shifter: SHIFTER, orc: TUSKED, cat: CAT, dragon: DRAGON, kobold: KOBOLD }

export function drawHead(p, look, [x, y], tilt, wind, t) {
  const cos = Math.cos(tilt * RAD)
  const sin = Math.sin(tilt * RAD)
  const size = look.gnome ? 1.34 : look.child ? 1.16 : 1
  const q = ([dx, dy]) => [x + (dx * cos - dy * sin) * size, y + (dx * sin + dy * cos) * size]
  const part = (points) => p.poly(points.map(q))
  const seed = look.seed ?? 0

  part(FACES[look.face] ?? FACE)
  const ear = look.face === 'orc' ? [-13, -5] : look.ears ? [-14, -8] : look.gnome ? [-12.5, -6] : look.face === 'shifter' ? [-9, -9] : null
  const pointAnEar = () => ear && p.poly([[-2.4, -1.4], ear, [-4.4, 3.4]].map(q))
  if (look.pale) p.use(PALE)
  if (look.beard) part([[6.4, 4], [8, 9], [5 + Math.sin(t * 2 + seed), 9 + look.beard], [1.5, 8 + look.beard * 0.6], [-2, 7], [0, 3]])
  if (look.collar) part([[-6.5, 5], [-8, 11], [6, 12], [4.6, 7.5]])

  switch (look.hat) {
    case 'short': part([[5.6, -5.4], [7, -8], [3.6, -8.6], [2.4, -10.6], [-1, -9.6], [-4, -10.4], [-6, -7.8], [-9, -6], [-8.4, -2], [-9.4, 1], [-7.4, 3.6], [-4, 2]]); break
    // Combed back and well kept
    case 'swept': part([[6, -5.2], [8.6, -9.4], [4.4, -12], [-2, -12], [-7.4, -9.4], [-9.4, -4], [-8.8, 2], [-6.4, 4.6], [-4.6, 1], [-3.6, -3.6]]); break
    // Curls with a will of their own
    case 'curls':
      for (let i = 0; i < 13; i++) {
        const a = -2.75 + i * 0.27
        const r = 8.4 + 1.6 * hash(seed + i)
        p.dot(q([Math.sin(a) * r - 1.4, -Math.cos(a) * r + 0.4 + Math.sin(t * 2 + i) * 0.2]), (3 + hash(seed * 3 + i) * 1.3) * size)
      }
      part([[5, -5.6], [0, -9], [-8, -6], [-8, 4], [-4, 3]])
      break
    // Thick and rough, swept back over the ears and down to the collar
    case 'mane':
      part([[6, -5.4], [7.4, -8.4], [3.6, -10.8], [-1.4, -11.4], [-6.4, -9.8], [-9.6, -6], [-10.4, -1], [-9.6, 4], [-6, 5.4], [-3.4, 2], [-1.6, -2.6], [2, -5]])
      for (let i = 0; i < 6; i++) {
        const back = Math.sin(t * 2 + i + seed) * 0.5 - wind * 3
        part([[-2 - i * 1.2, -10.6 + i * 2.2], [-9 - i * 0.7, -8.4 + i * 2.7], [-14.4 - hash(seed + i) * 2.6 + back, -3.6 + i * 3.3], [-7.6 - i * 0.3, -3 + i * 2.4]])
      }
      // Whiskers in front of the ear
      part([[-1.6, -1.4], [1.4, 0], [2.4, 6.6], [-1.4, 7.4], [-3, 3]])
      break
    case 'shaggy':
      part([[5.6, -5.4], [5, -9.4], [-1, -10.4], [-7.6, -8], [-9.4, -1], [-10.6, 8], [-7, 13], [-4, 9], [-2.6, 12], [-1.4, 4], [-2.6, -3]])
      break
    case 'wild':
      for (let i = 0; i < 9; i++) {
        const a = -2.5 + i * 0.36
        const l = 17 + 8 * hash(seed + i)
        part([[Math.sin(a - 0.24) * 6, -Math.cos(a - 0.24) * 6], [Math.sin(a) * l, -Math.cos(a) * l], [Math.sin(a + 0.24) * 6, -Math.cos(a + 0.24) * 6]])
      }
      break
    case 'greathelm':
      part([[7.4, 8.6], [8.4, 0], [7.2, -7], [2.4, -12], [-1, -15.6], [-4, -11.6], [-8.4, -6], [-9, 6], [-6, 11], [3, 11.4]])
      p.cut([q([3, -1]), q([8, -1.6])], 1, LIGHT, 0.7)
      p.cut([q([5.4, 1.4]), q([5.6, 8])], 0.6, LIGHT, 0.4)
      break
    // Tied up in a scarf, for somebody who works with their hands
    case 'scarf':
      part([[6.2, -5], [5.4, -9.8], [-0.6, -11.4], [-7.4, -8.6], [-9.2, -2], [-6, 2.4], [-3, -2.6]])
      part([[-7, -3], [-14, -6.4], [-15.4, -0.4], [-10, 0], [-13.6, 6], [-6.6, 2]])
      p.cut([q([5.6, -6.4]), q([-1, -5.4]), q([-7.6, 0.6])], 0.7, LIGHT, 0.5)
      part([[5.8, -5.4], [7.6, -2.8], [4.6, -4.2]])
      break
    case 'long':
      part([[5.8, -5.6], [4, -9], [-2, -9.8], [-7.4, -7], [-9, 0], [-7, 7], [-3, 6]])
      for (let i = 0; i < 4; i++) drape(p, q([-6.6 + i * 1.7, -2 + i]), { length: look.hair ?? 27, top: 4.6, bottom: 2, wind: wind * 0.8, t, seed: seed + i * 1.4, sway: 9, rest: 5 - i * 3, fray: 2 })
      break
    case 'braids':
      part([[6, -5], [4, -9], [-3, -9.4], [-8.6, -5], [-9, 2], [-5, 5]])
      for (let i = 0; i < 3; i++) drape(p, q([-6 + i * 3.2, 2 + i]), { length: 25 - i * 3, top: 4.4, bottom: 2.2, wind: wind * 0.6, t, seed: seed + i * 2, sway: 6, rest: 8 - i * 7, fray: 1 })
      break
    case 'bun':
      part([[5.6, -5.6], [3.4, -9.2], [-3, -9.6], [-8.4, -5.4], [-8, 1], [-4, 1]])
      p.dot(q([-9.2, -7.2]), 4.2, 3.8)
      break
    case 'tail':
      part([[5.6, -5.4], [3.6, -9], [-3, -9.4], [-8.6, -5], [-7, 1]])
      drape(p, q([-7.6, -5.4]), { length: 20, top: 3.6, bottom: 2.6, wind, t, seed, sway: 10, rest: 16, fray: 2 })
      break
    case 'hood': part([[4.6, -4.4], [6.4, -9], [1, -12], [-6, -11.4], [-13, -7], [-11.6, 3], [-10.4, 13], [5, 14], [2.6, 7], [0.6, 2], [2, -3]]); break
    case 'helm':
      part([[6.8, -2.4], [6.9, -7], [2, -11.4], [-4, -11], [-8.4, -6], [-8.8, 5], [-3.6, 7], [-2, 0], [5, -2.6], [6.4, 2.4], [7.6, 2]])
      part([[2, -10.6], [-1, -18], [-9, -16], [-15, -7], [-8, -7]])
      break
    case 'cap': part([[9.4, -4.6], [6, -8.6], [1, -11.4], [-6, -10.4], [-9.6, -5], [-8, -1.6], [-3, -4.4]]); break
    case 'feather':
      part([[14.5, -5.6], [7, -8.4], [5, -14], [-4, -14.6], [-7.6, -8], [-16, -5.4], [-6, -3.6], [4, -4.4]])
      p.curve((path) => {
        const flow = Math.sin(t * 2.4) * 2.4 - wind * 4
        path.moveTo(...q([-2, -11]))
        path.bezierCurveTo(...q([-9, -27]), ...q([-24, -31 + flow]), ...q([-35, -19 + flow * 1.6]))
        path.bezierCurveTo(...q([-26, -20 + flow]), ...q([-16, -17 + flow * 0.5]), ...q([-5, -9]))
      })
      break
    default:
  }
  p.use()
  pointAnEar()
  look.crown?.(p, q, t)
  if (look.eyes) p.cut([q([4.2, -1.1]), q([5.4, -0.7])], look.height > 80 ? 1.4 : 2.1, look.eyes, 1)
}

function drawHeld(p, look, kind, hand, held, t) {
  // A staff is leant on, unless it is raised
  const angle = (kind === 'staff' || kind === 'rod') && held < 100 ? 175 : held
  const end = (length, off = 0) => {
    const [x, y] = go(hand, angle, length)
    return [x + Math.cos(angle * RAD) * off, y - Math.sin(angle * RAD) * off]
  }
  switch (kind) {
    case 'sword':
      p.poly([end(3, 1.5), end(41, 1.3), end(47), end(41, -1.3), end(3, -1.5)])
      p.limb(end(4, 5.4), end(4, -5.4), 0.9, 0.9)
      p.limb(end(-6), end(4), 1.3, 0.9)
      p.cut([end(8), end(40)], 0.55, LIGHT, 0.7)
      return
    case 'rapier':
      p.poly([end(2, 0.9), end(46), end(2, -0.9)])
      p.dot(end(3), 2.8)
      return
    case 'axe':
    case 'greataxe': {
      const big = kind === 'greataxe' ? 1.45 : 1
      p.limb(end(-14 * big), end(37 * big), 1.3 * big, 1.1 * big)
      const blade = (side) => [[25, 1], [23, 6], [19, 13], [27, 15.5], [35, 14], [40, 9], [35, 5], [35, 1]].map(([a, b]) => end(a * big, b * big * side))
      p.poly(blade(1))
      if (big > 1) p.poly(blade(-1))
      return
    }
    case 'staff': {
      const bent = [end(look.lanky ? -40 : -52), end(-20, 1), end(10, -1.2), end(30, 0.8), end(40, -2)]
      for (let i = 1; i < bent.length; i++) p.limb(bent[i - 1], bent[i], 1.3, 1.2)
      for (let i = 0; i < 5; i++) {
        const from = end(34 + i * 2.4, -1)
        const side = i % 2 ? 1 : -1
        const flutter = Math.sin(t * 3 + i) * 1.2
        p.poly([from, end(38 + i * 2.6, side * (6 + flutter)), end(45 + i * 2.2, side * (8.5 + flutter)), end(40 + i * 2.6, side * 1.6)])
      }
      return
    }
    case 'rod':
      p.limb(end(-46), end(42), 1.2, 1.2)
      p.poly([end(40, 1), end(46, 6), end(54), end(46, -6), end(40, -1)])
      return
    case 'wand':
      p.limb(hand, end(16), 0.9, 0.5)
      return
    case 'spear':
      p.limb(end(-42), end(48), 1, 0.9)
      p.poly([end(46, 2.6), end(60), end(46, -2.6), end(43)])
      return
    case 'knife':
      p.poly([end(2, 1.4), end(17), end(2, -1.4)])
      return
    case 'lantern': {
      const [x, y] = hand
      const swing = Math.sin(t * 2) * 1.5
      p.limb([x, y], [x + swing, y + 6], 0.4, 0.4)
      p.poly([[x + swing - 4, y + 7], [x + swing + 4, y + 7], [x + swing + 5, y + 17], [x + swing - 5, y + 17]])
      p.cut([[x + swing, y + 9.5], [x + swing, y + 14.5]], 4.6, '#ffe3a0', 0.95)
      return
    }
    // A bundle of herbs
    case 'herbs':
      for (let i = 0; i < 5; i++) {
        const a = (i - 2) * 0.36
        const l = 15 - Math.abs(i - 2) * 1.6
        const tip = go(hand, angle + a * 57, l)
        p.limb(hand, tip, 0.5, 0.3)
        for (const k of [0.5, 0.75, 1]) p.dot(lerpTo(hand, tip, k), 1.5 - k * 0.4, 1.1)
      }
      return
    case 'letter':
      p.poly([end(1, 4.5), end(13, 4.5), end(13, -4.5), end(1, -4.5)])
      p.cut([end(7, 3), end(7, -3)], 8, LIGHT, 0.9)
      return
    case 'vial':
      p.limb(end(2), end(9), 1.8, 1)
      p.cut([end(3), end(7)], 1.8, '#8e1c14', 1)
      return
    case 'crate':
      p.poly([[hand[0] - 3, hand[1] - 16], [hand[0] + 20, hand[1] - 16], [hand[0] + 20, hand[1] + 5], [hand[0] - 3, hand[1] + 5]])
      p.cut([[hand[0] - 1, hand[1] - 14], [hand[0] + 18, hand[1] + 3]], 0.8)
      p.cut([[hand[0] - 1, hand[1] + 3], [hand[0] + 18, hand[1] - 14]], 0.8)
      return
    default:
  }
}

const lerpTo = ([ax, ay], [bx, by], k) => [lerp(ax, bx, k), lerp(ay, by, k)]

// From the chin rest to the end of the neck. slung: with its bow alongside.
function drawViolin(p, [ax, ay], [bx, by], slung) {
  const l = Math.hypot(bx - ax, by - ay) || 1
  const q = (along, off) => [ax + ((bx - ax) * along - (by - ay) * off) / l, ay + ((by - ay) * along + (bx - ax) * off) / l]
  p.dot(q(0, 0), 4.7)
  p.dot(q(4, 0), 3)
  p.dot(q(8.4, 0), 3.9)
  p.limb(q(9, 0), q(24, 0), 1, 0.8)
  p.dot(q(25.4, 0.6), 1.7)
  p.cut([q(-2, 0), q(20, 0)], 0.5, LIGHT, 0.7)
  if (slung) p.limb(q(-6, 5), q(27, 4), 0.45, 0.45)
}

// `look` says who it is (see cast.js). Drawn with the feet at 0,0, facing right.
export function figure(ctx, look, pose, t = 0) {
  const at = look.stoop && !pose.fall ? { ...pose, lean: pose.lean + look.stoop, head: pose.head - look.stoop * 0.5 } : pose
  const { build = 1, robe = 0, seed = 0 } = look
  const wind = at.wind ?? 0
  ctx.save()
  ctx.scale(look.height / 100, look.height / 100)
  if (at.fall) {
    ctx.translate(26 * at.fall, -6 * at.fall)
    ctx.rotate(-90 * RAD * at.fall)
  }
  const thigh = look.gnome ? 19.5 : look.child ? 21 : 25
  const reach = (a, b) => thigh * (Math.cos(a * RAD) + Math.cos(b * RAD))
  const hip = [0, -Math.max(reach(at.tF, at.sF), reach(at.tB, at.sB)) - 1.6]
  const up = 180 - at.lean
  const neck = go(hip, up, 31)
  const shoulder = go(hip, up, 27.5)
  const across = (k, w) => {
    const [x, y] = go(hip, up, 31 * k)
    return [x + w * build * Math.cos(at.lean * RAD), y + w * build * Math.sin(at.lean * RAD)]
  }
  const leg = (a, b) => {
    const knee = go(hip, a, thigh)
    return [knee, go(knee, b, thigh)]
  }
  const [kneeF, footF] = leg(at.tF, at.sF)
  const [kneeB, footB] = leg(at.tB, at.sB)
  const long = look.gnome ? 0.86 : look.lanky ? 1.3 : 1
  const elbowF = go(shoulder, at.aF, 16 * long)
  const handF = go(elbowF, at.fF, 14.5 * long)
  const elbowB = go(shoulder, at.aB, 16 * long)
  const handB = go(elbowB, at.fB, 14.5 * long)

  ink(ctx, (p) => {
    look.behind?.(p, { across, hip, shoulder, wind, t })
    if (look.cape) drape(p, across(0.97, -2.5), { length: look.cape, top: 11 * build, bottom: 25 * build, wind, t, seed })
    if (look.pack) p.soft([across(1, -4), across(0.95, -16), across(0.4, -16), across(0.35, -4)])
    // Slung across the back, with the bow beside it
    if (look.violin && look.held !== 'violin') drawViolin(p, across(0.34, -8.4), across(1.16, -13), 1)
    if (look.blades) for (const x of [-9, 3]) {
      p.limb(across(0.7, x < 0 ? 2 : -7), across(1.42, x < 0 ? -11 : 5), 1.2, 1)
      p.limb(across(1.27, x < 0 ? -11.4 : 0.4), across(1.31, x < 0 ? -5.4 : 6), 0.8, 0.8)
    }
    const arm = (elbow, hand, stump) => {
      const loose = look.sleeves ? 1.35 : 1
      p.limb(shoulder, elbow, 3.7 * build, 2.6 * build * loose, 3.7 * build)
      p.limb(elbow, hand, 2.7 * build * loose, (look.sleeves ? 3 : 1.6) * build, 2.9 * build)
      if (!stump) p.dot(go(hand, 0, 0.6), 2.1 * build, 2.5 * build)
    }
    const shin = (knee, foot, angle) => {
      p.limb(hip, knee, 5.4 * build, 3.3 * build, 5.4 * build)
      p.limb(knee, foot, 3.3 * build, 2 * build, 3.9 * build)
      const toe = go(foot, angle + 82, 8.4)
      p.poly([go(foot, angle - 90, 2.8), go(foot, angle + 180, 3), go(foot, angle + 90, 2.4), go(toe, 0, 0.4), go(toe, 0, 2.1), go(go(foot, angle - 90, 3), 0, 2.1)])
    }
    if (look.stump) p.limb(shoulder, elbowB, 3.7 * build, 2.6 * build, 3.7 * build)
    arm(elbowB, look.stump ? go(elbowB, at.fB, 7) : handB, look.stump)
    if (look.shield) p.dot(handB, 6.5, 12)
    shin(kneeB, footB, at.sB)
    shin(kneeF, footF, at.sF)

    // Body, with the shoulders sloping to the neck
    p.poly([
      across(1.08, 1.8), across(0.96, 5), across(0.76, 7), across(0.5, 6), across(0.22, 4.7), across(-0.04, 5.8),
      across(-0.06, -6.2), across(0.22, -4.8), across(0.55, -6.4), across(0.82, -7.2), across(0.98, -5), across(1.1, -2.6),
    ])
    p.dot(shoulder, 4.6 * build, 4.4 * build)

    // At the hip, blade pointing back
    if (look.sheath) {
      const [x, y] = across(0.1, 4)
      const thick = look.sheath === 'rapier' ? 0.8 : 1.5
      const swing = Math.sin(t * 2 + seed) * 1.2 * (0.4 + wind)
      p.limb([x, y], [x - 34, y + 22 + swing], thick, thick * 0.7)
      if (!look.held || look.held === 'violin') {
        p.limb([x, y], [x + 7, y - 4.6], 0.9, 1)
        if (look.sheath === 'rapier') p.dot([x + 1.6, y - 1], 2.6, 2.2)
        else p.limb([x + 0.4, y - 5], [x + 4, y + 2.6], 0.9, 0.9)
      }
    }

    // Tunic, coat or gown: hangs from the waist and follows the legs
    const hem = lerp(hip[1] + 13, -1.5, robe)
    const ahead = lerp(Math.max(kneeF[0], kneeB[0], 3) * 0.55 + 6.6 * build, Math.max(footF[0], footB[0], 4) + 5 * build, robe)
    const behind = lerp(Math.min(kneeF[0], kneeB[0], -3) * 0.55 - 6.6 * build, Math.min(footF[0], footB[0], -5) - 6 * build - wind * 7, robe)
    const folds = 9
    if (look.coat) {
      // Open at the front, so the legs show: the skirts fly back when walking
      const low = lerp(hip[1] + 8, -3, look.coat)
      const tail = Math.min(footB[0], footF[0], -4) * 0.55 - 8.4 * build - wind * 15
      const edge = 3.4 - wind * 9
      const wave = (k) => Math.sin(t * 2.4 - k * 3 + seed) * (1 + wind * 2.4)
      p.curve((path) => {
        path.moveTo(...across(0.5, 6.2))
        path.quadraticCurveTo(...across(0.05, 7.4), edge + 2, lerp(hip[1], low, 0.5))
        path.lineTo(edge + wave(0), low + 1)
        for (let i = 1; i <= 5; i++) path.lineTo(lerp(edge, tail, i / 5) + wave(i / 5) * 0.5, low + (i % 2 ? -1.8 : 1.4) + wave(i / 5) * 0.4 - wind * i * 1.1)
        path.quadraticCurveTo(lerp(-6 * build, tail, 0.5) - 1, lerp(hip[1], low, 0.4), ...across(0.3, -6))
        path.closePath()
      })
      // Collar up, lapels, and the seam down the front
      p.poly([across(0.9, -6), across(1.2, -6.6), across(1.24, -2.4), across(1.06, 2.6), across(0.92, 5.6)])
      p.cut([across(1.04, 2.8), across(0.62, 5.2), across(0.3, 4.4), [edge + 0.6, lerp(hip[1], low, 0.5)], [edge - 0.6 + wave(0), low - 1]], 0.75, LIGHT, 0.62)
      p.cut([across(0.96, 1), across(0.74, 2.2), across(0.8, 4.6)], 0.6, LIGHT, 0.5)
      for (const k of [0.6, 0.48, 0.36]) p.cut([across(k, 2.6), across(k, 2.8)], 1, LIGHT, 0.7)
      p.cut([[lerp(edge, tail, 0.55), lerp(hip[1], low, 0.3)], [lerp(edge, tail, 0.62) + wave(0.6) * 0.5, low - 3]], 0.55, LIGHT, 0.3)
      // Patterns along the hem, thinning out upwards
      if (look.pattern) for (let row = 0; row < 3; row++) {
        const y = low - 4 - row * 5
        const up = (low - y) / (low - hip[1])
        const count = 11 - row * 2
        p.cut(Array.from({ length: count }, (_, i) => [lerp(edge - 1, lerp(tail, -6 * build, up) + 2.4, i / (count - 1)) + wave(i / count) * 0.4, y + (i % 2 ? -1.6 : 1.3) - wind * (i / count) * 5]), 0.95 - row * 0.22, LIGHT, 0.8 - row * 0.2)
      }
    } else p.poly([
      across(0.24, 4.7), [lerp(across(0, 6)[0], ahead, 0.55), lerp(hip[1], hem, 0.5)],
      ...Array.from({ length: folds }, (_, i) => {
        const k = i / (folds - 1)
        const stir = Math.sin(t * 2.2 + i * 1.3 + seed) * (1 + robe)
        return [lerp(ahead, behind, k) + stir * 0.6, hem + (i % 2 ? -1.6 : 1.2 * (1 - robe)) + stir * 0.3 * (1 - robe)]
      }),
      [lerp(across(0, -6)[0], behind, 0.5), lerp(hip[1], hem, 0.5)], across(0.24, -4.8),
    ])
    // A sash with loose ends
    if (look.sashes) for (const x of [2.6, 4.8]) {
      const [sx, sy] = across(0.14, x)
      const stir = Math.sin(t * 2.6 + x) * 1.6 - wind * 7
      p.poly([[sx - 1.5, sy], [sx + 1.4, sy], [sx + 1.8 + stir, sy + 17 + x], [sx - 1.6 + stir, sy + 15 + x]])
      p.cut([[sx + 1.6, sy + 2], [sx + 1.8 + stir, sy + 15 + x]], 0.5, LIGHT, 0.5)
    }
    // An apron with its pockets, a satchel, and whatever hangs from the belt
    if (look.apron) {
      const low = hem - 5
      p.cut([across(0.7, 6), across(0.24, 5.2), [ahead - 1.8, low]], 0.7, LIGHT, 0.6)
      p.cut([across(0.72, 0.6), across(0.22, -0.8), [lerp(ahead, behind, 0.46), low], [ahead - 1.8, low]], 0.7, LIGHT, 0.6)
      p.cut([[lerp(ahead, behind, 0.1), lerp(hip[1], low, 0.32)], [lerp(ahead, behind, 0.36), lerp(hip[1], low, 0.3)], [lerp(ahead, behind, 0.38), lerp(hip[1], low, 0.62)], [lerp(ahead, behind, 0.1), lerp(hip[1], low, 0.64)]], 0.6, LIGHT, 0.5)
      const [bx, by] = across(0.08, -7)
      p.poly([[bx - 9, by], [bx + 2, by - 1], [bx + 3, by + 13], [bx - 9, by + 14]])
      p.cut([[bx - 8.4, by + 5], [bx - 2.6, by + 7.4], [bx + 2, by + 4.6]], 0.7, LIGHT, 0.6)
      p.cut([across(0.12, -5), across(0.96, 3)], 1, LIGHT, 0.55)
      for (const x of [4.4, 7.4]) p.limb(across(0.1, x), across(-0.1, x + 0.6), 0.9, 1.7)
    }
    // Leather: straps across the chest, laced at the side, and a belt with a big buckle
    if (look.leather) {
      p.cut([across(0.98, -4), across(0.28, 4.4)], 1.1, LIGHT, 0.5)
      p.cut([across(0.94, 4), across(0.34, -4)], 0.8, LIGHT, 0.4)
      for (const k of [0.5, 0.4]) p.cut([across(k, -5), across(k - 0.05, -2.6)], 0.6, LIGHT, 0.45)
      p.cut([across(0.17, 1.6), across(0.17, 3.8)], 2.6, LIGHT, 0.7)
      // A ragged pelt over the shoulders
      p.poly([across(1.12, -3), across(1.02, -9.4), across(0.92, -7), across(0.82, -11), across(0.76, -6.4), across(0.66, -8.6), across(0.7, -2), across(0.74, 4), across(0.86, 8.6), across(0.94, 5.4), across(1.06, 4)])
    }

    drawHead(p, look, go(neck, 180 - at.lean * 0.5 - at.head - (look.hunch ?? 0), 11.5 + (look.hunch ?? 0) * 0.1), at.lean * 0.5 + at.head, wind, t)
    p.limb(neck, go(neck, 180 - at.lean * 0.5 - at.head - (look.hunch ?? 0), 7 + (look.hunch ?? 0) * 0.08), 3.4 * build, 2.9)
    if (look.pads) {
      p.poly([across(1.06, -4), across(1.12, -11), across(0.92, -9), across(0.8, -10), across(0.72, -5), across(0.74, 5), across(0.95, 7)])
    }
    if (look.held === 'violin') {
      if (at.fall < 0.5) {
        // Under the chin, held up by the far hand while the near one bows
        const chin = across(1.02, 5)
        drawViolin(p, [chin[0] + 5, chin[1] - 0.6], handB, 0)
        const bow = [handF[0] - 5, handF[1] - 15]
        p.limb(bow, [handF[0] + 9, handF[1] + 19], 0.45, 0.45)
        for (let i = 0; i < 3; i++) {
          const k = (t * 0.45 + i / 3) % 1
          const x = chin[0] + 20 + i * 5 + Math.sin(k * 5 + i) * 5
          const y = chin[1] - 14 - k * 44
          p.dot([x, y], 2 * (1 - k * 0.6), 1.5 * (1 - k * 0.6))
          p.limb([x + 1.7, y], [x + 1.7, y - 8 * (1 - k * 0.5)], 0.35, 0.35)
        }
      }
    } else if (look.held && at.fall < 0.5) drawHeld(p, look, look.held, handF, at.w, t)
    arm(elbowF, handF)
    if (look.bracers) p.cut([lerpTo(elbowF, handF, 0.3), lerpTo(elbowF, handF, 0.82)], 0.9, LIGHT, 0.45)
    if (look.claws) for (const a of [-0.5, 0, 0.5]) p.limb(handF, go(handF, at.fF + a * 50, 6.4), 1, 0.3)

    // Where the light gets through
    p.cut([across(0.2, -4.6), across(0.18, 4.6)], 0.9)
    if (robe > 0.4) p.cut([across(0.12, 2.6), [lerp(ahead, behind, 0.3), hem - 5]], 0.6, LIGHT, 0.4)
    if (robe > 0.8) p.cut([across(0.1, -1.6), [lerp(ahead, behind, 0.62), hem - 8]], 0.5, LIGHT, 0.3)
    if (look.sash) p.cut([across(0.94, -4.5), across(0.24, 4)], 1.1)
    if (at.bound) p.cut([go(handF, -90, 3), go(handF, 90, 3)], 1.6, LIGHT, 0.85)
  }, { tone: look.tone, gap: 1.5 / (look.height / 54) })
  ctx.restore()
}
