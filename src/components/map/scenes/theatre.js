import { figure } from './figures'
import { CAST, GUARD, STAND, blend, breathe, clamp, ease, hash, lerp, playing, pop, strike, walking } from './motion'
import { DARK, glow } from './props'
import { SCYTHA, SCYTHA_EYE, SCYTHA_LINES } from './traced'

const paths = new Map()
const once = (d) => {
  if (!paths.has(d)) paths.set(d, new Path2D(d))
  return paths.get(d)
}

const TURN = (8 * Math.PI) / 180 // straightens up the map, which is seen from a slight angle

// The light behind the puppets
export const DAY = '236, 214, 166'
export const DUSK = '222, 178, 118'
export const NIGHT = '176, 166, 142'

// Where somebody is: keys are [time, x, z], and they walk from one to the next
export function along(keys, t) {
  let walked = 0
  let dir = 0
  for (let i = 1; i < keys.length; i++) {
    const [ta, xa, za] = keys[i - 1]
    const [tb, xb, zb] = keys[i]
    if (t < ta) break
    const length = Math.hypot(xb - xa, zb - za)
    if (Math.abs(xb - xa) > 2) dir = Math.sign(xb - xa)
    if (t < tb) {
      const k = (t - ta) / (tb - ta)
      const energy = length < 2 ? 0 : clamp(length / (tb - ta) / 32, 0.5, 1.35) * clamp(Math.min(t - ta, tb - t) / 0.2)
      return { x: lerp(xa, xb, k), z: lerp(za, zb, k), walked: walked + length * k, energy, dir }
    }
    walked += length
  }
  const [, x, z] = t < keys[0][0] ? keys[0] : keys[keys.length - 1]
  return { x, z, walked, energy: 0, dir }
}

// Trading blows for as long as it lasts, each at their own pace
export const fighting = (seed, every = 1.5) => Object.assign((t) => strike(((t / every + seed * 0.37) % 1) * 1.35), { fights: true })
export const still = (pose) => Object.assign((t, seed) => breathe(pose, t, seed), { fights: pose === GUARD || pose === CAST })
export const falling = (from, at, takes = 0.7) => (t) => blend(from, { ...from, fall: 1, aF: -12, fF: 4 }, ease(clamp((t - at) / takes)) ** 1.5)
export const running = (t) => ({ ...walking(t * 11, 1.35), lean: 14 })

// A shadow play on the map around one stop, for one frame. Offsets are in map
// units: x to the right, z towards the viewer, y up. What stands nearer is drawn
// on top, whatever the order it was added in.
//   under     canvas for the light, below the ink
//   ink       canvas for the puppets (see inkWater.js)
//   presence  0 to 1, how far the whole stage has appeared
export function openTheatre({ under, ink, project, centre, view, t, presence }) {
  const items = []
  const cos = Math.cos(TURN)
  const sin = Math.sin(TURN)
  const ground = (x, z) => project({ x: centre.x + x * cos - z * sin, y: centre.y + x * sin + z * cos })

  const theatre = {
    t,

    // The lamp behind it all: a bright page to stand out against, and the dark of the
    // room around it. dark: how dark, 0 to 1.
    backlight(color, dark, { x = 0, radius = 330, strength = 0.95 } = {}) {
      const p = ground(x, -20)
      if (!p) return
      under.fillStyle = `rgba(14, 8, 4, ${dark * presence})`
      under.fillRect(0, 0, view.width, view.height)
      glow(under, p.x, p.y - 44 * p.scale, radius * p.scale, color, strength * presence, 0.62, true)
    },

    // A soft pool of light or shadow on the ground
    floor(color, radius, alpha, x = 0, z = 0) {
      const p = ground(x, z)
      if (!p || alpha <= 0) return
      glow(under, p.x, p.y, radius * p.scale, color, alpha * presence, 0.5)
    },

    // draw(ctx) works around its foot, in map units
    //   up      how present it is, from pop()     sink   how deep it stands in water
    //   shadow  its radius                        over   drawn as if this much nearer
    add(x, z, draw, { y = 0, up = 1, flip = false, alpha = 1, size = 1, shadow = 0, sink = 0, over = 0 } = {}) {
      const shown = up * alpha * presence
      if (shown <= 0.01) return
      items.push({ x, z, draw, y, shown: Math.min(1, shown), flip, size, shadow, sink, order: z + over })
    },

    // Something that is there from one moment to another
    prop(x, z, [from, to], draw, options) {
      theatre.add(x, z, draw, { up: pop(t, from, to), ...options })
    },

    // look: from cast.js     keys: see along()
    //   acts   [from, to, pose(t, seed)]: what they do instead of standing or walking
    //   from, to  when they are on stage     face  1 right, -1 left, or face(t)
    actor(look, keys, { acts = [], from = -Infinity, to = Infinity, face, ...rest } = {}) {
      const up = from === -Infinity ? pop(t, -9, to) : pop(t, from, to)
      if (up <= 0) return
      const at = along(keys, t)
      let pose = blend(breathe(STAND, t, look.seed), walking(at.walked / 7.5), clamp(at.energy))
      let bound = false
      for (const [a, b, act] of acts) {
        if (t < a || t >= b) continue
        const k = Math.min(clamp((t - a) / 0.3), clamp((b - t) / 0.3))
        // A violin is a weapon too, in the right hands
        const acted = (act.fights && look.held === 'violin' ? playing : act)(t, look.seed)
        bound = !!acted.bound
        pose = blend(pose, acted, ease(k))
      }
      const facing = (typeof face === 'function' ? face(t) : face) || at.dir || 1
      theatre.add(at.x, at.z, (c) => figure(c, look, { ...pose, bound }, t), {
        up, flip: facing < 0, shadow: look.height * 0.2, ...rest,
        y: (rest.y ?? 0) / (rest.size ?? 1), // as high as it says, however small they are
      })
    },

    // Paints everything that was added
    play() {
      items.sort((a, b) => a.order - b.order)
      for (const item of items) {
        const p = ground(item.x, item.z)
        if (!p) continue
        const scale = p.scale * item.size
        if (item.shadow) glow(under, p.x, p.y, item.shadow * 2 * scale, '14, 8, 4', 0.5 * item.shown, 0.3)
        ink.save()
        ink.translate(p.x, p.y)
        ink.scale(scale, scale)
        ink.globalAlpha = item.shown
        if (item.sink) {
          ink.beginPath()
          ink.rect(-200, -400, 400, 400)
          ink.clip()
        }
        ink.translate(0, item.sink - item.y)
        if (item.flip) ink.scale(-1, 1)
        item.draw(ink)
        ink.restore()
      }
    },
  }
  return theatre
}

// Scytha, seen only as a shadow over the town
export function beastShadow(ctx, t, alpha) {
  if (alpha <= 0) return
  const breath = Math.sin(t * 1.1)
  ctx.save()
  ctx.globalAlpha *= alpha
  ctx.rotate(breath * 0.008)
  ctx.scale(1 + breath * 0.006, 1 + breath * 0.014)
  ctx.fillStyle = '#2a1c12'
  ctx.fill(once(SCYTHA))
  ctx.lineJoin = 'round'
  ctx.lineCap = 'round'
  ctx.strokeStyle = 'rgba(232, 214, 171, 0.3)'
  ctx.lineWidth = 0.8
  ctx.stroke(once(SCYTHA_LINES))
  const [x, y] = SCYTHA_EYE
  glow(ctx, x, y, 11, '216, 60, 20', 0.85 + 0.15 * Math.sin(t * 6))
  ctx.fillStyle = '#ffb070'
  ctx.beginPath()
  ctx.ellipse(x, y, 2.6, 1.1, -0.3, 0, Math.PI * 2)
  ctx.fill()
  // Breath from between the teeth
  for (let i = 0; i < 6; i++) {
    const k = (t * 0.35 + i / 6) % 1
    glow(ctx, x - 14 - k * 34, y + 13 + Math.sin(i * 2) * 4 - k * 9, 5 + k * 12, DARK, 0.5 * Math.sin(k * Math.PI))
  }
  ctx.restore()
}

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
