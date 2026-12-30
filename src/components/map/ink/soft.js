import { BufferAttribute, BufferGeometry, Matrix4, Mesh, Vector3 } from 'three'
import { clothMaterial, inkMaterial } from './ink'
import { hash } from './hash'

// Everything that is not bone: cloth, hair and fur. The puppets move stiffly, and this
// drifts after them as if the air were water.
//
// It is simulated, so it does have a memory. To show any other moment than the next one,
// it starts a little earlier and lets everything hang and settle first.

let STEP = 1 / 60
let ITERATIONS = 6
let BEHIND = 4 // steps it catches up at most. Any more would only make it later still.
const SETTLE = 1.6
const CAPSULES = [
  ['pelvis', 'spine_03', 0.135], ['spine_03', 'neck_01', 0.13], ['thigh_l', 'calf_l', 0.08], ['calf_l', 'foot_l', 0.06], ['thigh_r', 'calf_r', 0.08], ['calf_r', 'foot_r', 0.06],
  ['upperarm_l', 'lowerarm_l', 0.055], ['upperarm_r', 'lowerarm_r', 0.055], ['lowerarm_l', 'hand_l', 0.045], ['lowerarm_r', 'hand_r', 0.045],
]

// level: 0 for the full picture, 2 for slow computers
export function easeSoft(level) {
  STEP = [1 / 60, 1 / 40, 1 / 30][level]
  ITERATIONS = [6, 5, 4][level]
  BEHIND = [4, 3, 2][level]
}

// Slow swirls that carry everything along, with a gust now and then
function windAt(x, y, z, t, out) {
  const gust = 0.65 + 0.35 * Math.sin(t * 0.7) + 0.3 * Math.sin(t * 1.9 + 1)
  out[0] = gust * (0.55 + 0.9 * Math.sin(y * 2.3 + t * 1.1 + z) + 0.5 * Math.sin(x * 3.1 - t * 1.7 + y * 4.2))
  out[1] = gust * (0.25 + 0.55 * Math.sin(x * 2.7 + t * 1.3) + 0.35 * Math.sin(y * 3.7 - t * 2.1 + x))
  out[2] = gust * 0.6 * Math.sin(x * 1.9 + y * 2.9 - t * 1.2)
}
const wind = [0, 0, 0]
// How much of it there is. Without any, what hangs comes to rest: then only what moves is
// seen to move.
let breeze = 1
export const setBreeze = (k) => { breeze = k }
export const breezeAt = (x, y, t) => { windAt(x, y, 0, t, wind); return [wind[0] * breeze, wind[1] * breeze] }

class Particles {
  constructor(count, { gravity = 4.2, drag = 2.4, blow = 1, solid = true }) {
    Object.assign(this, { count, gravity, drag, blow, solid, links: [] })
    this.at = new Float32Array(count * 3)
    this.was = new Float32Array(count * 3)
    this.shown = new Float32Array(count * 3)
    this.home = Array.from({ length: count }, () => ({ bone: null, x: 0, y: 0, z: 0 }))
    this.held = new Float32Array(count) // how strongly it is pulled home, 1 for pinned
  }

  link(a, b, stiff = 1) { this.links.push([a, b, 0, stiff]) }

  // Bone space from the figure at rest, and how long every thread is
  fasten(figure, points) {
    const inverse = new Map()
    figure.root.updateMatrixWorld(true)
    const p = new Vector3()
    points.forEach(([bone, x, y, z], i) => {
      if (!inverse.has(bone)) inverse.set(bone, new Matrix4().copy(figure.bones[bone].matrixWorld).invert())
      p.set(x, y, z).applyMatrix4(figure.root.matrixWorld).toArray(this.at, i * 3)
      p.applyMatrix4(inverse.get(bone))
      this.home[i] = { bone: figure.bones[bone], x: p.x, y: p.y, z: p.z }
    })
    for (const l of this.links) l[2] = Math.hypot(...[0, 1, 2].map((k) => this.at[l[0] * 3 + k] - this.at[l[1] * 3 + k]))
    this.pull = [...this.held.keys()].filter((i) => this.held[i] > 0)
    this.bones = new Map(this.home.map(({ bone }) => [bone, new Matrix4()]))
    // Flat lists, since these are walked through hundreds of times a second
    const free = (i) => (this.held[i] >= 1 ? 0 : 1)
    const links = this.links.filter(([a, b]) => free(a) + free(b))
    this.ends = new Uint16Array(links.flatMap(([a, b]) => [a * 3, b * 3]))
    this.threads = new Float32Array(links.flatMap(([a, b, rest, stiff]) => { const n = free(a) + free(b); return [rest, (stiff * free(a)) / n, (stiff * free(b)) / n] }))
    this.links = null
  }

  homeOf(i, out) {
    const { bone, x, y, z } = this.home[i]
    const e = bone.matrixWorld.elements
    out[0] = e[0] * x + e[4] * y + e[8] * z + e[12]
    out[1] = e[1] * x + e[5] * y + e[9] * z + e[13]
    out[2] = e[2] * x + e[6] * y + e[10] * z + e[14]
  }

  reset() {
    for (let i = 0; i < this.count; i++) { this.homeOf(i, wind); this.at.set(wind, i * 3) }
    this.was.set(this.at)
    this.shown.set(this.at)
  }

  // Remembers where the bones are, and brings everything along if they turn up elsewhere
  remember() { for (const [bone, m] of this.bones) m.copy(bone.matrixWorld) }

  carry() {
    for (const [bone, m] of this.bones) m.invert().premultiply(bone.matrixWorld)
    for (let i = 0; i < this.count; i++) {
      const e = this.bones.get(this.home[i].bone).elements
      for (const list of [this.at, this.was]) {
        const [x, y, z] = [list[i * 3], list[i * 3 + 1], list[i * 3 + 2]]
        for (let k = 0; k < 3; k++) list[i * 3 + k] = e[k] * x + e[4 + k] * y + e[8 + k] * z + e[12 + k]
      }
    }
  }

  step(t, capsules, floor) {
    const { at, was, held, ends, threads, count } = this
    this.shown.set(at)
    const drag = Math.exp(-this.drag * STEP)
    for (let i = 0; i < count; i++) {
      if (held[i] >= 1) continue
      const o = i * 3
      windAt(at[o], at[o + 1], at[o + 2], t, wind)
      for (let k = 0; k < 3; k++) {
        const v = (at[o + k] - was[o + k]) / STEP
        const air = wind[k] * this.blow * breeze
        was[o + k] = at[o + k]
        at[o + k] += (air + (v - air) * drag) * STEP
      }
      at[o + 1] -= this.gravity * STEP * STEP
    }
    for (const i of this.pull) {
      this.homeOf(i, wind)
      const o = i * 3
      for (let k = 0; k < 3; k++) at[o + k] += (wind[k] - at[o + k]) * held[i]
      if (held[i] >= 1) for (let k = 0; k < 3; k++) was[o + k] = at[o + k]
    }
    for (let n = 0; n < ITERATIONS; n++) {
      for (let l = 0, m = 0; l < ends.length; l += 2, m += 3) {
        const i = ends[l]
        const j = ends[l + 1]
        const x = at[j] - at[i]
        const y = at[j + 1] - at[i + 1]
        const z = at[j + 2] - at[i + 2]
        const d = Math.sqrt(x * x + y * y + z * z) || 1e-6
        const k = (d - threads[m]) / d
        const a = k * threads[m + 1]
        const b = k * threads[m + 2]
        at[i] += x * a; at[i + 1] += y * a; at[i + 2] += z * a
        at[j] -= x * b; at[j + 1] -= y * b; at[j + 2] -= z * b
      }
      if (this.solid && (n === ITERATIONS - 1 || n === 2)) this.collide(capsules, floor)
    }
  }

  collide(capsules, floor) {
    const { at, was, held, count } = this
    for (let i = 0; i < count; i++) {
      if (held[i] >= 0.5) continue
      const o = i * 3
      for (const c of capsules) {
        const px = at[o] - c[0]
        const py = at[o + 1] - c[1]
        const pz = at[o + 2] - c[2]
        const k = Math.min(1, Math.max(0, (px * c[3] + py * c[4] + pz * c[5]) / c[6]))
        const x = px - c[3] * k
        const y = py - c[4] * k
        const z = pz - c[5] * k
        const d2 = x * x + y * y + z * z
        if (d2 < c[7] * c[7] && d2 > 1e-9) {
          const out = c[7] / Math.sqrt(d2) - 1
          at[o] += x * out; at[o + 1] += y * out; at[o + 2] += z * out
        }
      }
      if (at[o + 1] < floor) {
        at[o + 1] = floor
        was[o] += (at[o] - was[o]) * 0.5
        was[o + 2] += (at[o + 2] - was[o + 2]) * 0.5
      }
    }
  }
}

// Cloth. edge: where it is fastened, as [bone, x, y, z] on the figure at rest, in metres.
// flare: how much wider it is at the hem. shreds: from how far down it is torn into strips,
// 1 for whole. thick: how little light gets through. pinned: stiff, as a collar.
export function wear(actor, scene, { edge, length, rows = 16, flare = 0.12, middle = [0, 0], closed = false, shreds = 1, thick = 1.1, pinned = false, seed = 1, ...air }) {
  const { figure } = actor
  const columns = edge.length
  const soft = new Particles(columns * (rows + 1), air)
  const id = (r, c) => r * columns + (closed ? ((c % columns) + columns) % columns : c)
  const last = closed ? columns : columns - 1
  // Strips of three or so columns, each torn off at its own length
  const cut = []
  const end = []
  let reach = 1
  for (let c = 0; c < columns; c++) {
    cut[c] = shreds < 1 && hash(seed + c * 3.1) > 0.42 ? Math.round(rows * (shreds + (1 - shreds) * 0.7 * hash(seed + c))) : rows + 1
    if (c && cut[c - 1] <= rows) reach = 1 - (1 - shreds) * 0.85 * hash(seed + c * 7)
    end[c] = shreds < 1 ? Math.max(cut[c] > rows ? 2 : cut[c], Math.round(rows * reach)) : rows
  }
  const points = []
  for (let r = 0; r <= rows; r++) for (let c = 0; c < columns; c++) {
    const [bone, x, y, z] = edge[c]
    const u = r / rows
    const [ox, oz] = [x - middle[0], z - middle[1]]
    const d = Math.hypot(ox, oz) || 1
    points.push([bone, x + (ox / d) * flare * u, y - length * u, z + (oz / d) * flare * u])
    soft.held[id(r, c)] = pinned || r === 0 ? 1 : 0
  }
  const index = []
  for (let r = 0; r <= rows; r++) for (let c = 0; c < columns; c++) {
    if (r < rows) soft.link(id(r, c), id(r + 1, c))
    if (r < rows - 1) soft.link(id(r, c), id(r + 2, c), 0.25)
    if (c >= last || r >= cut[c]) continue
    soft.link(id(r, c), id(r, c + 1), 0.9)
    if (r < rows) { soft.link(id(r, c), id(r + 1, c + 1), 0.35); soft.link(id(r, c + 1), id(r + 1, c), 0.35) }
    if (r < Math.min(rows, end[c])) index.push(id(r, c), id(r + 1, c), id(r, c + 1), id(r, c + 1), id(r + 1, c), id(r + 1, c + 1))
  }
  soft.fasten(figure, points)
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new BufferAttribute(new Float32Array(soft.count * 3), 3))
  geometry.setIndex(index)
  const mesh = new Mesh(geometry, clothMaterial(thick))
  mesh.frustumCulled = false
  scene.add(mesh)
  // Torn strips narrow towards a point
  const strips = []
  for (let c = 0, first = 0; c < columns; c++) {
    if (cut[c] > rows && c < columns - 1) continue
    const tip = Math.max(...end.slice(first, Math.max(first + 1, c)))
    if (shreds < 1 && c > first) strips.push({ first, last: c, from: Math.min(rows - 1, Math.max(...cut.slice(Math.max(0, first - 1), c + 1).filter((v) => v <= rows), 1)), tip })
    first = c + 1
  }
  soft.write = (k) => {
    const out = geometry.attributes.position
    const p = out.array
    for (let i = 0; i < p.length; i++) p[i] = soft.shown[i] + (soft.at[i] - soft.shown[i]) * k
    for (const { first, last: final, from, tip } of strips) {
      const middleOf = (first + final) >> 1
      for (let row = from; row <= rows; row++) {
        const u = Math.min(1, (row - from) / Math.max(1, tip - from))
        const narrow = u * u * 0.96
        const m = id(row, middleOf) * 3
        const [mx, my, mz] = [p[m], p[m + 1], p[m + 2]]
        for (let c = first; c <= final; c++) {
          const i = id(row, c) * 3
          p[i] += (mx - p[i]) * narrow
          p[i + 1] += (my - p[i + 1]) * narrow
          p[i + 2] += (mz - p[i + 2]) * narrow
        }
      }
    }
    out.needsUpdate = true
    geometry.computeVertexNormals()
  }
  soft.mesh = mesh
  actor.soft.push(soft)
  return mesh
}

// Hair and fur: loose strands from [x, y, z] in the direction [dx, dy, dz].
// hold: how well it keeps its shape at the root, 0 to 1.
export function grow(actor, scene, bone, list, { hold = 0.5, joints = 7, solid = false, ...air } = {}) {
  const { figure } = actor
  const soft = new Particles(list.length * joints, { gravity: 3.4, drag: 3, solid, ...air })
  const points = []
  list.forEach(([x, y, z, dx, dy, dz, length], s) => {
    const d = Math.hypot(dx, dy, dz) || 1
    for (let j = 0; j < joints; j++) {
      const u = j / (joints - 1)
      points.push([bone, x + (dx / d) * length * u, y + (dy / d) * length * u, z + (dz / d) * length * u])
      const i = s * joints + j
      soft.held[i] = j < 1 ? 1 : j === 1 ? 0.5 * hold + 0.1 : hold * 0.22 * (1 - u) ** 2
      if (j) soft.link(i - 1, i)
      // Hair bends, but does not kink
      if (j > 1) soft.link(i - 2, i, 0.75)
      if (j > 2) soft.link(i - 3, i, 0.35)
    }
  })
  soft.fasten(figure, points)
  const SIDES = 4
  const positions = new Float32Array(soft.count * SIDES * 3)
  const index = []
  list.forEach((_, s) => {
    for (let j = 0; j < joints - 1; j++) for (let k = 0; k < SIDES; k++) {
      const [a, b] = [(s * joints + j) * SIDES + k, (s * joints + j) * SIDES + ((k + 1) % SIDES)]
      index.push(a, b, a + SIDES, b, b + SIDES, a + SIDES)
    }
  })
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new BufferAttribute(positions, 3))
  geometry.setAttribute('normal', new BufferAttribute(new Float32Array(positions.length).fill(0.577), 3))
  geometry.setIndex(index)
  const mesh = new Mesh(geometry, inkMaterial({ skinned: false, rim: 0 }))
  mesh.frustumCulled = false
  scene.add(mesh)
  const now = new Float32Array(soft.count * 3)
  const circle = Array.from({ length: SIDES }, (_, q) => [Math.cos((q / SIDES) * Math.PI * 2), Math.sin((q / SIDES) * Math.PI * 2)])
  const taper = Array.from({ length: joints }, (_, j) => { const u = j / (joints - 1); return (1 - u ** 1.6) * (0.75 + 1.2 * u * (1 - u)) })
  soft.write = (k) => {
    for (let i = 0; i < now.length; i++) now[i] = soft.shown[i] + (soft.at[i] - soft.shown[i]) * k
    for (let s = 0, i = 0, o = 0; s < list.length; s++) {
      const thick = list[s][7] * figure.size
      for (let j = 0; j < joints; j++, i += 3) {
        const a = j < joints - 1 ? i : i - 3
        let x = now[a + 3] - now[a]
        let y = now[a + 4] - now[a + 1]
        let z = now[a + 5] - now[a + 2]
        const d = Math.sqrt(x * x + y * y + z * z) || 1
        x /= d; y /= d; z /= d
        // Two directions across the strand
        const flat = Math.sqrt(x * x + y * y) || 1
        const [sx, sy] = [y / flat, -x / flat]
        const [ux, uy, uz] = [-z * sy, z * sx, x * sy - y * sx]
        const r = thick * taper[j] + 0.0008
        for (let q = 0; q < SIDES; q++, o += 3) {
          const c = circle[q][0] * r
          const n = circle[q][1] * r
          positions[o] = now[i] + sx * c + ux * n
          positions[o + 1] = now[i + 1] + sy * c + uy * n
          positions[o + 2] = now[i + 2] + uz * n
        }
      }
    }
    geometry.attributes.position.needsUpdate = true
  }
  soft.mesh = mesh
  actor.soft.push(soft)
  return mesh
}

function capsulesOf({ bones, size }) {
  return CAPSULES.map(([a, b, r]) => {
    const [p, q] = [bones[a].matrixWorld.elements, bones[b].matrixWorld.elements]
    const [x, y, z] = [q[12] - p[12], q[13] - p[13], q[14] - p[14]]
    return [p[12], p[13], p[14], x, y, z, x * x + y * y + z * z || 1e-6, r * size]
  })
}

// Shows a figure, and everything soft on it, at the moment t
export function flow(actor, t) {
  const { figure, soft } = actor
  // Whoever enters later (`from`) waits out of sight, long enough for everything to hang still
  const { from = -Infinity, to = Infinity } = actor
  const seen = t >= from && t < to
  figure.root.visible = seen
  for (const thing of actor.things ?? []) thing.visible = seen
  for (const one of soft) one.mesh.visible = seen
  if (t < from - SETTLE || t >= to) { actor.now = undefined; return }
  if (soft.length) {
    // Somewhere else all at once, but in the same clothes
    if (actor.taken) { for (const s of soft) s.remember(); figure.path = actor.taken.path; figure.acts = actor.taken.acts; figure.pose(t); for (const s of soft) s.carry(); actor.now = t; actor.taken = null }
    let settling = false
    if (actor.now === undefined || t < actor.now - STEP * 1.5 || t > actor.now + 1.2) {
      actor.now = seen ? Math.max(from - SETTLE, t - SETTLE) : from - SETTLE
      figure.pose(actor.now)
      for (const s of soft) s.reset()
      settling = true
    }
    while (actor.now < t) {
      const [x, , z] = figure.path(actor.now)
      if (!settling) actor.now = Math.max(actor.now, t - BEHIND * STEP)
      const [nx, , nz] = figure.path(actor.now + STEP)
      // After a cut they stand somewhere else, in another pose
      const cut = Math.hypot(nx - x, nz - z) > 0.3
      if (cut) for (const s of soft) s.remember()
      actor.now += STEP
      figure.pose(actor.now)
      if (cut) for (const s of soft) s.carry()
      const capsules = capsulesOf(figure)
      // Those who come up out of the ground bring their own floor
      const floor = 0.02 + (actor.foot === undefined ? 0 : Math.min(0, figure.root.position.y))
      for (const s of soft) s.step(actor.now, capsules, floor)
    }
    const k = 1 - Math.min(1, (actor.now - t) / STEP)
    for (const s of soft) s.write(k)
  }
  figure.pose(t)
}

// A ring around the waist, or part of one: from and to in turns, 0 is in front
export const around = (bone, y, radiusX, radiusZ, columns, from = 0, to = 1) => Array.from({ length: columns }, (_, i) => {
  const a = (from + (to - from) * (i / (to - from >= 1 ? columns : columns - 1))) * Math.PI * 2
  return [bone, Math.sin(a) * radiusX, y, Math.cos(a) * radiusZ]
})
