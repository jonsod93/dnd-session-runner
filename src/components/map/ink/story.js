import * as cast from './cast'
import { PER_UNIT, drawn } from './drawn'
import { clamp, ease, lerp, settled, turning } from './figure'
import { hash } from './hash'
import { smoke } from '../scenes/props'
import { called } from './people'
import { during, level } from './play'
import { eyes, flame, gem, grass } from './props'
import { noose, thing } from './things'
import { TIMING } from './timing'

// How a stop is told. A story is a row of beats, each in a place of its own, and what
// happens in them waits for what he says: '«a few of his words»' is the moment he says
// them, and '«a few of his words»+1.5' a second and a half later. A number is seconds into
// the beat, and '«one thing»|«another»' whichever of them he says. The moments are looked up in timing.js, made by scripts/time-ink-scenes.mjs.
// Words that he does not say in this recording never come, and beats that begin with them
// are left out.
//
// Everybody stands still until it is their turn. Then the eye knows where to look.

const RIGHT = Math.PI / 2
const FLIGHT = 0.4 // seconds between two places

// Eases in and out, but keeps an even pace in between
function glide(tau, T) {
  if (tau <= 0) return 0
  if (tau >= T) return 1
  const r = Math.min(0.6, T * 0.42)
  const v = 1 / (T - r)
  if (tau < r) return (v * tau * tau) / (2 * r)
  if (tau > T - r) return 1 - (v * (T - tau) ** 2) / (2 * r)
  return v * (tau - r / 2)
}
const smooth = (k) => { const c = clamp(k); return c * c * c * (c * (c * 6 - 15) + 10) }

// What they can do. hold: they take the pose and stay in it.
const STILL = 0.06
const POSES = {
  stand: ['Idle_Loop', { speed: STILL, calm: 1 }], fold: ['Idle_FoldArms_Loop', { speed: STILL, calm: 1 }], lantern: ['Idle_Lantern_Loop', { speed: STILL, calm: 1 }],
  talk: ['Idle_Talking_Loop', { speed: 0.62, blend: 0.9, calm: 1 }], no: ['Idle_No_Loop', { speed: 0.6, blend: 0.8, calm: 1 }], nod: ['Yes', { speed: 0.6, blend: 0.8, calm: 1 }], call: ['Idle_Rail_Call', { speed: 0.6, blend: 0.6 }],
  guard: ['Sword_Idle', { speed: STILL, blend: 0.6 }], block: ['Sword_Block', { speed: 0.5, blend: 0.4 }], strike: ['Sword_Regular_C', { speed: 0.55, blend: 0.4 }], slash: ['Sword_Regular_A', { speed: 0.42, blend: 0.35 }], heavy: ['Sword_Attack', { speed: 0.6, blend: 0.4 }], dash: ['Sword_Dash', { speed: 0.6, blend: 0.3 }],
  cast: ['Spell_Simple_Idle_Loop', { speed: STILL * 2, blend: 0.8 }], shoot: ['Spell_Simple_Shoot', { speed: 0.4, blend: 0.3 }], reach: ['Interact', { speed: 0.5, blend: 0.6 }], hold: ['Interact', { speed: 0, start: 0.8, blend: 0.9 }], push: ['Push_Loop', { speed: 0.5, blend: 0.6 }], pick: ['PickUp_Table', { speed: 0.6, blend: 0.6 }], throw: ['OverhandThrow', { speed: 0.6, blend: 0.4 }], drink: ['Consume', { speed: 0.6, blend: 0.6 }],
  kneel: ['Fixing_Kneeling', { speed: 0, start: 1.2, blend: 1.1 }], tend: ['Fixing_Kneeling', { speed: 0.35, start: 1.2, blend: 1.1 }], crouch: ['Crouch_Idle_Loop', { speed: STILL, blend: 0.8 }], sit: ['Sitting_Idle_Loop', { speed: STILL, blend: 0.9 }], sittalk: ['Sitting_Talking_Loop', { speed: 0.6, blend: 0.9 }],
  lie: ['LayToIdle', { flat: 1, speed: 0, start: 0, blend: 0.5 }], rise: ['LayToIdle', { speed: 0.42, blend: 0.8 }], fall: ['Death01', { flat: 1, speed: 0.75, blend: 0.25 }], dead: ['Death01', { flat: 1, speed: 0, start: 2.39, blend: 0.3 }],
  hit: ['Hit_Chest', { speed: 0.25, blend: 0.15 }], head: ['Hit_Head', { speed: 0.25, blend: 0.15 }], blown: ['Hit_Knockback', { speed: 0.42, blend: 0.15 }], work: ['TreeChopping_Loop', { speed: 0.7, blend: 0.6 }], dance: ['Dance_Loop', { speed: 0.6, blend: 0.8 }],
  slump: ['Zombie_Idle_Loop', { speed: STILL, blend: 0.8 }], claw: ['Zombie_Scratch', { speed: 0.6, blend: 0.4 }], hang: ['Swim_Idle_Loop', { speed: 0, start: 0.4, blend: 0.1 }], float: ['Swim_Idle_Loop', { speed: 0.35, blend: 0.8 }],
}
// Shadows that touch melt into one, so the four of them get elbow room: each moves as little as
// possible, and nobody changes places. low: on their knees or crouching, which takes more of it
const LOW = new Set(['kneel', 'crouch', 'tend'])
const roomFor = (people) => {
  const xs = people.map((one) => one.x)
  const order = xs.map((_, n) => n).sort((a, b) => xs[a] - xs[b])
  for (let round = 0; round < 40; round++) for (let i = 1; i < order.length; i++) {
    const [a, b] = [order[i - 1], order[i]]
    const short = (people[a].small || people[b].small ? 0.54 : 0.62) + (people[a].small || people[b].small ? 0.28 : 0.18) * ((people[a].low ? 1 : 0) + (people[b].low ? 1 : 0)) - (xs[b] - xs[a])
    if (short > 0.001 && Math.abs(people[a].y - people[b].y) < 0.5) { xs[a] -= short / 2; xs[b] += short / 2 }
  }
  return xs
}

// What is over in a moment. Nobody stays at the end of it: then they are on guard again, if
// they have a weapon out, or simply stand
const SUDDEN = new Set(['fall', 'blown', 'dead', 'block', 'float', 'hang'])
const ONCE = { slash: 1, strike: 1, heavy: 1, dash: 1, hit: 1, head: 1, shoot: 0, claw: 0, throw: 0, reach: 0, drink: 0 }
// The rope that somebody hangs from, twisted, with the noose around their neck
function hanging(c) {
  // Only the rope and its knot: the rest is around their neck
  c.save()
  c.beginPath(); c.rect(-20, -200, 40, 203); c.clip()
  c.translate(0, 3 - 166)
  c.scale(1.45, 1.45)
  noose(c, 160 / 1.45 - 2, 0)
  c.restore()
}
const GAITS = { walk: ['Walk_Loop', 1.19], formal: ['Walk_Formal_Loop', 1.19], jog: ['Jog_Fwd_Loop', 2.9], run: ['Sprint_Loop', 5], carry: ['Walk_Carry_Loop', 1.1], shamble: ['Zombie_Walk_Fwd_Loop', 0.8] }
const FORMAL = new Set(['samuel', 'queen', 'prince', 'matriarch', 'galehart', 'hanged_king', 'ruler', 'quenlin', 'chamel'])

// Four heroes, and Cosmos who follows Marigold. Later on Odd has one hand, and fights
// with the other (odd_later).
const maker = (name) => { const who = name.replace(/#.*$/, ''); return cast[who] ?? called(who) }

export async function tell(play, recording, write) {
  const cues = TIMING[recording] ?? { length: 0 }
  const look = []
  const [lights, darks, moons, airs, waters] = [[], [], [], [], []]
  const troupe = new Map() // everybody who has been on so far, to call them back
  play.length = cues.length

  // A moment: seconds from `from`, or when he says something
  const moment = (when, from = 0) => {
    if (typeof when === 'number') return from + when
    // Either of two ways to say it
    if (when.includes('|')) return when.split('|').map((one) => moment(one.trim(), from)).find((at) => !Number.isNaN(at)) ?? NaN
    const [, words, more] = /^«([^»]+)»\s*([+-][\d.]+)?$/.exec(when) ?? []
    if (!words) throw new Error(`Not a moment: ${when}`)
    const at = cues[words]
    return at === undefined ? NaN : at + +(more ?? 0)
  }

  const beats = []
  write({ beat: (when, build, how = {}) => { const at = moment(when); if (!Number.isNaN(at)) beats.push({ at, build, how }) }, has: (words) => cues[words] !== undefined, length: cues.length })
  beats.sort((a, b) => a.at - b.at)
  beats.forEach((b, i) => {
    b.from = i ? b.at - FLIGHT : 0
    b.to = i < beats.length - 1 ? beats[i + 1].at - FLIGHT : Infinity
    b.end = Number.isFinite(b.to) ? b.to : cues.length
  })

  for (const [i, beat] of beats.entries()) {
    const { from, to, end } = beat
    const T = (when) => moment(when, from)
    const T2 = (when, otherwise) => (when === undefined ? otherwise : T(when))
    const known = (list) => (list ?? []).filter(([when]) => !Number.isNaN(T(when)))
    // Values that change at certain moments: [[when, value, takes]]
    const ramp = (list, takes = 1) => {
      const keys = known(list).map(([when, value, long = takes]) => [T(when), value, long]).sort((a, b) => a[0] - b[0])
      return (t) => { let v = 0; for (const [at, value, long] of keys) if (t > at) v = lerp(v, value, smooth((t - at) / long)); return v }
    }

    const sets = { pans: [], first: [0, 1.75, 4.3] }
    const place = {
      from, to, forms: beat.how.forms ?? 1.5, melts: beat.how.melts ?? 0.9,
      shot: (t) => {
        let at = sets.first
        for (const [when, view, takes] of sets.pans) { if (t <= when) break; const k = smooth((t - when) / takes); at = at.map((v, n) => lerp(v, view[n], k)) }
        return at
      },
      dress() {},
    }
    play.place(place)

    const b = {
      play, from, to, end, long: end - from, T, ramp,
      has: (words) => cues[words] !== undefined,
      // What the camera shows, the middle and the height, and where it goes from there. It
      // rests in between.
      shot(x, y, span) { sets.first = [x, y, span]; return b },
      pan(when, x, y, span, takes = 4) { const at = T(when); if (!Number.isNaN(at)) { sets.pans.push([at, [x, y, span], takes]); sets.pans.sort((a, c) => a[0] - c[0]) } return b },

      // Something from the flat scenes: draw(ctx, t) in their units, at x, y in metres.
      // on: 'mid' for a pale backdrop, 'far' paler still, 'act' among the people, 'near'
      // close by and out of focus. in, out: when it is there, and how long that takes.
      set(draw, x = 0, { on = 'mid', y, z, size = 1, flip = false, in: begin, out, takes = 1.6, k = 1, move, turn, crisp = false, ...how } = {}) {
        const it = drawn(draw, { res: on === 'near' ? 1 : 2.6, ...how })
        const [a, c] = [T2(begin, from - 1), T2(out, Infinity)]
        if (Number.isNaN(a)) return it.object
        const deep = z ?? { far: -14, mid: -9, act: -2, near: 0 }[on]
        play.thing(it.object, (t, object) => {
          if (t < from || t >= to || t < a - 0.1 || t > c + takes) return 0
          it.step(t)
          const [mx = 0, my = 0, ms = 1] = move?.(t - from, t) ?? []
          // What stands on the ground does so wherever it is
          object.position.set(x + mx, my + (y ?? (on === 'mid' || on === 'far' ? -0.03 : 0) + level(play.view(t)[1], deep)), deep)
          object.scale.set((flip ? -1 : 1) * size * ms, size * ms, 1)
          if (turn) object.rotation.z = turn(t - from, t)
          const alone = a <= from ? 1 : ease((t - a) / takes)
          const own = typeof k === 'function' ? k(t - from, t) : k
          // Backdrops form and melt with their place. The rest does so by itself.
          const whole = on === 'mid' || on === 'far' ? 1 : (a <= from ? ease((t - from) / 1.3) : 1) * (to < Infinity ? 1 - ease((t - to + 0.8) / 0.8) : 1)
          return own * alone * whole * (1 - ease((t - c) / takes))
        }, { sheet: on, sharp: crisp })
        return it.object
      },
      // Any other object. how(t) in seconds into the beat: how solid it is, after moving it.
      thing(object, how, { in: begin, out, takes = 0.8, ...options } = {}) {
        const [a, c] = [T2(begin, from + 0.4), T2(out, to - 0.1)]
        if (Number.isNaN(a)) return object
        return play.thing(object, (t) => (t < a || t > c || t < from ? 0 : (how(t - from, object, t) ?? 1) * ease((t - a) / takes) * (Number.isFinite(c) ? 1 - ease((t - c + takes) / takes) : 1)), { sharp: false, ...options })
      },
      // Smoke from a chimney or a ruin, on the page behind
      smoke(x, y, { size = 1, begin, until, k = 0.5 } = {}) { b.set((c, t) => smoke(c, 0, 0, t * 0.6, x * 7, { rise: 90, size: 15, alpha: 0.7, count: 9 }), x, { y, w: 160, h: 130, below: 20, size, live: true, fps: 15, res: 1, glows: true, in: begin, out: until, k }); return b },
      // Sheets of paper that come down, one after the other
      papers(when, n, x, { spread = 2.4, y = 3 } = {}) {
        for (let k = 0; k < n; k++) {
          const at = T(when) + k * 0.55
          if (Number.isNaN(at)) return b
          const name = ['writ.0', 'envelope.0', 'page', 'writ.2', 'writ.0', 'envelope.1'][k % 6]
          const high = name.startsWith('w') ? 14 : name === 'page' ? 10 : 7
          const sheet = drawn((c) => { c.translate(0, high / 2); thing(c, name, high) }, { w: 18, h: 9, below: 9, hand: 0, res: 14, dark: 0.85 }).object
          const [px, wide] = [x + (hash(k * 5 + x) - 0.5) * spread, 0.25 + 0.2 * hash(k)]
          play.thing(sheet, (t) => { const s = t - at; if (s < 0 || t >= to || t < from) return 0; const fall = Math.min(s * 0.62, y - 0.05); sheet.position.set(px + Math.sin(s * 1.9 + k) * wide * (fall < y - 0.06 ? 1 : 0.6), y - fall, 0.5); sheet.rotation.set(0.25, 0, Math.sin(s * 1.9 + k + 1) * 0.6); return ease(s / 0.5) * (1 - ease((fall - y + 0.6) / 0.5)) }, { sharp: false, own: false })
        }
        return b
      },
      each(step) { const before = play.each; play.each = (t) => { before(t); if (t >= from && t < to) step(t - from, t) } },

      // Somebody. x: where they are at first. go: [[when, x, takes, gait]]. face: 1 for right.
      // turns: [[when, face]]. do: [[when, pose, more]], see POSES. as: how they are when
      // they do nothing. from, to: when they are here. enter, leave: 'ink', or false when
      // they are out of the picture anyway. y: a number, [[when, y, takes]],
      // or a function of the seconds into the beat. unravel: [when, takes, towards, high], they come apart into
      // threads of ink, that are drawn up and towards there, or with `high` all the way in to that very point. breathes: another number for each of them,
      // for those who only stand there, for long.
      who(name, { x = 0, go = [], face, turns = [], late = 0, do: does = [], as = 'stand', from: begin, to: until, enter = 'ink', leave = 'ink', y = 0, z = 0, back = 0, armed, strikes = [], bow, nod, limp, size = 1, playing, rests, raised, tilt, light = false, alone = false, gait, make, shift, unravel, ...more } = {}) {
        const [a, c] = [T2(begin, i ? from : from), T2(until, to)]
        if (Number.isNaN(a)) return null
        // The rope somebody hangs from, up out of the picture
        if (as === 'hang') b.set(hanging, x - (face ?? 1) * 0.04 * size, { y: y + 0.1 * size, z: z - 0.05, w: 24, h: 172, below: 10, hand: 0, res: 8, on: 'act', dark: light ? 0.8 : 1, in: begin, out: until, takes: 0.8 })
        const legs = known(go).map(([when, tx, takes, how]) => [T(when), tx, takes, how]).sort((p, q) => p[0] - q[0])
        let at = x
        const walks = legs.map(([when, tx, takes, how], n) => {
          const far = Math.abs(tx - at)
          // Cut short if they are off again before they get there, or they would jump
          const long = Math.min((legs[n + 1]?.[0] ?? Infinity) - when, takes ?? far / (how === 'run' ? 3.6 : how === 'jog' ? 2.3 : 1.05) + 0.5)
          const leg = { when, long, x0: at, x1: tx, far, how: how ?? gait ?? (far / long > 2.6 ? 'run' : far / long > 1.5 ? 'jog' : FORMAL.has(name) ? 'formal' : 'walk') }
          at = tx
          return leg
        })
        const where = (t) => { let p = x; for (const l of walks) { if (t <= l.when) break; p = lerp(l.x0, l.x1, glide(t - l.when, l.long)) } return p }
        const walked = (t) => walks.reduce((sum, l) => sum + l.far * glide(t - l.when, l.long), 0)
        const looks = settled([[-1e9, face ?? (Math.sign((walks[0]?.x1 ?? 1) - x) || 1)], ...walks.filter((l) => l.far > 0.05).map((l) => [l.when - 0.1, Math.sign(l.x1 - l.x0)]), ...known(turns).map(([when, w]) => [T(when) + late, w])].sort((p, q) => p[0] - q[0]))
        const high = typeof y === 'function' ? (t) => y(t - from) : Array.isArray(y) ? ramp(y, 1.2) : () => y
        const lean = tilt ? (Array.isArray(tilt) ? ramp(tilt, 0.8) : (t) => tilt(t - from, t)) : null
        const path = (t) => [where(t) + (shift?.(t) ?? 0), high(t), z, turning(looks, t).way * RIGHT, lean ? lean(t) : 0]
        path.keys = []
        path.looks = looks

        // What they do, in order: poses, and steps whenever they move
        const seed = hash(name.length * 7 + x * 3.1 + i)
        const pose = (when, id, how = {}) => { const [clip, set] = POSES[id] ?? [id, {}]; return [when, clip, { blend: 0.7, start: set.speed === STILL ? seed * 2 : 0, ...set, ...how }] }
        const acts = [pose(-99, as)]
        // Nobody kneels or holds something out while they still walk: that waits for the last step
        const legEnd = (l) => l.when + Math.max(l.long * 0.75, l.long - 0.25)
        const doing = known(does).map(([when, id, how]) => {
          const at = T(when)
          const l = id in ONCE || SUDDEN.has(id) ? null : walks.find((one) => one.far >= 0.05 && at > one.when + 0.1 && at < legEnd(one) && legEnd(one) - at < 1.2)
          return [l ? legEnd(l) : at, id, how]
        })
        path.acts = (own, _doing, _stand, moves) => {
          for (const l of walks) {
            if (l.far < 0.05) continue
            const [clip, pace] = GAITS[l.how]
            const begun = walked(l.when)
            // Backwards, for those who keep looking the other way
            const way = turning(looks, l.when + 0.9).way === Math.sign(l.x1 - l.x0) ? 1 : -1
            acts.push([l.when, clip, { blend: 0.45, clock: (t) => 0.3 + (way * (walked(t) - begun)) / (pace * own), loop: true }], ...(doing.some(([at, id]) => at > l.when + 0.1 && at <= legEnd(l) && !(id in ONCE)) ? [] : [pose(legEnd(l), as, { blend: 0.55 })]))
          }
          for (const [at, id, how] of doing) acts.push(pose(at, id, how))
          const out = armed ? (armed === true ? [from - 1, to] : [T2(armed[0], from), T2(armed[1], to)]) : null
          for (const [when, id, how] of doing) {
            if (!(id in ONCE)) continue
            const [at, clip, { speed = 1, start = 0 }] = pose(when, id, how)
            const over = at + ((moves[clip]?.duration ?? 1) - start) / speed - 0.1
            const next = Math.min(...acts.map(([p]) => p).filter((p) => p > at + 0.01), c)
            if (next > over + 0.6) acts.push(pose(over, as === 'guard' || (ONCE[id] && out && over >= out[0] && over < out[1]) ? 'guard' : as === 'stand' ? 'stand' : as, { blend: 1 }))
          }
          return acts.sort((p, q) => p[0] - q[0])
        }
        path.calm = (t) => { let now = 0; let k = 1; for (let n = acts.length - 1; n >= 0; n--) if (acts[n][0] <= t) { now = acts[n][2].calm ?? 0; k = ease((t - acts[n][0]) / (acts[n][2].blend ?? 0.3)); return n ? lerp(acts[n - 1][2].calm ?? 0, now, k) : now } return 0 }

        // Down on the ground, where nobody holds a staff upright
        path.flat = (t) => { for (let n = acts.length - 1; n >= 0; n--) if (acts[n][0] + 0.35 <= t) return !!acts[n][2].flat; return false }
        const curve = (list) => (typeof list === 'function' ? (t) => list(t - from, t) : typeof list === 'number' ? () => list : Array.isArray(list) ? ramp(list, 0.9) : undefined)
        const stay = {
          name, path, hangs: as === 'hang', from: a, to: c, enters: enter === 'ink' ? 1.1 : enter || false, leaves: leave === 'ink' ? 0.8 : leave || false, stand: 'Idle_Loop',
          armed: armed ? (armed === true ? [from - 1, to] : [T2(armed[0], from), T2(armed[1], to)]) : undefined,
          strikes: known(strikes).map(([when, long = 1.6]) => [T(when), T(when) + long]), bow: curve(bow), nod: curve(nod), limp: curve(limp),
          recede: back ? (typeof back === 'number' ? () => back : ramp(back, 1.4)) : undefined, alone, clean: more.clean ?? (!light && name !== 'hanged_king'),
          ...(rests ? { rests } : {}), ...(playing ? { playing: (t) => (known(playing).some(([p, q]) => t >= T(p) && t < T2(q, to)) ? 1 : 0) } : {}), ...(raised ? { raised: ramp(raised, 0.8) } : {}), ...(unravel ? { unravel: { at: T(unravel[0]), takes: unravel[1] ?? 3, x: unravel[2] ?? x, y: unravel[3] } } : {}), ...more,
        }
        if (!stay.strikes.length) delete stay.strikes
        const key = `${name}${light ? '~' : ''}${size}`
        const spare = (troupe.get(key) ?? []).find((one) => one.stays.every((s) => s.to <= a + 0.01 || s.from >= c))
        if (spare) return spare.again(stay)
        const base = make ?? maker(name)
        const one = play.person((pack, scene, set) => base(pack, scene, set), { set: { light, size: size === 1 ? undefined : size }, sheet: more.sheet, ...stay })
        troupe.set(key, [...(troupe.get(key) ?? []), one])
        return one
      },
      // The heroes. at: { odd: x, ... } or { odd: { x, ... } }. walk: they come in from the
      // left, or -1 from the right, within so many seconds.
      party(at, { later = false, from: begin, walk, takes = 3.4, face = 1, ...all } = {}) {
        const there = Object.entries(at)
        const asked = there.map(([, v]) => (typeof v === 'number' ? v : v.x))
        const lead = roomFor(there.map(([name, v], n) => ({ x: asked[n], y: Number(v.y ?? all.y) || 0, small: name === 'marigold', low: LOW.has(v.as ?? all.as) || (v.do ?? all.do ?? []).some(([when, id]) => LOW.has(id) && !(v.go ?? []).some(([first]) => T(first) < T(when))) })))
        const together = there.every(([, v]) => v.go)
        const starts = Math.max(0, (T2(begin, from) || from) - from)
        // Whoever is in front leaves first and arrives first, so that nobody walks through anybody
        const rank = lead.map((x) => lead.filter((o) => (walk < 0 ? o < x : o > x)).length)
        return Object.fromEntries(there.map(([name, own], n) => {
          const set = { ...(typeof own === 'number' ? {} : own), x: lead[n] }
          if (together) set.go = set.go.map(([at, x, ...how]) => [at, x + lead[n] - asked[n], ...how])
          const depth = { odd: 0.1, samuel: -0.25, marigold: 0.35, chamel: 0.05 }[name]
          const coming = walk ? { x: set.x - walk * (Math.max(...lead) - Math.min(...lead) + 5.4), go: [[starts + 0.1 + rank[n] * 0.12, set.x, takes + rank[n] * 0.18, 'walk'], ...(set.go ?? [])], enter: false } : {}
          return [name, b.who(name === 'odd' && later ? 'odd_later' : name, { z: depth, face, from: begin, late: [0, 0.24, 0.11, 0.36][n % 4], ...all, ...set, ...coming })]
        }))
      },
      // Many of them, one after the other: [x, ...] each like `who`
      crowd(names, xs, how = {}) { return xs.map((x, n) => b.who(names[n % names.length], { x, light: true, late: 0.45 * hash(n * 7 + 2), z: -0.6 - 0.35 * (n % 3), face: how.face ?? (x < (how.centre ?? 0) ? 1 : -1), ...(typeof how.each === 'function' ? how.each(n, x) : {}), ...how, each: undefined, centre: undefined })) },

      light(x, y, wide, strength, begin, until, up = 1.4) { const [a, c] = [T2(begin, from + 0.2), T2(until, to)]; if (!Number.isNaN(a)) lights.push((t) => (t < a || t > c || t < from || t >= to ? null : [...(typeof x === 'function' ? x(t - from, t) : [x, y]), wide, strength * (Number.isFinite(c) ? during(t, a, c, up) : ease((t - a) / up))])); return b },
      fire(x, y = 0, w = 0.6, h = 1.1, { in: begin, out, strength = 1, tongues = 3, z = -4 } = {}) {
        for (let n = 0; n < tongues; n++) {
          const f = flame(i * 7 + n * 3 + x, w * (0.8 + 0.5 * hash(n + x)), h * (0.8 + 0.4 * hash(n * 3 + x)), strength)
          f.position.set(x + (n - (tongues - 1) / 2) * w * 0.32, y, z)
          play.stage.fires.add(f)
          const [a, c] = [T2(begin, from), T2(out, to)]
          const before = play.each
          play.each = (t) => { before(t); f.visible = t >= from && t < to && t >= a && t < c; if (f.visible) f.material.uniforms.uStrength.value = strength * ease((t - a) / 0.8) * (Number.isFinite(c) ? 1 - ease((t - c + 0.8) / 0.8) : 1) }
        }
        return b
      },
      // Ink that falls from above, or wells up at a point: force above 0 is down
      drop(when, x, y = null, size = 0.045, force = 5, long = 1.1) { const at = T(when); if (!Number.isNaN(at)) play.drops.push([at, long, x, y, size, force]); return b },
      // An eye that the water must not close. at: where it is, as for a light
      eye(at, wide, strength, begin, until) {
        const [a, c] = [T2(begin, from), T2(until, to)]
        play.clears.push((t) => (t < Math.max(a, from) || t >= Math.min(c, to) ? null : [...at(t - from, t), wide * 1.5]))
        return b.light(at, 0, wide, strength, begin, until, 0.6)
      },
      hit(when, x, y = 1.2, force = 7) { const at = T(when); if (!Number.isNaN(at)) play.hits.push([at, x, y, force]); return b },
      // warm, dim (how much darker), night, back, red, between two moments
      mood(values, begin, until, takes = 1.6) { const [a, c] = [T2(begin, from), T2(until, to)]; if (!Number.isNaN(a)) look.push([a, c, takes, values, a <= from + 0.01]); return b },
      moon(x, y, size) { moons.push([from, to, [x, y, size]]); return b },
      // Light on black, from one moment to another, spreading from a point
      dark(begin, until, x = 0, y = 1.3, takes = 1.3) { const [a, c] = [T(begin), T2(until, to - 0.2)]; if (!Number.isNaN(a)) darks.push([a, c, x, y, takes, to]); return b },
      wind(k, begin, until, takes = 1) { const [a, c] = [T2(begin, from), T2(until, to)]; if (!Number.isNaN(a)) airs.push([a, c, k, takes]); return b },
      water(set, begin, until) { const [a, c] = [T2(begin, from), T2(until, to)]; if (!Number.isNaN(a)) waters.push([a, c, set]); return b },
      // Out of focus in front of it all
      grass(seed = i + 3, much = 0.3) {
        const it = grass(seed, 24)
        play.thing(it, (t, o) => { if (t < from || t >= to) return 0; const [x, y, span] = place.shot(t); o.position.set(x * 0.8, y - span * 0.57, 0); o.scale.setScalar(span * much); return 0.8 * ease((t - from) / 1.6) * (Number.isFinite(to) ? 1 - ease((t - to + 0.7) / 0.7) : 1) }, { sheet: 'near' })
        return b
      },
      // The five stones, some of them spent. when: one more goes out, over who lies at x.
      // wakes: when they open their eyes; until then the stone hangs over them, brighter and brighter.
      stones(spent, x, { in: begin, out, when, wakes, y = 2.75, gone } = {}) {
        const [a, c, at] = [T2(begin, from), T2(out, to), T2(when, Infinity)]
        const long = wakes === undefined ? 2.4 : Math.max(2.4, T(wakes) - at)
        for (let n = 0; n < 5; n++) {
          const home = [x + (2 - n) * 0.52, y + 0.14 * Math.sin((n / 4) * Math.PI)]
          const used = n === spent
          const stone = gem()
          const place2 = (t) => {
            if (!used || t < at) return home
            const down = smooth((t - at) / 1.3)
            const up = smooth((t - at - long - 1) / 1.4)
            const goal = gone ?? [x, 0.95]
            return [0, 1].map((k) => lerp(lerp(home[k], goal[k], down), home[k], gone ? 0 : up))
          }
          play.thing(stone, (t) => { const [px, py] = place2(t); stone.position.set(px, py, 0.6); stone.material.uniforms.uLit.value = n < spent ? 0 : used ? 1 - ease((t - at - long - 0.4) / 1.2) : 1; return t < from || t >= to ? 0 : during(t, a + n * 0.18, c, 0.6) * (n < spent ? 0.8 : 1) * (gone && used ? 1 - ease((t - at - 1.4) / 1) : 1) })
          if (n >= spent) lights.push((t) => { if (t < a || t > c || t < from || t >= to) return null; const [px, py] = place2(t); const k = during(t, a + n * 0.18, c, 0.6); const flare = used && t > at ? (gone ? 1 - ease((t - at - 1) / 1) : during(t, at + 0.8, at + long + 1.4, 1, 0.8) * (1.2 + 0.7 * ease((t - at - long + 1.6) / 1.6)) + (1 - ease((t - at - long - 0.6) / 0.6))) : 1; return [px, py, used && t > at + 1 && !gone ? 0.3 + (0.45 + 0.5 * ease((t - at - long + 1.6) / 1.6)) * during(t, at + 0.9, at + long + 1.2, 1.2, 0.8) : 0.24, 0.45 * k * Math.max(0, flare)] })
        }
        return b
      },
      // Nothing but two black eyes
      eyes(when, until, x, y, size = 1) {
        const it = eyes()
        const [a, c] = [T(when), T(until)]
        if (Number.isNaN(a)) return b
        play.thing(it.object, (t, o) => { o.position.set(x, y, 0.2); o.scale.setScalar(size); it.open(during(t, a, c, 1.6, 0.9)); return during(t, a, c, 1.2, 0.8) }, { sharp: false })
        waters.push([a, c, { hush: 1 }])
        return b
      },
    }
    beat.build(b)
    // The rest of the page may breathe while the next beat is prepared
    await new Promise((r) => setTimeout(r))
  }

  // What was red stays so until it is gone, rather than turning into fire on its way out
  const reds = (t) => Math.max(0, ...look.map(([a, c, , set]) => (set.red && t >= a - 0.05 && t < c + 1.1 ? set.red : 0))) // above 1 is a darker red
  const mix = (t, key, base) => look.reduce((v, [a, c, takes, set, whole]) => (set[key] === undefined || t < a || t > c ? v : lerp(v, set[key], (whole ? ease((t - a) / takes) : ease((t - a) / takes)) * (Number.isFinite(c) ? 1 - ease((t - c + takes * 0.6) / (takes * 0.6)) : 1))), base)
  play.lights = (t) => lights.map((l) => l(t)).filter((l) => l && l[3] > 0.004).sort((p, q) => q[3] * q[2] - p[3] * p[2])
  play.moon = (t) => moons.find(([a, c]) => t >= a && t < c)?.[2] ?? null
  const inked = (t) => darks.find(([a, c, , , , last]) => t >= a && t < Math.min(c + 3.2, last))
  play.dark = (t) => { const d = inked(t); return d && [d[2], d[3], ease((t - d[0]) / d[4])] }
  play.dawn = (t) => { const d = inked(t); return d && t > d[1] ? [d[2], d[3], clamp((t - d[1]) / 2.8) ** 1.5] : null }
  play.air = (t) => airs.reduce((v, [a, c, k, takes]) => (t < a || t > c ? v : Math.max(v, k * during(t, a, Number.isFinite(c) ? c : 1e6, takes))), 0.1)
  play.look = (t) => {
    const opening = ease((t - 0.9) / 2.2)
    const own = waters.filter(([a, c]) => t >= a && t < c).reduce((all, [, , set]) => ({ ...all, ...set }), {})
    return {
      warm: mix(t, 'warm', 0.12), dim: 1 - mix(t, 'dim', 0), night: mix(t, 'night', 0), back: mix(t, 'back', 1), red: reds(t), still: 0.25,
      ...(t < 4 ? { form: [opening, opening, opening], ground: opening } : {}),
      water: {
        stir: 0.16, fade: 1.6, leave: 0.5, burn: 7,
        ...(t < 4.4 ? { sink: t < 2.4 ? 1.2 : 0.15, pull: 5 * during(t, 0.9, 3.8, 1, 1.2), fill: lerp(16, 6, ease((t - 3) / 1)) * opening, leave: 0.5 * ease((t - 2.8) / 1.4), fade: t < 2.4 ? 0.05 : 0.6 + 1 * ease((t - 2.4) / 2) } : {}),
        // Red ink is not on fire: it stays where it is
        ...(reds(t) > 0.5 ? { rise: 0.06, cool: 2.6 } : {}),
        ...own,
      },
    }
  }
  // The first drops
  for (let n = 0; n < 5; n++) play.drops.push([0.05 + n * 0.24, 1, (hash(n + recording.length) - 0.5) * 4, null, 0.042 + 0.014 * hash(n * 3), 5 + 0.5 * hash(n)])
}

export const follows = (recording, write) => (play) => tell(play, recording, write)
// A scene written to the seconds of one recording. words: when he said what in it. In any
// other recording it goes a little faster or slower, so that they still fall together.
export const retold = (recording, words, build) => (play) => {
  const cues = TIMING[recording] ?? {}
  const pins = [[0, 0], ...Object.entries(words).map(([phrase, then]) => [cues[phrase.slice(1, -1)], then]).filter(([now]) => now !== undefined)].sort((a, b) => a[0] - b[0]).filter(([now, then], i, all) => !i || (now > all[i - 1][0] + 0.2 && then > all[i - 1][1]))
  play.length = cues.length
  play.follow = (t) => {
    let i = 0
    while (i < pins.length - 1 && pins[i + 1][0] <= t) i++
    const [now, then] = pins[i]
    const next = pins[i + 1]
    return next ? then + ((t - now) * (next[1] - then)) / (next[0] - now) : then + t - now
  }
  return build(play)
}
export { PER_UNIT }
