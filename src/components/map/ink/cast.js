import { Group, Mesh, SphereGeometry, Vector3 } from 'three'
import { buildFigure } from './figure'
import { hash } from './hash'
import { inkMaterial } from './ink'
import { giveHead } from './people'
import { SAMUEL } from '../scenes/cast'
import { axe, bow, crystalStaff, grip, raccoon, spikes, staff, sword, violin, wearOn } from './props'
import { around, grow, wear } from './soft'

const wearing = (who, ...parts) => parts.map((p) => `${who} ${p}`)
// Longer and thinner than life, as puppets are
const PUPPET = { calf_l: 1.15, calf_r: 1.15, foot_l: 1.17, foot_r: 1.17, lowerarm_l: 1.14, lowerarm_r: 1.14, hand_l: 1.16, hand_r: 1.16, neck_01: 1.08, Head: 1.15 }
const EARS = [[0.075, 1.68, -0.03, 0.8, 0.55, -0.65, 0.15, 0.02], [-0.075, 1.68, -0.03, -0.8, 0.55, -0.65, 0.15, 0.02]]
const many = (n, make) => Array.from({ length: n }, (_, i) => make(i, i / (n - 1)))
const between = (seed, a, b) => a + (b - a) * hash(seed)

// Part of a circle around the neck or shoulders, open in front. gap: how much, in half turns
const collar = (bone, y, radius, columns, gap = 0.28) => many(columns, (_, k) => {
  const a = Math.PI * (gap + k * (2 - gap * 2))
  return [bone, Math.sin(a) * radius, y, -0.03 + Math.cos(a) * radius * 0.85]
})
const across = (bone, y, columns, { width = 0.2, depth = 0.13, from = 0.6 } = {}) => many(columns, (_, k) => {
  const a = Math.PI * (from + k * (2 - from * 2))
  return [bone, Math.sin(a) * width, y, -0.05 + Math.cos(a) * depth]
})

export function odd(pack, scene, { left = false } = {}) {
  const figure = buildFigure(pack, { parts: ['man', ...wearing('man', 'Ranger_Body', 'Ranger_Arms', 'Ranger_Legs', 'Ranger_Feet_Boots', 'Ranger_Body_Belts', 'Ranger_Arms_Bracer', 'Ranger_Acc_Pauldron'), 'hair SimpleParted'], stretch: PUPPET, swell: -0.016 })
  // Later on he is without his right hand, and fights with the left: seen from the side that
  // is the same movement mirrored
  if (left) { figure.root.scale.x *= -1; figure.bones.hand_l.scale.setScalar(0.02) }
  const actor = { figure, soft: [], armed: () => grip(figure, 'r', sword(0.98)) }
  // His sword waits on his back until he needs it
  actor.resting = wearOn(figure, 'spine_03', sword(0.98), [-0.2, 1.66, -0.2], [0, 0, Math.PI - 0.62])
  spikes(figure, 'Head', EARS)
  // Rough hair to the collar, swept back
  grow(actor, scene, 'Head', many(60, (i) => {
    const side = between(i, -1, 1)
    const up = hash(i * 3)
    return [side * 0.074, 1.63 + up * 0.14, 0.03 - up * 0.03 - (1 - Math.abs(side)) * 0.1, side * 0.5, up * 0.3 - 0.35, -1, between(i * 5, 0.2, 0.36), 0.0095]
  }), { hold: 0.24, joints: 8, gravity: 6.5, blow: 0.7, drag: 2.2 })
  // A pelt over the shoulders
  grow(actor, scene, 'spine_03', many(90, (i) => {
    const a = i * 2.4
    return [Math.sin(a) * between(i, 0.13, 0.2), between(i * 3, 1.42, 1.52), -0.05 + Math.cos(a) * between(i, 0.08, 0.12), Math.sin(a), between(i * 7, -0.5, 0.35), Math.cos(a) * 0.8, between(i * 5, 0.09, 0.2), 0.009]
  }), { hold: 0.35, joints: 5 })
  wear(actor, scene, { edge: across('spine_03', 1.47, 22), length: 1.3, rows: 20, flare: 0.3, shreds: 0.42, thick: 0.75, seed: 3, blow: 1.15, gravity: 3 })
  wear(actor, scene, { edge: around('pelvis', 0.98, 0.165, 0.13, 24), length: 0.42, rows: 8, flare: 0.07, shreds: 0.35, closed: true, thick: 1.3, seed: 8 })
  return actor
}

// From the hairline backwards, and nothing over the forehead
const SWEPT = [
  [[4.8, -6.4], [4.2, -8.8], [1, -10.6], [-3.4, -10.9], [-7.2, -9.2], [-9.4, -5.6], [-9.9, -1.2], [-9.4, 2.8], [-8, 5.6], [-6, 4.6], [-4.6, 0.8], [-3, -3.2], [1, -5.6]],
]
export function samuel(pack, scene) {
  const figure = buildFigure(pack, { parts: ['man', ...wearing('man', 'Peasant_Body', 'Peasant_Arms', 'Peasant_Legs', 'Ranger_Feet_Boots')], stretch: PUPPET, swell: -0.018, size: 1.04 })
  const rapier = () => { const w = sword(1.05); w.scale.set(0.45, 1, 0.6); return w }
  const actor = { figure, soft: [], armed: () => grip(figure, 'r', rapier()) }
  actor.resting = wearOn(figure, 'pelvis', rapier(), [0.19, 1.02, 0.1], [-2.25, 0, 0])
  // Clean-shaven, with neat hair swept back from the forehead
  giveHead(figure, { ...SAMUEL, hat: undefined, crown: (p, q) => { for (const hair of SWEPT) p.poly(hair.map(q)) } })
  // The long coat with its wide collar
  wear(actor, scene, { edge: around('spine_03', 1.43, 0.195, 0.15, 30, 0.05, 0.95), length: 1.2, rows: 20, flare: 0.2, shreds: 0.92, thick: 1.05, seed: 5, blow: 0.8, gravity: 4.6 })
  wear(actor, scene, { edge: collar('neck_01', 1.49, 0.1, 16, 0.52), length: -0.14, rows: 4, flare: 0.08, thick: 1.6, pinned: true })
  return actor
}

export function chamel(pack, scene) {
  const figure = buildFigure(pack, { parts: ['man', ...wearing('man', 'Ranger_Body', 'Ranger_Arms', 'Ranger_Legs', 'Ranger_Feet_Boots'), 'hair Buzzed'], stretch: PUPPET, swell: -0.022 })
  const actor = { figure, soft: [], armed: () => null }
  spikes(figure, 'Head', EARS)
  const curls = new Group()
  const ink = inkMaterial({ skinned: false, rim: 0 })
  for (let i = 0; i < 46; i++) {
    const [a, b] = [hash(i) * Math.PI * 2, hash(i * 3) * 1.45]
    const m = new Mesh(new SphereGeometry(0.03 + 0.016 * hash(i * 5), 7, 6), ink)
    m.position.set(Math.sin(a) * Math.sin(b) * 0.095, 1.73 + Math.cos(b) * 0.1, -0.015 + Math.cos(a) * Math.sin(b) * 0.115)
    if (m.position.z > 0.05 && m.position.y < 1.76) continue
    curls.add(m)
  }
  figure.root.add(curls)
  figure.root.updateMatrixWorld(true)
  figure.bones.Head.attach(curls)
  grow(actor, scene, 'Head', many(26, (i) => { const a = hash(i) * Math.PI * 2; return [Math.sin(a) * 0.08, between(i * 3, 1.68, 1.8), -0.02 + Math.cos(a) * 0.09, Math.sin(a), between(i * 5, -0.3, 0.7), Math.cos(a), 0.09, 0.009] }), { hold: 0.4, joints: 5 })
  wear(actor, scene, { edge: around('pelvis', 1.02, 0.16, 0.125, 26, 0.06, 0.94), length: 0.86, rows: 15, flare: 0.2, shreds: 0.9, thick: 1, seed: 6, gravity: 4 })
  wear(actor, scene, { edge: collar('neck_01', 1.48, 0.09, 14, 0.5), length: -0.17, rows: 4, flare: 0.06, thick: 1.6, pinned: true })
  // The violin: on his back, or under his chin with the bow going
  actor.resting = wearOn(figure, 'spine_03', violin(), [0.1, 1.1, -0.2], [0, 0, 0.35])
  const played = wearOn(figure, 'spine_03', violin(), [0.05, 1.55, 0.1], [1.42, 0, -0.16])
  const stick = bow()
  scene.add(stick)
  actor.things = [stick]
  actor.playing = () => 0 // how much he plays, 0 to 1
  actor.instrument = [played, stick]
  const [neck, string, hand, pole] = Array.from({ length: 4 }, () => new Vector3())
  figure.tweak = (t) => {
    const k = actor.playing?.(t) ?? 0
    played.visible = stick.visible = k > 0.5
    actor.resting.visible = k <= 0.5
    if (k <= 0.5) return
    neck.set(0, 0.5, -0.02).applyMatrix4(played.matrixWorld)
    string.set(0, 0.24, 0.05).applyMatrix4(played.matrixWorld)
    figure.lead('l', neck, pole.copy(neck).add(hand.set(0, -0.6, -0.2)))
    // Long, slow strokes
    const stroke = 0.17 * Math.sin(t * 2.6) + 0.05 * Math.sin(t * 6.1)
    const [x, y] = [-0.42, -0.9]
    hand.set(string.x + x * (0.3 + stroke), string.y + y * (0.3 + stroke), string.z + 0.12)
    figure.lead('r', hand, pole.set(string.x - 0.3, string.y - 0.9, string.z + 0.5))
    stick.position.copy(hand)
    stick.rotation.set(0, 0, Math.atan2(x, -y))
  }
  return actor
}

export function marigold(pack, scene) {
  const figure = buildFigure(pack, { parts: ['woman', ...wearing('woman', 'Peasant_Body', 'Peasant_Arms', 'Peasant_Legs', 'Peasant_Feet'), 'hair Buns'], stretch: { Head: 1.1, calf_l: 0.86, calf_r: 0.86, foot_l: 0.86, foot_r: 0.86 }, size: 0.7 })
  figure.bones.Head.scale.setScalar(1.32)
  const actor = { figure, soft: [], armed: () => null }
  const cosmos = raccoon()
  cosmos.object.scale.setScalar(1.15)
  scene.add(cosmos.object)
  actor.cosmos = cosmos
  // The staff stays upright, whatever the arm does
  const stick = staff(2)
  scene.add(stick)
  actor.things = [stick]
  actor.staff = stick
  const hand = new Vector3()
  const elbow = new Vector3()
  figure.tweak = (t, bones) => {
    // Out in front of her, leaning on it at every other step
    hand.set(-0.16, 1.0 + 0.03 * Math.sin(t * 2.2), 0.42 + 0.05 * Math.sin(t * 2.2 + 1)).applyMatrix4(figure.root.matrixWorld)
    figure.lead('r', hand, elbow.set(-0.5, 0.7, -0.2).applyMatrix4(figure.root.matrixWorld))
    hand.setFromMatrixPosition(bones.middle_01_r.matrixWorld)
    stick.scale.setScalar(figure.size)
    stick.position.copy(hand)
    stick.position.z += 0.02
    stick.rotation.set(0, 0, -0.06 + 0.05 * Math.sin(t * 2.2))
  }
  // A wreath of herbs
  spikes(figure, 'Head', many(34, (i) => { const a = (i / 34) * Math.PI * 2; return [Math.sin(a) * 0.092, 1.745 + 0.012 * Math.sin(i * 2.4) - 0.02 * Math.cos(a), -0.02 + Math.cos(a) * 0.11, Math.sin(a), between(i * 3, -0.1, 1.1), Math.cos(a), between(i * 7, 0.05, 0.11), 0.016] }))
  spikes(figure, 'Head', [[0.07, 1.62, -0.02, 1, 0.35, -0.5, 0.24, 0.035], [-0.07, 1.62, -0.02, -1, 0.35, -0.5, 0.24, 0.035]])
  grow(actor, scene, 'Head', many(24, (i) => { const side = between(i, -1, 1); return [side * 0.08, between(i * 3, 1.66, 1.8), between(i * 7, -0.1, 0.05), side, between(i * 5, -0.2, 0.8), -0.6, between(i * 9, 0.1, 0.22), 0.007] }), { hold: 0.25, joints: 6, gravity: 2.4 })
  wear(actor, scene, { edge: around('pelvis', 1.02, 0.165, 0.15, 26), length: 0.9, rows: 14, flare: 0.17, closed: true, thick: 1.2, gravity: 4.6, seed: 2 })
  wear(actor, scene, { edge: across('spine_03', 1.42, 18, { from: 0.35 }), length: 0.72, rows: 12, flare: 0.22, shreds: 0.75, thick: 0.8, seed: 4 })
  return actor
}

export function orc(pack, scene, { seed = 1, size = 1.14, light = false } = {}) {
  const figure = buildFigure(pack, { parts: ['man', ...wearing('man', 'Ranger_Legs', 'Ranger_Feet_Boots', 'Ranger_Body_Belts', 'Ranger_Arms_Bracer')], stretch: { calf_l: 0.94, calf_r: 0.94, foot_l: 0.94, foot_r: 0.94, lowerarm_l: 1.1, lowerarm_r: 1.1, upperarm_l: 1.12, upperarm_r: 1.12, Head: 0.7 }, swell: 0.02, size })
  const actor = { figure, soft: [], armed: () => grip(figure, 'r', axe(1.1)) }
  // A heavy jaw and brow, tusks and ears
  const lumps = new Group()
  const ink = inkMaterial({ skinned: false, rim: 0 })
  for (const [x, y, z, a, b, c] of [[0, 1.575, 0.055, 0.075, 0.05, 0.075], [0, 1.715, 0.075, 0.075, 0.026, 0.04], [0, 1.5, -0.05, 0.12, 0.09, 0.09]]) { const m = new Mesh(new SphereGeometry(1, 12, 9), ink); m.position.set(x, y, z); m.scale.set(a, b, c); lumps.add(m) }
  figure.root.add(lumps)
  figure.root.updateMatrixWorld(true)
  figure.bones.Head.attach(lumps)
  spikes(figure, 'Head', [[0.04, 1.6, 0.115, 0.25, 1, 0.35, 0.1, 0.016], [-0.04, 1.6, 0.115, -0.25, 1, 0.35, 0.1, 0.016], [0.08, 1.67, -0.02, 1, 0.25, -0.6, 0.17, 0.032], [-0.08, 1.67, -0.02, -1, 0.25, -0.6, 0.17, 0.032]])
  // A long topknot, tied high, that whips around
  grow(actor, scene, 'Head', many(light ? 16 : 30, (i) => { const a = hash(seed + i) * Math.PI * 2; return [Math.sin(a) * 0.02, 1.8, -0.06 + Math.cos(a) * 0.02, Math.sin(a) * 0.22, 1, -0.75 + Math.cos(a) * 0.22, between(seed + i * 3, 0.36, 0.62), 0.011] }), { hold: 0.34, joints: 10, gravity: 4.6, drag: 2 })
  // Fur on the shoulders, long enough to swing
  for (const [side, bone] of [[1, 'upperarm_l'], [-1, 'upperarm_r']]) {
    grow(actor, scene, bone, many(light ? 24 : 48, (i) => [side * between(seed + i, 0.15, 0.4), between(i * 5, 1.47, 1.54), -0.07 + between(i * 3, -0.09, 0.09), side * between(i * 11, -0.2, 0.7), between(i * 7, 0.1, 1), between(i * 9, -0.8, 0.8), between(seed + i * 13, 0.12, 0.27), 0.011]), { hold: 0.3, joints: 6 })
  }
  wear(actor, scene, { edge: around('pelvis', 1.0, 0.205, 0.17, 28), length: 0.8, rows: 14, flare: 0.13, shreds: 0.3, closed: true, thick: 0.95, seed: seed + 11, gravity: 3.8 })
  return actor
}

// Everyone else in the story. Quieter figures: fewer strands and folds than the heroes.
const PLAIN = { calf_l: 1.08, calf_r: 1.08, foot_l: 1.08, foot_r: 1.08, lowerarm_l: 1.08, lowerarm_r: 1.08, hand_l: 1.08, hand_r: 1.08 }
const strands = (seed, n, { length = 0.2, down = 0.6, wide = 0.08, thick = 0.009 } = {}) => many(n, (i) => {
  const side = between(seed + i, -1, 1)
  const up = hash(seed + i * 3)
  return [side * wide, 1.64 + up * 0.14, 0.02 - up * 0.03 - (1 - Math.abs(side)) * 0.1, side * 0.4, up * 0.3 - down, -0.9, length * between(seed + i * 5, 0.7, 1.2), thick]
})

export function villager(pack, scene, { seed = 1, woman = seed % 2 === 1, size = 0.96 } = {}) {
  const who = woman ? 'woman' : 'man'
  const figure = buildFigure(pack, { parts: [who, ...wearing(who, 'Peasant_Body', 'Peasant_Arms', 'Peasant_Legs', 'Peasant_Feet'), ...(woman ? ['hair Buns'] : [])], stretch: PLAIN, swell: woman ? -0.004 : -0.012, size })
  const actor = { figure, soft: [], armed: () => null }
  if (woman) wear(actor, scene, { edge: around('pelvis', 1.02, 0.17, 0.15, 20), length: 0.88, rows: 10, flare: 0.2, closed: true, thick: 1.1, gravity: 4.6, seed })
  else giveHead(figure, { hat: seed % 4 ? 'short' : 'cap', seed })
  if (!woman) wear(actor, scene, { edge: around('pelvis', 1.02, 0.175, 0.14, 18), length: 0.4, rows: 6, flare: 0.08, closed: true, thick: 1.2, seed })
  return actor
}

// The mayor of Bramlow, with a hat, a short cloak and a chain nobody can see
export function mayor(pack, scene) {
  const figure = buildFigure(pack, { parts: ['man', ...wearing('man', 'Peasant_Body', 'Peasant_Arms', 'Peasant_Legs', 'Ranger_Feet_Boots'), 'hair Beard'], stretch: PLAIN, swell: 0.012, size: 0.95 })
  const actor = { figure, soft: [], armed: () => null }
  spikes(figure, 'Head', [[0, 1.76, -0.02, 0, 1, -0.12, 0.2, 0.1], ...many(18, (i) => { const a = (i / 18) * Math.PI * 2; return [Math.sin(a) * 0.08, 1.765, -0.02 + Math.cos(a) * 0.09, Math.sin(a), 0.12, Math.cos(a), 0.1, 0.035] })])
  wear(actor, scene, { edge: across('spine_03', 1.45, 16, { from: 0.3, width: 0.22 }), length: 0.8, rows: 10, flare: 0.2, thick: 1.1, seed: 4 })
  return actor
}

export function girl(pack, scene) {
  const figure = buildFigure(pack, { parts: ['woman', ...wearing('woman', 'Peasant_Body', 'Peasant_Arms', 'Peasant_Legs', 'Peasant_Feet'), 'hair Buns'], stretch: { Head: 1.05, calf_l: 0.95, calf_r: 0.95, foot_l: 0.95, foot_r: 0.95 }, swell: -0.01, size: 0.68 })
  figure.bones.Head.scale.setScalar(1.2)
  const actor = { figure, soft: [], armed: () => null }
  // Two braids that fly behind her
  for (const side of [-1, 1]) grow(actor, scene, 'Head', many(5, (i) => [side * (0.075 + 0.006 * i), 1.66, -0.05, side * 0.5, -0.7, -0.7, 0.3 + 0.012 * i, 0.014]), { hold: 0.2, joints: 8, gravity: 5 })
  wear(actor, scene, { edge: around('pelvis', 1.02, 0.165, 0.145, 20), length: 0.62, rows: 9, flare: 0.24, closed: true, thick: 1, gravity: 4, seed: 6 })
  return actor
}

// Dohma Raskovar, who leads the orcs: taller, heavier, with braids and a cloak of hides
export function chief(pack, scene) {
  const actor = orc(pack, scene, { seed: 23, size: 1.36 })
  const { figure } = actor
  grow(actor, scene, 'Head', many(26, (i) => { const side = i % 2 ? 1 : -1; return [side * between(i, 0.05, 0.09), between(i * 3, 1.6, 1.74), between(i * 5, -0.1, 0.03), side * 0.5, -0.9, -0.2, between(i * 7, 0.3, 0.55), 0.012] }), { hold: 0.2, joints: 8, gravity: 6 })
  grow(actor, scene, 'Head', many(12, (i) => [between(i, -0.04, 0.04), 1.55, 0.1, between(i * 3, -0.4, 0.4), -1, 0.35, between(i * 5, 0.16, 0.28), 0.01]), { hold: 0.3, joints: 6, gravity: 5 })
  wear(actor, scene, { edge: across('spine_03', 1.48, 22, { width: 0.26, depth: 0.16, from: 0.5 }), length: 1.22, rows: 17, flare: 0.3, shreds: 0.6, thick: 1.2, seed: 31, gravity: 4.4 })
  actor.armed = () => { const w = axe(1.45); w.scale.setScalar(1.15); return grip(figure, 'r', w) }
  return actor
}

// Borul Haretusk, the Arcane Overseer of Bramlow: robe, hood, long beard and a staff
export function overseer(pack, scene) {
  const figure = buildFigure(pack, { parts: ['man', ...wearing('man', 'Peasant_Body', 'Peasant_Arms', 'Peasant_Legs', 'Ranger_Head_Hood')], stretch: PUPPET, swell: -0.008, size: 1.06 })
  const actor = { figure, soft: [], armed: () => null }
  grow(actor, scene, 'Head', many(22, (i) => [between(i, -0.045, 0.045), between(i * 3, 1.55, 1.6), 0.085, between(i * 5, -0.3, 0.3), -1, 0.3, between(i * 7, 0.22, 0.44), 0.01]), { hold: 0.25, joints: 7, gravity: 5 })
  wear(actor, scene, { edge: around('spine_03', 1.43, 0.2, 0.15, 26), length: 1.42, rows: 18, flare: 0.24, closed: true, thick: 1.25, gravity: 5, seed: 9 })
  wear(actor, scene, { edge: across('spine_03', 1.46, 18, { from: 0.4 }), length: 1.3, rows: 14, flare: 0.3, shreds: 0.85, thick: 0.9, seed: 14 })
  const stick = crystalStaff()
  scene.add(stick)
  actor.things = [stick]
  actor.staff = stick
  actor.raised = () => 0 // lifts the staff, 0 to 1
  const [hand, elbow] = [new Vector3(), new Vector3()]
  figure.tweak = (t, bones) => {
    const k = actor.raised(t)
    hand.set(-0.18, 1.02 + 0.5 * k, 0.4 + 0.12 * k).applyMatrix4(figure.root.matrixWorld)
    figure.lead('r', hand, elbow.set(-0.5, 0.7, -0.2).applyMatrix4(figure.root.matrixWorld))
    stick.position.setFromMatrixPosition(bones.middle_01_r.matrixWorld)
    stick.position.z += 0.02
    stick.scale.setScalar(figure.size)
    stick.rotation.set(0, 0, Math.sin(figure.root.rotation.y) * (-0.05 - 0.25 * k))
  }
  return actor
}

// Aldric, as they remember him
export function aldric(pack, scene) {
  const figure = buildFigure(pack, { parts: ['man', ...wearing('man', 'Peasant_Body', 'Peasant_Arms', 'Peasant_Legs', 'Ranger_Feet_Boots'), 'hair SimpleParted', 'hair Beard'], stretch: PUPPET, swell: -0.014, size: 1.04 })
  const actor = { figure, soft: [], armed: () => null }
  grow(actor, scene, 'Head', strands(40, 26, { length: 0.17 }), { hold: 0.3, joints: 6, gravity: 5 })
  wear(actor, scene, { edge: around('spine_03', 1.43, 0.195, 0.15, 26, 0.05, 0.95), length: 1.15, rows: 16, flare: 0.22, shreds: 0.8, thick: 0.9, seed: 15 })
  return actor
}

// Idris Qaleem, who tells the story: an old man, bald, with a very short beard, in loose and
// simple clothes that flow but end well above the ground. A little bent.
// size: how much he towers over his puppets. hands: (t) => { r, l }, where each hand is
// led: [x, y, z, how much, open, lifts]. open: 0 to 1, how much it is a hand that conducts. It is
// then the tip of the middle finger that is led. lifts: how far each finger is raised, by name.
export function idris(pack, scene, { size = 1 } = {}) {
  const figure = buildFigure(pack, { parts: ['man', ...wearing('man', 'Peasant_Body', 'Peasant_Arms', 'Peasant_Legs', 'Peasant_Feet')], stretch: { ...PUPPET, hand_l: 1.06, hand_r: 1.06, neck_01: size > 2 ? 1.12 : 1 }, swell: -0.006, size })
  const actor = { figure, soft: [], armed: () => null, hands: () => ({}), stoop: 0.13 }
  // Along the jaw, no longer than a few days or weeks
  spikes(figure, 'Head', many(70, (i) => {
    const a = between(i, -1.5, 1.5)
    const down = hash(i * 3)
    return [Math.sin(a) * 0.066, 1.64 - down * 0.035 + 0.05 * (Math.abs(a) / 1.5) ** 2, -0.005 + Math.cos(a) * 0.092, Math.sin(a) * 0.5, -0.75, Math.cos(a) * 0.8, between(i * 5, 0.012, 0.026), 0.013]
  }))
  const big = Math.sqrt(size) // whatever is larger falls faster, though not by as much
  const air = { gravity: 4.4 * big, blow: 0.8 * big }
  // A wide shirt down to the knees, open at the front, over another
  wear(actor, scene, { edge: around('spine_03', 1.44, 0.2, 0.155, 30), length: 0.92, rows: 16, flare: 0.17, closed: true, thick: 1.15, seed: 21, ...air })
  wear(actor, scene, { edge: across('spine_03', 1.47, 20, { from: 0.32, width: 0.215, depth: 0.15 }), length: 1.06, rows: 17, flare: 0.3, shreds: 0.93, thick: 0.8, seed: 22, ...air, gravity: 3.2 * big })
  // Loose trousers
  for (const [side, bone] of [[1, 'calf_l'], [-1, 'calf_r']]) wear(actor, scene, { edge: around(bone, 0.52, 0.085, 0.09, 12).map(([b, x, y, z]) => [b, x + side * 0.1, y, z]), length: 0.3, rows: 5, flare: 0.05, closed: true, thick: 1.2, seed: 23, ...air })
  // Wide sleeves, down over the wrists
  for (const side of ['l', 'r']) {
    const way = side === 'l' ? 1 : -1
    wear(actor, scene, { edge: many(20, (i, u) => { const x = 0.2 + 0.5 * u; return [x < 0.42 ? `upperarm_${side}` : `lowerarm_${side}`, way * x, 1.48, -0.045] }), length: 0.34, rows: 9, flare: 0.02, middle: [0, -0.045], thick: 1.15, seed: 24, ...air })
  }
  const [target, pole, tip, wrist] = Array.from({ length: 4 }, () => new Vector3())
  // A relaxed hand, seen from the side with its back up. In degrees below straight ahead,
  // for each joint of each finger, when it hangs and when it is open.
  const FINGERS = { index: [[14, 40, 58], [-7, 5, 13]], middle: [[24, 54, 74], [3, 17, 27]], ring: [[32, 64, 88], [12, 28, 40]], pinky: [[40, 74, 100], [22, 40, 53]], thumb: [[62, 58, 52], [48, 38, 31]] }
  const shape = (side, k, lifts, down) => {
    const aim = (bone, child, angle) => figure.aim(`${bone}_${side}`, `${child}_${side}`, Math.cos((angle * Math.PI) / 180), -Math.sin((angle * Math.PI) / 180), k)
    // The arm turns along with the hand, so that the wrist is not wrung
    figure.roll(`lowerarm_${side}`, `hand_${side}`, `index_01_${side}`, `pinky_01_${side}`, 0, 0.6 * k)
    aim('hand', 'middle_01', down)
    figure.roll(`hand_${side}`, `middle_01_${side}`, `index_01_${side}`, `pinky_01_${side}`, -0.28, k)
    for (const [finger, [shut, open]] of Object.entries(FINGERS)) {
      const raise = lifts[finger] ?? 0
      // Below 0 it closes, above it is raised a little
      const angles = open.map((o, i) => (raise < 0 ? o + (shut[i] - o) * Math.min(1, -raise) : o - raise * [7, 10, 12][i]))
      ;[['01', '02'], ['02', '03'], ['03', '04_leaf']].forEach(([a, b], i) => aim(`${finger}_${a}`, `${finger}_${b}`, down + angles[i]))
    }
  }
  figure.tweak = (t, bones) => {
    const hands = actor.hands(t)
    for (const side of ['l', 'r']) {
      const [x, y, z, k, open = 0, lifts = {}, down = 8] = hands[side] ?? [0, 0, 0, 0]
      if (k <= 0) continue
      target.setFromMatrixPosition(bones[`hand_${side}`].matrixWorld)
      target.set(target.x + (x - target.x) * k, target.y + (y - target.y) * k, target.z + (z - target.z) * k)
      pole.setFromMatrixPosition(bones[`upperarm_${side}`].matrixWorld)
      pole.y -= 3 * size
      figure.lead(side, target, pole)
      if (!open) continue
      shape(side, open, lifts, down)
      tip.setFromMatrixPosition(bones[`middle_04_leaf_${side}`].matrixWorld)
      wrist.setFromMatrixPosition(bones[`hand_${side}`].matrixWorld)
      target.x += (wrist.x - tip.x) * open * k
      target.y += (wrist.y - tip.y) * open * k
      figure.lead(side, target, pole)
      shape(side, open, lifts, down)
    }
  }
  return actor
}
