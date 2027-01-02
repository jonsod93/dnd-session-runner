import { Group, Vector3 } from 'three'
import { clamp, ease, lerp, loadFigures, settled, turning } from './figure'
import { sweep } from './props'
import { loadCutouts } from './cutout'
import { setBreeze } from './soft'
import { ARMS, FAR, LIGHTS, openStage } from './stage'
import { DROPS } from './fluid'

// Directs an ink scene. A scene is a function that gets a `play` to fill with places,
// people and drops of ink, with all times in seconds into the narration. See bramlow.js.

// How the ink flows when nobody moves it, and how it follows whoever does
export const FLOWS = {
  // As it was at first: always on its way somewhere
  lively: { stir: 1, calm: 0.55, eddy: 7, rise: 1.6, cool: 2.4, drag: 1, pace: 1, linger: 1 },
  // The same currents, but slow and heavy
  slow: { stir: 0.6, calm: 0.8, eddy: 5, rise: 1.1, cool: 1.5, drag: 1, pace: 0.45, linger: 0.7 },
  // Slow as well, but at rest wherever nothing happens: the one the stories are told in
  held: { stir: 0.35, calm: 1.25, eddy: 1.4, rise: 1.1, cool: 1.5, drag: 1, pace: 0.5, linger: 0.75 },
  // Nearly at rest. What moves pulls the ink along, and it settles soon after.
  calm: { stir: 0.16, calm: 1.5, eddy: 3.2, rise: 0.75, cool: 1.5, drag: 1.1, pace: 0.8, linger: 0.75 },
  // Still water: the ink hangs where it was left until somebody passes
  still: { stir: 0.03, calm: 3, eddy: 1.5, rise: 0.5, cool: 1.2, drag: 1.35, pace: 0.7, linger: 0.5 },
}

const RIGHT = Math.PI / 2
const LIGHTEST = 3 // see setLevel in stage.js
const SLOW = 1000 / 38 // milliseconds. A picture that takes longer is a slow one.

// Somebody's way along the stage: keys of [when, where], straight lines between them.
// turns: [[when, 1 for right or -1 for left]] to look another way than they walk.
export function route(keys, { z = 0, turns = [], y = null } = {}) {
  const at = (t) => {
    let i = 0
    while (i < keys.length - 2 && keys[i + 1][0] <= t) i++
    if (keys.length < 2) return keys[0][1]
    const [[a, x], [b, to]] = [keys[i], keys[i + 1]]
    return lerp(x, to, clamp((t - a) / (b - a)))
  }
  const ways = []
  for (let i = 1; i < keys.length; i++) {
    const [[a, x], [b, to]] = [keys[i - 1], keys[i]]
    if (Math.abs(to - x) / (b - a) > 0.12) ways.push([a, Math.sign(to - x)])
  }
  // Nobody starts, stops or turns at once
  const looks = settled([...ways, ...turns].sort((a, b) => a[0] - b[0])).map(([when, w]) => [when - 0.3, w])
  const path = (t) => {
    let x = 0
    for (let i = -2; i <= 2; i++) x += at(t + i * 0.13) / 5
    return [x, y ? y(t) : 0, z, turning(looks, t).way * RIGHT]
  }
  path.keys = keys
  path.looks = looks
  return path
}

// What somebody does: walks when their route moves, stands when it does not, and
// `doing`: [from, to, movement, { speed, start, blend }] on top of that.
export function moves(path, doing = [], { size = 1, stand = 'Idle_Loop', walk = 'Walk_Loop' } = {}) {
  const { keys = [] } = path
  const base = [[-99, stand, { speed: 0.1 }]]
  for (let i = 1; i < keys.length; i++) {
    const pace = Math.abs(keys[i][1] - keys[i - 1][1]) / (keys[i][0] - keys[i - 1][0]) / size
    const [move, speed] = pace < 0.12 ? [stand, 0.1] : pace < 1.9 ? [walk, pace / 1.19] : pace < 3.6 ? ['Jog_Fwd_Loop', pace / 2.9] : ['Sprint_Loop', pace / 5]
    base.push([keys[i - 1][0], move, { speed, blend: 0.5, start: size * 0.7 }])
    if (i === keys.length - 1) base.push([keys[i][0], stand, { speed: 0.1, blend: 0.6 }])
  }
  const during = (t) => base.reduce((found, act) => (act[0] <= t ? act : found), base[0])
  const acts = base.filter(([when]) => !doing.some(([from, to]) => when >= from && when < to))
  doing.forEach(([from, to, move, how = {}], i) => {
    acts.push([from, move, { blend: 0.4, ...how }])
    if (to < 900 && !doing.some(([next], j) => j !== i && Math.abs(next - to) < 0.02)) { const [, back, set] = during(to); acts.push([to, back, { ...set, blend: how.back ?? 0.6 }]) }
  })
  return acts.sort((a, b) => a[0] - b[0])
}

// Goes from key to key, and rests for a moment at each: [when, ...numbers]
export function glide(keys) {
  return (t) => {
    if (keys.length === 1) return keys[0].slice(1)
    let i = keys.length - 2
    while (i && keys[i][0] > t) i--
    const [from, to] = [keys[i], keys[i + 1]]
    // Not all the way: a long wait first, then the move
    const takes = Math.min(to[0] - from[0], 3.6)
    const k = clamp((t - to[0] + takes) / takes)
    const eased = k * k * k * (k * (k * 6 - 15) + 10)
    return from.slice(1).map((v, n) => lerp(v, to[n + 1], eased))
  }
}

// How much lower something has to be, so many metres behind the stage (z), to stand on the same line
// when the eye is so high: further back the ground is seen higher up. From high above nobody
// looks at the ground, and then things keep their place
export const level = (eye, z) => (Math.min(eye, 2.6) * z) / FAR

// Up from 0 at `a` to 1, and down again to 0 at `b`
export const during = (t, a, b, up = 0.8, down = up) => ease((t - a) / up) * (1 - ease((t - b + down) / down))

// Whether they simply stand there, 0 to 1
const AT_EASE = /^Idle_(Loop|Talking|No|FoldArms|Lantern)/
function resting(acts, t) {
  let n = 0
  while (n < acts.length - 1 && acts[n + 1][0] <= t) n++
  const [now, before] = [+AT_EASE.test(acts[n][1]), n ? +AT_EASE.test(acts[n - 1][1]) : 0]
  return n ? lerp(before, now, ease((t - acts[n][0]) / (acts[n][2]?.blend ?? 0.25))) : now
}

// Cosmos, a little behind Marigold, and in front of her when she stands for long
function follow(one, t) {
  const at = (when) => one.figure.path(when)
  const { looks = [] } = one.figure.path
  const [x, y, , turn] = at(t - 0.3)
  // When she turns around he trots past her to her other side, and only then turns himself.
  // If she walks off he stays where he is, turns at once, and lets her pass.
  let n = looks.length - 1
  while (n > 0 && looks[n][0] > t) n--
  const turned = n > 0 && looks[n - 1][1] !== looks[n][1]
  const [when, way] = turned ? looks[n] : [-99, Math.sin(turn) < 0 ? -1 : 1]
  const off = turned && Math.abs(at(when + 1.6)[0] - at(when)[0]) > 0.4
  const side = (s) => way * (turned ? lerp(-1, 1, ease((s - when - 0.35) / 1.9)) : 1)
  const place = (s) => at(s - 0.3)[0] - (one.gap ?? 0.72) * side(s)
  const pace = Math.abs(place(t + 0.05) - place(t - 0.05)) / 0.1
  const { object } = one.cosmos
  object.position.set(place(t), Math.min(0, y), 0.45)
  const k = clamp((t - when - (off ? 0.1 : 2)) / 0.6)
  object.rotation.y = way * (k > 0 ? 1 : -1) < 0 ? Math.PI : 0
  // At rest he only breathes
  one.cosmos.step(pace > 0.05 ? t : t * 0.12, Math.min(1, pace))
  one.cosmos.turn(k || 1)
}

export async function openPlay(canvas, build, { width, height, flow: current = FLOWS.held }) {
  const [pack] = await Promise.all([loadFigures(), loadCutouts()])
  const stage = openStage(canvas, { width, height, ratio: Math.min(window.devicePixelRatio || 1, 1.5) })
  const people = []
  const inksOf = new WeakMap()
  const places = []
  const seen = (x, y) => stage.seen(x, y)

  const play = {
    pack, stage, people, act: stage.sheets.act,
    length: 0,
    clears: [], // where the water stays clear, each of them by time: [x, y, size] or null
    drops: [], // [when, how long, x, y or null for the top, size, force: down, or up below 0]
    hits: [], // [when, x, y, force]
    dark: () => null, // light on black, [x, y, how far it has spread], and what drives it away again:
    dawn: () => null,
    lights: () => [], // [[x, y, size in metres, strength]]
    moon: () => null, // [x, y, size in metres]
    look: () => ({}), // see stage.js
    water: () => ({}), // see fluid.js
    each: () => {}, // anything else that moves
    air: () => 1, // how much everything drifts, 0 to 1

    // A place: dressed by `dress`, which gets groups for what stands near, far and burns.
    // shot: what the camera shows, [when, x, y, height of the picture], or a function of time
    place({ from, to, shot, dress, forms = 1.8, melts = 1 }) {
      const sets = Object.fromEntries(['mid', 'far', 'fires'].map((n) => [n, new Group()]))
      dress?.(sets)
      stage.sheets.mid.add(sets.mid)
      stage.sheets.far.add(sets.far)
      stage.fires.add(sets.fires)
      places.push({ from, to, sets, forms, melts, camera: typeof shot === 'function' ? shot : glide(shot) })
      places.sort((a, b) => a.from - b.from)
    },

    // make: from cast.js. from, to: when they are here. They form out of the ink and go
    // back into it, unless enters or leaves is false (when they walk in or out of the
    // picture). recede(t): how far back in the mist, 0 to 1. foot: [height, fade], only seen above it.
    // armed: [from, to]. strikes: [[from, to]] when their weapon paints. bow, nod, limp(t): how
    // far they lean, look down and hang their head. sheet: 'blaze' for a figure of fire.
    // The same person can come back later on: person(...).again({ path, from, to, ... }).
    person(make, { set, sheet = 'act', ...first } = {}) {
      const scene = stage.sheets[sheet]
      const one = make(pack, scene, set)
      one.eye = stage.camera.position
      const { figure } = one
      scene.add(figure.root)
      const own = figure.tweak
      const inks = new Set()
      inksOf.set(one, inks)
      const gather = () => {
        for (const thing of [one.weapon, one.resting, one.staff, ...(one.instrument ?? [])]) if (sheet === 'act') thing?.traverse((x) => x.layers.set(ARMS))
        for (const part of [figure.root, one.staff, one.cosmos?.object, ...(one.instrument ?? []), ...(one.things ?? [])]) part?.traverse((x) => { if (x.material?.uniforms?.uDensity) inks.add(x.material) })
      }
      one.stays = []
      one.fade = (k) => { for (const ink of inks) ink.uniforms.uDensity.value = k * (ink.userData.thin ?? 1) }
      figure.tweak = (t, bones) => {
        const { bow, nod, limp } = one.stay
        const calm = one.stay.path.calm ? one.stay.path.calm(t) : resting(one.stay.acts, t)
        if (calm > 0.01) figure.gather(0.62 * calm)
        const [b, n, l] = [(bow?.(t) ?? 0) + (one.stoop ?? 0), nod?.(t) ?? 0, limp?.(t) ?? 0]
        if (b || l) { figure.bend('spine_01', b * 0.4 + 0.35 * l); figure.bend('spine_03', b * 0.6 + 0.4 * l); figure.bend('neck_01', 0.35 * l) }
        if (b || l || n) figure.bend('Head', n - b * 0.7 + 0.45 * l)
        own?.(t, bones)
      }
      one.again = ({ path, doing, acts, stand, walk, from = -99, to = Infinity, enters = 0.9, leaves = 0.9, armed, strikes, brush = [0.25, 1], keep = 1, clean = true, recede, foot, ...more }) => {
        const stay = { path, acts: acts ?? path.acts?.(figure.size, doing, stand, pack.moves) ?? moves(path, doing, { size: figure.size, stand, walk }), from, to, enters, leaves, armedFrom: armed?.[0] ?? Infinity, armedTo: armed?.[1] ?? Infinity, strikes, keep, clean, recede, foot, ...more }
        if (armed) {
          one.weapon ??= one.armed()
          if (strikes && one.weapon && !one.brush) { one.brush = sweep(...brush); stage.sheets.stroke.add(one.brush.mesh) }
        }
        gather()
        one.stays.push(stay)
        one.stays.sort((a, b) => a.from - b.from)
        if (!one.stay) one.take(one.stays[0])
        return one
      }
      // Moves on to the next place they are at
      one.take = (stay, t) => {
        one.stay = stay
        const { path, acts, ...rest } = stay
        delete one.playing
        Object.assign(one, { playing: one.instrument ? () => 0 : undefined, recede: undefined, foot: undefined, strikes: undefined, unravel: undefined }, rest)
        for (const ink of inks) ink.uniforms.uFoot?.value.set(...(stay.foot ?? [-99, 0.1]))
        figure.path = path
        figure.acts = acts
      }
      people.push(one)
      return one.again(first)
    },

    // What the camera shows at a moment: [x, y, height]
    view: (t) => ([...places].reverse().find((p) => t >= p.from) ?? places[0]).camera(t),

    // An object among the people. how(t, object) moves it and returns how solid it is.
    // own: it takes care of how solid its parts are.
    thing(object, how, { sheet = 'act', sharp = true, own = false } = {}) {
      stage.sheets[sheet].add(object)
      if (sharp && sheet === 'act') object.traverse((x) => x.layers.set(ARMS))
      const inks = []
      if (!own) object.traverse((x) => { if (x.material?.uniforms?.uDensity) inks.push(x.material) })
      things.push((t) => {
        const k = how(t, object)
        object.visible = k > 0.01
        for (const ink of inks) ink.uniforms.uDensity.value = k
      })
      return object
    },
  }
  const things = []
  await build(play)

  const face = new Vector3()
  let place = null
  let size = [width, height]
  // For slower computers
  let last = 0
  let slow = 0
  let shown = 0

  // The scene says what the ink should do, the current how readily it does. Falling drops
  // are heavy and make their own way.
  // hush: 0 to 1, where the water should be calm whatever the current.
  const steer = ({ hush = 0, ...set }) => {
    const free = clamp((set.sink - 0.3) / 0.6)
    const now = Object.fromEntries(Object.entries(current).map(([key, value]) => [key, lerp(value, FLOWS.calm[key], hush)]))
    return {
      ...set,
      stir: set.stir * lerp(now.stir, 1, free), fade: set.fade * now.linger, burn: set.burn * (now.cool / 2.4) ** 0.6, cool: set.cool ?? now.cool, rise: set.rise ?? now.rise,
      calm: lerp(now.calm, 0.55, free), eddy: lerp(now.eddy, 7, free), drag: now.drag, pace: lerp(now.pace, 1, free),
    }
  }

  // reveal: how far the page covers the map, 0 to 1. heart: where from, in the picture.
  let [spread, leaving] = [0, false]
  function show(now, { reveal = 1, heart, fade = 1 } = {}) {
    // Ink comes before the paper, but does not stay behind when that goes
    if (reveal !== spread) leaving = reveal < spread
    spread = reveal
    // Scenes written to an older recording follow the new one as best they can
    const t = play.follow ? play.follow(now) : now
    play.now = t
    setBreeze(play.air(t))
    const eye = play.view(t)[1]
    for (const one of people) {
      const { figure } = one
      const stay = one.stays.find((x) => t < x.to) ?? one.stays.at(-1)
      if (stay !== one.stay) one.take(stay, t)
      const { from = -Infinity, to = Infinity } = one
      const seen = t >= from && t < to
      figure.root.visible = seen
      for (const thing of one.things ?? []) thing.visible = seen
      if (seen) { figure.pose(t); figure.root.position.y += level(eye, figure.root.position.z); figure.root.updateMatrixWorld(true) }
      if (one.cut && t >= one.from && t < one.to) one.after(t)
      const here = t >= one.from && t < one.to
      if (one.cosmos) one.cosmos.object.visible = here && !one.alone
      if (one.staff && (one.asleep || one.stay.path.flat?.(t))) one.staff.visible = false
      if (!here) { if (one.brush) one.brush.mesh.visible = false; continue }
      const armed = t >= one.armedFrom && t < one.armedTo
      if (one.weapon) one.weapon.visible = armed
      if (one.resting && !one.instrument) one.resting.visible = !armed
      if (one.cosmos && !one.alone && !one.asleep) follow(one, t)
      const solid = one.keep * (one.enters ? ease((t - one.from) / one.enters) : 1) * (one.leaves && one.to < Infinity ? 1 - ease((t - one.to + one.leaves) / one.leaves) : 1)
      one.solid = solid
      // Further back they are paler, and take less of the picture
      one.fade(solid * (1 - 0.56 * (one.recede?.(t) ?? 0)))
      if (one.unravel || one.undone) {
        const k = one.unravel ? clamp((t - one.unravel.at) / one.unravel.takes) : 0
        const { x = 0, y } = one.unravel ?? {}
        for (const ink of inksOf.get(one)) { ink.uniforms.uGone?.value.set(k, figure.root.position.y, figure.size, x); ink.uniforms.uDrawn?.value.set(y ?? 0, y === undefined ? 0 : 1) }
        one.undone = k > 0
      }
      // What they hold is gone before they are
      if (solid < 1) one.weapon?.traverse((x) => { if (x.material) x.material.uniforms.uDensity.value = solid ** 3 })
      if (one.brush) {
        if (armed && one.strikes?.some(([a, b]) => t >= a && t < b)) { one.brush.update(figure, one.weapon, t); figure.pose(t) } else one.brush.mesh.visible = false
      }
    }
    for (const step of things) step(t)
    play.each(t)

    const here = [...places].reverse().find((p) => t >= p.from) ?? places[0]
    const elsewhere = here !== place
    place = here
    for (const p of places) for (const set of Object.values(p.sets)) {
      set.visible = p === here
      if (set.visible) for (const it of set.children) { it.userData.y ??= it.position.y; it.position.y = it.userData.y + level(eye, it.position.z) }
    }
    stage.frame(...here.camera(t))

    const drops = play.drops.filter(([when, long]) => t >= when && t < when + long).slice(0, DROPS).map(([when, long, x, y, wide, force]) => {
      const age = t - when
      const [u, v] = seen(x, y ?? 0)
      const ebb = (1 - age / long) ** 0.4
      return y === null
        ? [u + 0.012 * Math.sin(age * 5 + x * 30), 1.02 - Math.min(0.42, age * 0.42), wide * (0.7 + 0.5 * Math.min(1, age * 2)), force * ebb]
        : [u, v, wide, force * ebb]
    })
    const hit = play.hits.find(([when]) => t >= when && t < when + 0.12)
    const { span } = { span: here.camera(t)[2] }
    // The eyes of beasts come first
    const faces = [...play.clears.map((at) => at(t)).filter(Boolean).map(([x, y, wide]) => [...seen(x, y), wide / span, 1]), ...people.filter((one) => one.clean && t >= one.from && t < one.to).map((one) => {
      const { matrixWorld } = one.figure.bones.Head
      face.setFromMatrixPosition(matrixWorld)
      const way = Math.sin(one.figure.root.rotation.y)
      return [...seen(face.x + way * 0.2 * one.figure.size, face.y + 0.13 * one.figure.size), (0.34 / span) * one.figure.size, 0.9 * (one.solid ?? 1) * (1 - (one.turns ?? 0))]
    })].slice(0, 5)
    const formed = ease((t - here.from - 0.15) / here.forms) * (here.to < Infinity ? 1 - ease((t - here.to + here.melts) / here.melts) : 1)
    const lights = play.lights(t).slice(0, LIGHTS).map(([x, y, wide, strength]) => [...seen(x, y), wide / span, strength])
    const moon = play.moon(t)
    const [dark, dawn] = [play.dark(t), play.dawn(t)].map((at) => at && [...seen(at[0], at[1]), 0, at[2]])
    const { water, pool, ...look } = play.look(t)
    // In metres there, in the picture here
    const open = pool && [...seen(pool[0], pool[1]), seen(pool[2], 0)[0] - seen(0, 0)[0], seen(0, pool[3])[1] - seen(0, 0)[1], pool[4]]
    stage.render(t, {
      sun: [0.55, 0.6], form: [formed, formed, 1], ground: formed, lights, dark: dark ?? undefined, dawn: dawn ?? undefined, moon: moon ? [...seen(moon[0], moon[1]), moon[2] / span] : undefined, pool: open, ...look,
      reveal, leaving, heart, fade: fade * (look.fade ?? 1),
      water: steer({ drops, faces, elsewhere, burst: hit && [...seen(hit[1], hit[2]), 0.3 / span, hit[3]], stir: 0.5, sink: 0.15, fill: 6, town: 2.6 * formed, burn: 0, leave: 0.5, fade: 1.9, ...water }),
    })

    // Too slow for a second or so? Then a lighter picture
    const clock = performance.now()
    const gap = clock - last
    if (last && gap < 4000 && !document.hidden && ++shown > 3) {
      slow = Math.max(0, slow + (gap > SLOW ? gap : -gap * 0.5))
      if (slow > 1400 && stage.level < LIGHTEST) { stage.setLevel(stage.level + 1, ...size); slow = 0; shown = 0 }
    }
    last = clock
  }

  stage.warm()
  return {
    show, stage, people,
    setFlow(next) { current = next },
    length: play.length,
    resize(w, h) { size = [w, h]; stage.resize(w, h) },
    close() { stage.close() },
  }
}
