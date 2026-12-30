import { Bone, BufferAttribute, BufferGeometry, Group, Matrix4, Object3D, Quaternion, QuaternionKeyframeTrack, Skeleton, SkinnedMesh, Vector3, VectorKeyframeTrack } from 'three'
import { finer } from './finer'
import { inkMaterial } from './ink'

// Figures on one shared skeleton, from public/ink/figures.bin (made by
// scripts/build-ink-figures.mjs). Where they are and what they do follows from the time
// alone: any moment can be shown on its own.

let loading = null
export function loadFigures() {
  loading ??= fetch('/ink/figures.bin').then((r) => {
    if (!r.ok) throw new Error(`figures.bin: ${r.status}`)
    return r.arrayBuffer()
  }).then(unpack)
  loading.catch(() => { loading = null }) // the next one may try again
  return loading
}

function unpack(buffer) {
  const size = new DataView(buffer).getUint32(0, true)
  const { parts, bodies, moves } = JSON.parse(new TextDecoder().decode(new Uint8Array(buffer, 4, size)))
  const read = (Kind, [at, count]) => new Kind(buffer, 4 + size + at, count)
  const pack = { bodies, parts: {}, moves: {} }
  for (const [name, part] of Object.entries(parts)) {
    const geometry = new BufferGeometry()
    geometry.setAttribute('position', new BufferAttribute(Float32Array.from(read(Uint16Array, part.position), (v, i) => (v / 65535) * part.span + part.low[i % 3]), 3))
    geometry.setAttribute('normal', new BufferAttribute(Float32Array.from(read(Int8Array, part.normal), (v) => v / 127), 3))
    geometry.setAttribute('skinIndex', new BufferAttribute(read(Uint8Array, part.bone), 4))
    geometry.setAttribute('skinWeight', new BufferAttribute(read(Uint8Array, part.weight), 4, true))
    geometry.setIndex(new BufferAttribute(read(Uint16Array, part.index), 1))
    const inverse = read(Float32Array, part.inverse)
    pack.parts[name] = { geometry, joints: part.joints, inverses: part.joints.map((_, i) => new Matrix4().fromArray(inverse, i * 16)) }
  }
  for (const [name, { duration, tracks }] of Object.entries(moves)) {
    pack.moves[name] = {
      duration,
      tracks: tracks.map(([bone, turns, times, values]) => ({
        bone, turns: !!turns,
        at: (turns
          ? new QuaternionKeyframeTrack('.quaternion', [...read(Float32Array, times)], Array.from(read(Int16Array, values), (v) => v / 32767))
          : new VectorKeyframeTrack('.position', [...read(Float32Array, times)], [...read(Float32Array, values)])).createInterpolant(),
      })),
    }
  }
  return pack
}

const UP = new Vector3(0, 1, 0)
const AHEAD = new Vector3(0, 0, 1)

export const clamp = (k) => Math.min(1, Math.max(0, k))
export const ease = (k) => { const c = clamp(k); return c * c * (3 - 2 * c) }
export const lerp = (a, b, k) => a + (b - a) * k

// parts: names in the pack, the body first. swell: how much fuller (or thinner, below 0)
// the body is. stretch: { bone name: how much longer }.
// fine: with rounder outlines, for those who are looked at. bare: only the skeleton.
export function buildFigure(pack, { parts, swell = 0, stretch = {}, size = 1, fine = true, bare = false }) {
  const bones = {}
  const list = pack.bodies[parts[0]].map(([name, , x, y, z, a, b, c, d]) => {
    const bone = new Bone()
    bone.name = name
    bone.position.set(x, y, z)
    bone.quaternion.set(a, b, c, d)
    bones[name] = bone
    return bone
  })
  const root = new Group()
  pack.bodies[parts[0]].forEach(([, parent], i) => (parent < 0 ? root : list[parent]).add(list[i]))
  const ink = inkMaterial({ swell })
  if (!bare) for (const name of parts) {
    const part = pack.parts[name]
    if (!part) throw new Error(`No such part: ${name}`)
    const mesh = new SkinnedMesh(fine ? (part.finer ??= finer(part.geometry)) : part.geometry, ink)
    mesh.bind(new Skeleton(part.joints.map((b) => bones[b]), part.inverses), new Matrix4())
    mesh.frustumCulled = false
    root.add(mesh)
  }
  root.scale.setScalar(size)
  root.rotation.order = 'ZYX' // tilts in the picture, whichever way they look

  // Longer legs lift the hips
  const hips = ((stretch.calf_l ?? 1) + (stretch.foot_l ?? 1)) / 2
  const rest = {}
  for (const [name, bone] of Object.entries(bones)) {
    if (stretch[name]) bone.position.multiplyScalar(stretch[name])
    rest[name] = { position: bone.position.clone(), quaternion: bone.quaternion.clone() }
  }
  root.updateMatrixWorld(true)
  const upright = bones.Head.getWorldQuaternion(new Quaternion()).invert()
  const [heading, body, back] = [new Quaternion(), new Quaternion(), new Quaternion()]
  const ahead = new Vector3()
  // A shadow has no face unless it is seen from the side: turns the head to where the
  // body is going
  const profile = () => {
    const { Head: head } = bones
    head.getWorldQuaternion(heading)
    body.copy(root.quaternion).invert()
    ahead.set(0, 0, 1).applyQuaternion(back.copy(body).multiply(heading).multiply(upright))
    const aside = Math.atan2(ahead.x, ahead.z)
    if (Math.abs(aside) > 1.5) return // lying down, or thrown about
    heading.premultiply(body).premultiply(back.setFromAxisAngle(UP, -0.9 * aside)).premultiply(root.quaternion)
    head.quaternion.copy(head.parent.getWorldQuaternion(back).invert().multiply(heading))
    head.updateMatrixWorld(true)
  }
  const turned = new Quaternion()
  const moved = new Vector3()
  // Sets every bone to a moment of a movement, or part of the way there
  const apply = (name, time, weight) => {
    const move = pack.moves[name]
    if (!move) throw new Error(`No such movement: ${name}`)
    for (const { bone, turns, at } of move.tracks) {
      const target = bones[bone]
      const value = at.evaluate(time)
      if (turns) target.quaternion.slerp(turned.fromArray(value), weight)
      else target.position.lerp(moved.fromArray(value).multiplyScalar(hips), weight)
    }
  }

  const figure = {
    root, bones, ink, size,
    // acts: [from, move, { speed, start, loop, blend, clock }], in order. Each lasts until
    // the next. clock(t): where in the movement they are, for steps that follow the ground.
    acts: [[-99, 'Idle_Loop']], path: () => [0, 0, 0, 0], tweak: null,
    pose(t) {
      let at = 0
      while (at < figure.acts.length - 1 && figure.acts[at + 1][0] <= t) at++
      for (const name in rest) { bones[name].position.copy(rest[name].position); bones[name].quaternion.copy(rest[name].quaternion) }
      const play = (i, weight) => {
        const [from, name, { speed = 1, start = 0, clock, loop = /Loop$|_Idle$/.test(name) } = {}] = figure.acts[i]
        const duration = pack.moves[name]?.duration ?? 1
        const time = clock ? clock(t) : start + (t - from) * speed
        apply(name, loop ? ((time % duration) + duration) % duration : Math.min(duration, Math.max(0, time)), weight)
      }
      const blend = figure.acts[at][2]?.blend ?? 0.25
      const k = at ? ease((t - figure.acts[at][0]) / blend) : 1
      if (k < 1) play(at - 1, 1)
      play(at, k)
      const [x, y, z, turn, tilt = 0] = figure.path(t)
      root.position.set(x, y, z)
      root.rotation.set(0, turn, tilt)
      root.updateMatrixWorld(true)
      profile()
      if (figure.tweak) { figure.tweak(t, bones); root.updateMatrixWorld(true) }
      // A flat head is never seen from the edge, not even while they turn around
      if (figure.flat) { figure.flat.rotation.y = (turn >= 0 ? 1 : -1) * Math.PI / 2 - Math.max(-Math.PI / 2, Math.min(Math.PI / 2, turn)); figure.flat.updateMatrixWorld(true) }
    },
    // Leads a hand to a place in the world, with the elbow towards `pole`
    lead(side, target, pole) {
      const [upper, lower, hand] = ['upperarm', 'lowerarm', 'hand'].map((n) => bones[`${n}_${side}`])
      const [a, b, c] = [upper, lower, hand].map((bone) => new Vector3().setFromMatrixPosition(bone.matrixWorld))
      const [long, short] = [a.distanceTo(b), b.distanceTo(c)]
      const way = target.clone().sub(a)
      const far = Math.min(way.length(), (long + short) * 0.999)
      way.normalize()
      const along = (long * long - short * short + far * far) / (2 * far)
      const bend = pole.clone().sub(a)
      bend.addScaledVector(way, -bend.dot(way)).normalize()
      const elbow = a.clone().addScaledVector(way, along).addScaledVector(bend, Math.sqrt(Math.max(0, long * long - along * along)))
      const swing = (bone, from, to, end) => {
        const turn = new Quaternion().setFromUnitVectors(from.sub(to).normalize(), end.clone().sub(to).normalize())
        const world = bone.getWorldQuaternion(new Quaternion()).premultiply(turn)
        bone.quaternion.copy(bone.parent.getWorldQuaternion(new Quaternion()).invert().multiply(world))
        bone.updateMatrixWorld(true)
      }
      swing(upper, b.clone(), a, elbow)
      const at = new Vector3().setFromMatrixPosition(lower.matrixWorld)
      swing(lower, new Vector3().setFromMatrixPosition(hand.matrixWorld), at, a.clone().addScaledVector(way, far))
    },
    // Bends a joint in the picture: forwards above 0, whichever way they look
    bend(name, angle) {
      const bone = bones[name]
      const world = bone.getWorldQuaternion(new Quaternion()).premultiply(new Quaternion().setFromAxisAngle(AHEAD, -angle * Math.sign(Math.sin(root.rotation.y) || 1)))
      bone.quaternion.copy(bone.parent.getWorldQuaternion(new Quaternion()).invert().multiply(world))
      bone.updateMatrixWorld(true)
    },
    // Turns a bone so that its child lies in a direction in the picture. k: how much of the way.
    aim(name, child, x, y, k = 1) {
      const bone = bones[name]
      const from = new Vector3().setFromMatrixPosition(bone.matrixWorld)
      const way = new Vector3().setFromMatrixPosition(bones[child].matrixWorld).sub(from).normalize()
      const turn = new Quaternion().slerp(new Quaternion().setFromUnitVectors(way, new Vector3(x, y, 0).normalize()), k)
      const world = bone.getWorldQuaternion(new Quaternion()).premultiply(turn)
      bone.quaternion.copy(bone.parent.getWorldQuaternion(new Quaternion()).invert().multiply(world))
      bone.updateMatrixWorld(true)
    },
    // Turns a bone around its own length, until what lies between two others points towards
    // the page or away from it: a hand is then seen from the side
    roll(name, child, a, b, tilt = 0, k = 1) {
      const bone = bones[name]
      const at = (n) => new Vector3().setFromMatrixPosition(bones[n].matrixWorld)
      const along = at(child).sub(at(name)).normalize()
      const row = at(b).sub(at(a))
      row.addScaledVector(along, -row.dot(along)).normalize()
      const want = new Vector3(0, tilt, Math.sign(row.z) || 1)
      want.addScaledVector(along, -want.dot(along)).normalize()
      const angle = Math.atan2(along.dot(new Vector3().crossVectors(row, want)), row.dot(want)) * k
      const world = bone.getWorldQuaternion(new Quaternion()).premultiply(new Quaternion().setFromAxisAngle(along, angle))
      bone.quaternion.copy(bone.parent.getWorldQuaternion(new Quaternion()).invert().multiply(world))
      bone.updateMatrixWorld(true)
    },
    // Stands with the feet closer together than somebody ready to run. k: how much.
    gather(k) {
      const low = () => Math.min(bones.foot_l.matrixWorld.elements[13], bones.foot_r.matrixWorld.elements[13])
      const before = low()
      for (const side of ['l', 'r']) {
        const foot = bones[`foot_${side}`]
        foot.getWorldQuaternion(back)
        const flat = back.clone()
        figure.aim(`thigh_${side}`, `calf_${side}`, 0, -1, k)
        figure.aim(`calf_${side}`, `foot_${side}`, 0, -1, k * 0.8)
        foot.quaternion.copy(foot.parent.getWorldQuaternion(back).invert().multiply(flat))
        foot.updateMatrixWorld(true)
      }
      root.position.y += before - low()
      root.updateMatrixWorld(true)
    },
    hold(bone, object) { const grip = new Object3D(); grip.add(object); bones[bone].add(grip); return grip },
  }
  return figure
}
