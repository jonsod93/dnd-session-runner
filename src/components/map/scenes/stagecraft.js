import { CHAMEL, MARIGOLD, ODD, SAMUEL, unarmed } from './cast'
import { INK } from './figures'
import { GUARD, REACH, STAND, blend, breathe, during, ease, span } from './motion'
import { GOLD, clash, glow, raccoon, stone } from './props'
import { along, falling, fighting } from './theatre'

// What most scenes need: the party together, others in a group, a fight

export const SITTING = { ...STAND, lean: 4, tF: 84, sF: 4, tB: 78, sB: 0, aF: 34, fF: 74, aB: 26, fB: 70, w: 90 }
export const ROWING = { ...SITTING, aF: 60, fF: 80, aB: 56, fB: 76 }
export const HANGING = { ...STAND, lean: 0, head: 34, tF: 3, sF: -4, tB: -3, sB: -8, aF: 3, fF: 6, aB: -4, fB: 2 }

// Hands that go with the words
export const talking = (seed = 0, much = 1) => (t) => {
  const s = Math.sin(t * 2.3 + seed) * 0.5 + Math.sin(t * 3.7 + seed * 2) * 0.5
  return blend(breathe(STAND, t, seed), { ...REACH, lean: 4, tF: 10, tB: -8, aF: 52 + s * 26, fF: 96 + s * 30, aB: 8 + s * 14, fB: 50 - s * 30, w: 120 }, 0.85 * much)
}

const PARTY = { odd: ODD, // or ODD_LATER, see `looks`
  samuel: SAMUEL, marigold: MARIGOLD, chamel: CHAMEL }
const PLACES = { odd: [-16, 14], samuel: [-62, 0], marigold: [-40, 30], chamel: [-90, 18] }

// The four of them, from one moment to another.
//   at       where they stand, by name (those left out stand as in PLACES)
//   enter    they walk in from this side, -1 or 1, and `leave` the same way out
//   moves    [time, x, z] by name, for those who go somewhere else in between
//   acts     as for an actor, by name, and `all` for everybody
//   armed    true, or [from, to]
//   without  names of those who are not there
//   looks    by name, for somebody who has changed
//   options  more for each actor
export function party(s, [from, to], {
  at = {}, enter = 0, leave = 0, takes = 3.4, moves = {}, acts = {}, armed = false, without = [], face, cosmos = true, looks = {}, options = {},
} = {}) {
  const { t } = s
  if (t < from || t > to) return
  const inHand = Array.isArray(armed) ? t > armed[0] && t < armed[1] : armed
  Object.keys(PARTY).forEach((name, i) => {
    if (without.includes(name)) return
    const look = looks[name] ?? PARTY[name]
    const [x, z] = at[name] ?? PLACES[name]
    const keys = enter ? [[from + i * 0.2, x + enter * 210, z], [from + takes + i * 0.3, x, z]] : [[from, x, z]]
    keys.push(...(moves[name] ?? []))
    if (leave) {
      const [, lx, lz] = keys[keys.length - 1]
      keys.push([to - takes - 0.6 + i * 0.12, lx, lz], [to - 0.2, lx + leave * 210, lz])
    }
    const facing = typeof face === 'object' ? face[name] : face
    const settled = !enter || t > from + takes + i * 0.3
    const going = leave && t > to - takes - 0.6 + i * 0.12
    s.actor(inHand ? look : unarmed(look), keys, {
      from: from + i * 0.12, to, face: settled && !going && facing ? facing : 0,
      acts: [...(acts[name] ?? []), ...(acts.all ?? [])], ...options[name],
    })
    if (name === 'marigold' && cosmos) {
      const { x: mx, z: mz, walked, energy, dir } = along(keys, t)
      const way = (!going && settled && (typeof facing === 'function' ? facing(t) : facing)) || dir || 1
      s.prop(mx - way * 21, mz + 5, [from + 0.4, to], (c) => raccoon(c, energy ? walked / 2.4 : 0, t), { flip: way < 0, shadow: 8, size: 0.95, alpha: options.marigold?.alpha ?? 1 })
    }
  })
}

// Others who stand around. spots: [x, z] for each.
export function crowd(s, looks, spots, [from, to], { enter = 0, takes = 3, ...options } = {}) {
  spots.forEach(([x, z], i) => {
    const look = { ...looks[i % looks.length], seed: (looks[i % looks.length].seed ?? 0) + i * 7 }
    const start = from + i * 0.13
    s.actor(look, enter ? [[start, x + enter * 210, z], [start + takes, x, z]] : [[from, x, z]], { from: start, to: to + i * 0.06, ...options })
  })
}

// Two who trade blows around x,z, until one of them falls
//   loser  'left', 'right' or null     lies  until when the fallen one stays
export function duel(s, left, right, [x, z], [from, to], { loser = 'right', lies = to + 6, seed = 0, every = 1.45, reach = 17, enter = false } = {}) {
  const { t } = s
  const fight = (offset) => fighting(seed + offset, every)
  for (const [look, side, name] of [[left, -1, 'left'], [right, 1, 'right']]) {
    if (!look) continue
    const beaten = loser === name
    const keys = enter ? [[from - 1.6, x + side * 170, z], [from, x + side * reach, z]] : [[from, x + side * reach, z]]
    s.actor(look, keys, {
      from: from - (enter ? 1.8 : 0.9), to: beaten ? lies : to + 0.5, face: -side,
      acts: [[from, beaten ? to : to + 9, fight(side > 0 ? 0.5 : 0)], ...(beaten ? [[to, lies + 9, falling(GUARD, to)]] : [])],
    })
  }
  if (t > from && t < to) {
    s.add(x, z + 1, (c) => clash(c, 0, -34, (((t + 0.1) / every + seed * 0.37) % 1) * 3 - 0.95), { over: 20 })
  }
}

// From 0 to 1 and it stays there
export const by = (t, from, to) => ease(span(t, from, to))

// The light changes from one to the next: [from, colour, how dark around it, radius]
export function mood(s, changes) {
  let i = changes.length - 1
  while (i > 0 && s.t < changes[i][0]) i--
  const k = i ? by(s.t, changes[i][0], changes[i][0] + 1.5) : 1
  for (const [change, share] of [[changes[i - 1], 1 - k], [changes[i], k]]) {
    if (!change || share <= 0.01) continue
    const [, color, dark, radius = 330] = change
    s.backlight(color, dark * share, { radius, strength: 0.95 * share })
  }
}

// The five stones. `spent` of them are dark already and one more goes dark at `when`.
export function stones(s, [from, to], { spent = 0, when = Infinity, x = 0, z = 26, y = 104 } = {}) {
  const { t } = s
  if (t < from || t > to) return
  for (let i = 0; i < 5; i++) {
    const going = i === spent ? 1 - by(t, when, when + 1.4) : 1
    const flare = i === spent ? Math.max(0, 1 - Math.abs(t - when) / 1.4) : 0
    const light = i < spent ? 0 : Math.max(0, 0.5 * going + flare * 0.9)
    s.prop(x + (i - 2) * 25, z, [from + i * 0.22, to + i * 0.05], (c) => stone(c, 9, light < 0.03 ? 0 : light, t), {
      y: y + Math.sin((i / 4) * Math.PI) * 14 + Math.sin(t * 1.6 + i) * 2, over: 50,
    })
  }
}

// Bringing back whoever lies at x,z
export function revival(s, [from, to], x, z) {
  const k = during(s.t, from, to, 1.2, 1)
  if (k <= 0) return
  s.floor(GOLD, 120, k, x, z)
  s.add(x, z + 2, (c) => stone(c, 9, k, s.t), { y: 46 + 12 * k, over: 40, alpha: k })
}

// Red eyes that open in the dark
export function watching(s, [from, to], spots, color = '194, 36, 23') {
  const alpha = during(s.t, from, to, 1.4, 1)
  if (alpha <= 0) return
  spots.forEach(([x, z, y], i) => {
    const open = Math.sin(s.t * 1.1 + i * 2.3) > -0.9 ? 1 : 0.1
    s.add(x, z, (c) => {
      for (const side of [-3, 3]) {
        glow(c, side, 0, 5, color, 0.9 * open)
        glow(c, side, 0, 1.6, '255, 220, 190', open)
      }
    }, { y, over: 60, alpha })
  })
}

// Letters and orders, turning in the air
export function papers(s, [from, to], count, { y = 86, spread = 120, z = 10 } = {}) {
  const { t } = s
  if (t < from || t > to) return
  for (let i = 0; i < count; i++) {
    s.prop((i / Math.max(1, count - 1) - 0.5) * spread, z, [from + i * 0.25, to], (c) => {
      c.rotate(Math.sin(t * 0.9 + i * 2) * 0.3)
      c.fillStyle = '#ead9ae'
      c.strokeStyle = INK
      c.lineWidth = 0.9
      c.beginPath()
      c.rect(-9, -12, 18, 24)
      c.fill()
      c.stroke()
      c.beginPath()
      for (let k = 0; k < 5; k++) {
        c.moveTo(-6, -8 + k * 4)
        c.lineTo(6 - (k % 3) * 3, -8 + k * 4)
      }
      c.stroke()
    }, { y: y + Math.sin(t * 1.2 + i * 1.7) * 9, over: 50 })
  }
}
