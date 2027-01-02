import { Group } from 'three'
import { buttress, mountainside } from './art'
import { paste } from './cutout'
import { drawn } from './drawn'
import { ease, lerp } from './figure'
import { HARNESS } from './skimmers'

// Beasts, monsters and whoever else is not built like the rest of us, from the drawings in
// assets/silhouettes/: cut into as few pieces as their joints call for (see BEASTS in
// scripts/ink-more-people.mjs), which turn around them. They look the way they do in their
// drawing: `flip` of a set turns them around.

const INKED = '#110905'
const piece = (c, name, [x, y], angle, then) => { c.save(); c.translate(x, y); c.rotate(angle); c.translate(-x, -y); then?.(); paste(c, [name], INKED); c.restore() }
// size: metres to a pixel of the drawing. [x, y]: what stands at 0,0
const drawnAt = (c, size, [x, y], draw) => { c.save(); c.scale(size * 31, size * 31); c.translate(-x, -y); draw(); c.restore() }
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x))
const wave = (t, speed, late = 0) => Math.sin(t * speed + late)

// ── The Chimera in the rafters ───────────────────────────────────────────────

// Lion and goat, with a snake for a tail, on a beam that is a little too narrow for it.
// It looks right
export function chimera(c, t) {
  drawnAt(c, 0.0024, [800, 985], () => {
    piece(c, 'x.wing', [770, 420], 0.035 * wave(t, 0.8))
    piece(c, 'x.snake', [470, 640], 0.05 * wave(t, 1.1) + 0.02 * wave(t, 2.7))
    piece(c, 'x.goat', [1060, 330], 0.04 * wave(t, 0.9, 1.4))
    paste(c, ['x.body'], INKED)
  })
  c.fillStyle = INKED
  c.beginPath(); c.moveTo(-260, -1); c.bezierCurveTo(-120, -3.4, 90, 0.6, 260, -1.6); c.lineTo(259, 9); c.bezierCurveTo(100, 7, -110, 11, -260, 8.6); c.fill()
}

// ── Nonna's house ────────────────────────────────────────────────────────────

// On the legs of a chicken. It looks and walks to the left, 0,0 is on the ground under the middle of it.
// up: from 0, sitting, to 1, on its legs. gone: how many metres it has walked. A foot that is down stays where it is
const HUT = 0.015 // metres to a pixel of the drawing
const [THIGH, SHIN, REACH] = [93.2, 93.7, 56] // and how far ahead of the hip a foot is put down
export const HUT_STEP = (2 * REACH * HUT) / 0.6 // how far it gets with one step of each leg
export function walkingHut(c, t, { up = 0, gone = 0 } = {}) {
  const pace = gone / HUT_STEP
  const walks = ease(gone / 0.3)
  const sway = 0.022 * walks * Math.sin(pace * Math.PI * 2)
  const bob = up * (4 * Math.cos(pace * Math.PI * 4) + 1.6 * Math.sin(t * 1.3) * (1 - walks))
  const hip = lerp(-5, 200, up) + bob
  drawnAt(c, HUT, [764, 988], () => {
    const leg = (at, late) => {
      const p = (((pace + late) % 1) + 1) % 1
      const k = clamp((p - 0.6) / 0.4)
      const ahead = p < 0.6 ? REACH * (1 - p / 0.3) : REACH * (2 * ease(k) - 1)
      const lift = p < 0.6 ? 0 : 34 * Math.sin(Math.PI * k)
      const H = [at, 988 - hip]
      // Folded up under the house, until it gets up
      const out = ease(up * 2.2)
      const A = [lerp(at + 24, at - ahead, out), 952 - lift]
      const [dx, dy] = [A[0] - H[0], A[1] - H[1]]
      const d = clamp(Math.hypot(dx, dy), 20, THIGH + SHIN - 0.5)
      const way = Math.atan2(dy, dx)
      // The joint that is seen bends backwards
      const a = way - Math.acos(clamp((THIGH ** 2 + d * d - SHIN ** 2) / (2 * THIGH * d), -1, 1))
      const K = [H[0] + Math.cos(a) * THIGH, H[1] + Math.sin(a) * THIGH]
      const along = (name, [x, y], from, angle) => { c.save(); c.translate(x, y); c.rotate(angle); c.translate(-from[0], -from[1]); paste(c, [name], INKED); c.restore() }
      along('hut.foot', A, [699, 952], -0.5 * Math.sin(Math.PI * k) * (p < 0.6 ? 0 : 1))
      along('hut.shin', K, [725, 862], Math.atan2(A[1] - K[1], A[0] - K[0]) - Math.atan2(90, -26))
      along('hut.thigh', H, [710, 770], a - Math.atan2(92, 15))
    }
    if (up > 0.01) { leg(797, 0.5); leg(718, 0) }
    c.translate(764, 988 - hip); c.rotate(sway); c.translate(-764, -770)
    piece(c, 'hut.lantern', [623, 671], 0.05 * wave(t, 1.3) - sway * 2 + 0.07 * walks * Math.sin(pace * Math.PI * 4))
    paste(c, ['hut.house'], INKED)
  })
}

// ── The one who howls ────────────────────────────────────────────────────────

// Looks right. howl: how far its head is thrown back, 0 to 1
export function werewolf(c, t, { howl = 1 } = {}) {
  const breath = wave(t, 1.6)
  drawnAt(c, 0.0019, [560, 1505], () => {
    piece(c, 'w.tail', [365, 880], 0.06 * wave(t, 1.1))
    piece(c, 'w.right', [735, 520], -0.05 * breath)
    piece(c, 'w.head', [550, 310], 0.34 * (1 - howl) + 0.025 * breath)
    paste(c, ['w.body'], INKED)
    piece(c, 'w.left', [395, 460], 0.05 * breath)
  })
}

// ── The faithful of Zengar ───────────────────────────────────────────────────

// Yuan-ti, who keep watch in the temple. One looks right, and holds out a hand: lifts, how far it is raised
export function priestessOfZengar(c, t, { lifts = 0 } = {}) {
  drawnAt(c, 0.0039, [435, 499], () => {
    c.translate(0, 499); c.scale(1, 1 + 0.004 * wave(t, 1.3)); c.translate(0, -499)
    piece(c, 'priestess.arm', [469, 158], 0.3 - 0.42 * lifts + 0.02 * wave(t, 0.9))
    paste(c, ['priestess.body'], INKED)
    piece(c, 'priestess.head', [425, 125], 0.03 * wave(t, 0.7) - 0.05 * lifts)
  })
}
// The other one is a snake from the waist down, with the hood of a cobra
export function guardOfZengar(c, t) {
  drawnAt(c, 0.0046, [700, 1003], () => {
    c.translate(0, 1003); c.scale(1, 1 + 0.005 * wave(t, 1.1)); c.translate(0, -1003)
    paste(c, ['coil.body'], INKED)
    piece(c, 'coil.head', [712, 640], 0.045 * wave(t, 0.8))
  })
}

// ── Khraff ───────────────────────────────────────────────────────────────────

// Sits and talks, looking right
export function khraff(c, t) {
  drawnAt(c, 0.00112, [740, 1165], () => {
    paste(c, ['k.body'], INKED)
    piece(c, 'k.head', [900, 400], 0.05 * wave(t, 1.3) + 0.025 * wave(t, 4.1))
  })
}

// ── The Phoenix of Highspire ─────────────────────────────────────────────────

// In the air, with its breast at 0,0
export function phoenix(c, t) {
  drawnAt(c, 0.0029, [780, 420], () => {
    const beat = wave(t, 1.2)
    piece(c, 'f.tail', [720, 560], 0.05 * wave(t, 0.8, 1))
    piece(c, 'f.left', [735, 400], 0.07 * beat)
    piece(c, 'f.right', [860, 410], -0.07 * beat)
    paste(c, ['f.body'], INKED)
  })
}

// ── Scytha ───────────────────────────────────────────────────────────────────

// With those who ride her. She looks left. step: where she is in her walk, stride: how far
// she lifts her feet, 0 to 1. roar: how wide open her jaws are, 0 to 1
const SCYTHA_FEET = [700, 985]
export function scytha(c, t, { size = 0.0075, step = 0, stride = 0, roar = 0.5 } = {}) {
  drawnAt(c, size, SCYTHA_FEET, () => {
    const breath = wave(t, 1.1)
    piece(c, 'sc.far', [575, 700], 0.2 * stride * Math.sin(step + Math.PI))
    piece(c, 'sc.tail', [985, 620], 0.03 * wave(t, 0.7) + 0.02 * wave(t, 1.9))
    paste(c, ['sc.body'], INKED)
    piece(c, 'sc.near', [765, 610], 0.2 * stride * Math.sin(step))
    c.save()
    c.translate(440, 340); c.rotate(0.02 * breath - 0.05 * roar); c.translate(-440, -340)
    piece(c, 'sc.jaw', [340, 340], 0.16 - 0.24 * roar)
    paste(c, ['sc.head'], INKED)
    c.restore()
  })
}

// ── Rhazim, when the shards had their way ────────────────────────────────────

// It looks left. claw: it strikes, 0 to 1 and back
export function rhazimTurned(c, t, { claw = 0 } = {}) {
  const breath = wave(t, 1.3)
  c.save()
  c.scale(1 + 0.008 * breath, 1 - 0.012 * breath)
  drawnAt(c, 0.0033, [700, 985], () => {
    piece(c, 'rz.arm', [1055, 262], 0.05 * wave(t, 0.9, 1) + 0.42 * claw)
    paste(c, ['rz.body'], INKED)
  })
  c.restore()
}

// ── A troll, asleep ──────────────────────────────────────────────────────────

export function trollAsleep(c, t) {
  const breath = wave(t, 1.1)
  c.save()
  c.scale(1 + 0.008 * breath, 1 + 0.022 * breath)
  drawnAt(c, 0.0026, [750, 925], () => paste(c, ['troll'], INKED))
  c.restore()
}

// ── Orumai ───────────────────────────────────────────────────────────────────

// The forgotten king, wrapped for his grave. He reaches to the left, and there he looks too.
// reach: 0 to 1
export function orumai(c, t, { reach = 0 } = {}) {
  c.save()
  // His rags are never quite still
  c.transform(1, 0, 0.008 * wave(t, 0.7), 1, 0, 0)
  drawnAt(c, 0.0018, [560, 1490], () => {
    c.save(); c.translate(1060, 0); c.scale(-1, 1); piece(c, 'or.head', [530, 330], 0.03 * wave(t, 0.6) - 0.06 * reach); c.restore()
    piece(c, 'or.arm', [385, 390], -0.42 * (1 - reach) + 0.03 * wave(t, 0.9))
    paste(c, ['or.body'], INKED)
  })
  c.restore()
}

// ── Sand lizards ─────────────────────────────────────────────────────────────

// They draw the platforms of the caravan (see skimmers.js). For each: where its harness is
// tied, how far down the ground is, and where its tail and its legs turn
const LIZARDS = [
  { strap: [330, 298], tail: [605, 185], ff: [215, 190], fh: [460, 215], nf: [290, 175], nh: [555, 190] },
  { strap: [1200, 300], tail: [1440, 190], ff: [1105, 195], fh: [1310, 215], nf: [1175, 185], nh: [1400, 195] },
  { strap: [300, 573], tail: [580, 450], ff: [180, 485], fh: [415, 508], nf: [285, 475], nh: [480, 470] },
]
// It heads right, with its harness at HARNESS. gait: where it is in its stride, or null at rest
export function sandLizard(c, t, { gait = null, seed = 0 } = {}) {
  const n = seed % LIZARDS.length
  const { strap: [x, ground], ...at } = LIZARDS[n]
  const walks = gait !== null
  const leg = (name, phase) => {
    const lift = walks ? 9 * Math.max(0, Math.cos(gait + phase)) : 0
    c.save(); c.translate(0, -lift); piece(c, `sl${n}.${name}`, at[name], walks ? 0.24 * Math.sin(gait + phase) : 0); c.restore()
  }
  const bob = walks ? 2.5 * Math.sin(gait * 2) : 1.4 * wave(t, 1.3, seed)
  c.save()
  c.translate(HARNESS[0], 0)
  c.scale(-0.26, 0.26)
  c.translate(-x, -ground)
  leg('ff', Math.PI); leg('fh', 0)
  c.save(); c.translate(0, bob)
  piece(c, `sl${n}.tail`, at.tail, walks ? 0.035 * Math.sin(gait) : 0.02 * wave(t, 0.8, seed))
  paste(c, [`sl${n}.body`], INKED)
  c.restore()
  leg('nh', Math.PI); leg('nf', 0)
  c.restore()
}

// ── A treant ─────────────────────────────────────────────────────────────────

// Once a tree like any other. down: 0 to 1, falling to the left
export function treant(c, t, { down = 0 } = {}) {
  c.save()
  c.rotate(-1.3 * down)
  drawnAt(c, 0.0044, [1050, 985], () => {
    piece(c, 'treant.left', [850, 435], 0.05 * wave(t, 0.8) + 0.35 * down)
    piece(c, 'treant.right', [1275, 460], -0.05 * wave(t, 0.8, 1) - 0.5 * down)
    paste(c, ['treant.body'], INKED)
  })
  c.restore()
}

// The butterfly at the dryad's fingertips, around 0,0
export function butterfly(c, t) {
  const open = 0.35 + 0.65 * Math.abs(wave(t, 5) * wave(t, 0.7, 1))
  c.save()
  c.scale(open, 1)
  drawnAt(c, 0.0021, [501, 250], () => paste(c, ['butterfly'], INKED))
  c.restore()
}

// ── The Endeavor ─────────────────────────────────────────────────────────────

// Valhedria's skyship, with its keel at 0,0, bound to the right. wide: in units
export function endeavor(c, wide) {
  c.save()
  c.scale(-wide / 1774, wide / 1774)
  c.translate(-880, -887)
  paste(c, ['endeavor'], INKED)
  c.restore()
}

// ── The spirit dragon ────────────────────────────────────────────────────────

// In full flight, with its shoulders at 0,0. It looks right
export function spiritDragon(c, t) {
  const beat = wave(t, 1.9)
  drawnAt(c, 0.0036, [770, 460], () => {
    c.translate(0, -14 * wave(t, 1.9, -1.2)) // every stroke of the wings lifts it
    piece(c, 'sd.far', [885, 480], 0.13 * beat)
    piece(c, 'sd.tail', [590, 620], 0.07 * wave(t, 1.1, 2))
    piece(c, 'sd.wing', [690, 440], -0.13 * beat)
    paste(c, ['sd.body'], INKED)
  })
}

// ── The First Beggar ─────────────────────────────────────────────────────────

// The oldest of all skulls, with its chin at 0,0 and light behind its eyes. It looks right.
// speaks: 0 to 1
export function firstBeggar(c, t, { speaks = 0, size = 0.00125 } = {}) {
  const word = Math.max(0, Math.sin(t * 8.3) * Math.sin(t * 2.9 + 1)) + 0.4 * Math.max(0, Math.sin(t * 5.1))
  const says = speaks * (Math.sin(t * 0.83) > -0.75 ? 1 : 0.15)
  drawnAt(c, size, [750, 905], () => {
    piece(c, 'fb.jaw', [625, 570], -0.13 + 0.16 * Math.min(1, word * says) + 0.01 * wave(t, 0.7))
    paste(c, ['fb.skull'], INKED)
    c.globalCompositeOperation = 'destination-out'
    c.fillStyle = 'rgba(0, 0, 0, .8)'
    for (const [x, y, wide, high, turn] of [[776, 334, 96, 82, -0.35], [1030, 336, 44, 78, -0.1]]) { c.beginPath(); c.ellipse(x, y, wide, high, turn, 0, 7); c.fill() }
    c.globalCompositeOperation = 'source-over'
  })
}

// ── What was on the silver plate ─────────────────────────────────────────────

// Odd's right hand, on its side with the fingers to the right, lying on 0,0
export function oddsHand(c) {
  c.save()
  c.scale(0.078, 0.078)
  c.rotate(-Math.PI / 2)
  c.translate(-90, -545)
  paste(c, ['o.hand'], INKED)
  c.restore()
}

// ── Devils ───────────────────────────────────────────────────────────────────

// Of bone, larger than anybody. It looks left. claw: it strikes, 0 to 1 and back. hurt: how
// far it is thrown back. fall: from 0 on its feet to 1 on the ground
export function boneDevil(c, t, { claw = 0, hurt = 0, fall = 0 } = {}) {
  const breath = wave(t, 1.4)
  c.save()
  c.rotate(0.16 * hurt + 1.1 * fall)
  c.scale(1, 1 - 0.25 * fall)
  drawnAt(c, 0.0035, [800, 1225], () => {
    piece(c, 'd.tail', [800, 730], 0.03 * wave(t, 0.9))
    piece(c, 'd.two', [800, 760], 0.08 * hurt)
    piece(c, 'd.one', [705, 765], -0.05 * claw)
    c.save()
    c.translate(740, 740); c.rotate(0.012 * breath - 0.14 * claw + 0.12 * hurt); c.translate(-740, -740)
    piece(c, 'd.far', [468, 655], 0.06 * wave(t, 1.1, 2) + 0.5 * claw)
    paste(c, ['d.body'], INKED)
    piece(c, 'd.head', [430, 560], 0.04 * breath - 0.1 * claw + 0.2 * hurt)
    piece(c, 'd.near', [600, 545], 0.05 * wave(t, 1.2) + 0.75 * claw)
    c.restore()
  })
  c.restore()
}

// With barbs all over. It looks right, and crouches. fall: 0 to 1
export function barbedDevil(c, t, { fall = 0 } = {}) {
  c.save()
  c.translate(0, -23 * fall)
  c.rotate(-1.35 * fall)
  c.scale(1 + 0.012 * wave(t, 1.7), 1 - 0.012 * wave(t, 1.7))
  drawnAt(c, 0.0034, [270, 1295], () => paste(c, ['d.barbed'], INKED))
  c.restore()
}

// ── Shtriga Nonna ────────────────────────────────────────────────────────────

// On her stick, looking left. speaks: 0 to 1, for her free hand. nod: how far she looks down
export function nonna(c, t, { speaks = 0, nod = 0 } = {}) {
  drawnAt(c, 0.00122, [520, 1490], () => {
    paste(c, ['n.body'], INKED)
    piece(c, 'n.head', [470, 420], -0.12 * nod + 0.012 * wave(t, 0.9) + 0.02 * speaks * wave(t, 2.3))
    piece(c, 'n.hand', [610, 700], 0.03 * wave(t, 0.8) + speaks * (0.14 + 0.13 * wave(t, 1.9)))
  })
}

// What she is. claw: 0 to 1 and back. fall: how far she has sunk to the ground
export function nonnaRoused(c, t, { claw = 0, fall = 0 } = {}) {
  const breath = wave(t, 0.9)
  c.save()
  c.rotate(-0.5 * fall)
  c.scale(1 + 0.12 * fall, 1 - 0.72 * fall)
  drawnAt(c, 0.0018, [520, 1500], () => {
    c.save()
    // She leans into it
    c.translate(500, 1450); c.rotate(0.008 * breath - 0.1 * claw); c.translate(-500, -1450)
    paste(c, ['mn.body'], INKED)
    piece(c, 'mn.claw', [710, 540], 0.05 * wave(t, 1.2) - 0.9 * claw)
    piece(c, 'mn.head', [520, 380], 0.025 * wave(t, 0.9, 1) - 0.06 * claw)
    c.restore()
    piece(c, 'mn.staff', [250, 435], 0.006 * breath)
  })
  c.restore()
}

// ── Soup ─────────────────────────────────────────────────────────────────────

// With everything he owns on his back. He looks left. walk: how far he is in his steps, in
// radians, and going: whether he walks at all, 0 to 1. speaks: 0 to 1
export function soup(c, t, { walk = 0, going = 0, speaks = 0 } = {}) {
  const swing = Math.sin(walk)
  const rests = 1 - going
  drawnAt(c, 0.001, [560, 1455], () => {
    // Everything he carries goes up and down with him
    const up = -14 * going * Math.abs(Math.cos(walk))
    c.save(); c.translate(0, up)
    piece(c, 'p.tail', [670, 1170], 0.08 * wave(t, 1.4) + 0.1 * going * swing)
    c.restore()
    // The foot that he kicks out in the drawing comes down when he stands
    c.save(); c.translate(0, up)
    c.translate(300, 1130); c.rotate(-0.92 * rests - 0.45 * going * (1 - swing) * 0.5); c.scale(1 + 0.32 * rests, 1 + 0.2 * rests); c.translate(-300, -1130)
    paste(c, ['p.kick'], INKED)
    c.restore()
    piece(c, 'p.leg', [605, 1140], 0.28 * going * swing)
    c.save(); c.translate(560, 1300 + up); c.rotate(0.03 * going * swing + 0.006 * wave(t, 1.3)); c.translate(-560, -1300)
    paste(c, ['p.body'], INKED)
    piece(c, 'p.head', [430, 670], 0.02 * wave(t, 1.1) + 0.05 * speaks * wave(t, 3.1) + 0.03 * going * swing)
    c.restore()
  })
}

// ── Places ───────────────────────────────────────────────────────────────────

// The skull of a dragon, with a throne between its jaws. The seat is 1.2 metres up
export const skullThrone = (c, size = 0.0055) => drawnAt(c, size, [768, 1000], () => paste(c, ['throne'], INKED))

// A dead tree, `high` units high. There are seven: 3 is only a stump, and 4 lies over
const TREES = [[230, 500, 480], [640, 465, 440], [1010, 480, 440], [1350, 455, 400], [120, 940, 365], [750, 965, 440], [1120, 975, 460]]
export function deadTree(c, high, n, { flip = false } = {}) {
  const [x, y, tall] = TREES[n]
  c.save()
  if (flip) c.scale(-1, 1)
  drawnAt(c, high / tall / 31, [x, y], () => paste(c, [`tree.${n}`], INKED))
  c.restore()
}

// Buildings of a village, `high` units high with the roof. There are fifteen: 1 is an inn, 3
// has a stall, 5 is a watermill, 9 stands in a tree, 10 is a market tent, 14 a stable
const HOMES = [[195, 345, 265], [515, 343, 318], [820, 343, 285], [1130, 343, 260], [1405, 343, 290], [165, 655, 257], [475, 650, 258], [785, 648, 215], [1100, 650, 255], [1390, 650, 252], [145, 955, 195], [400, 957, 205], [665, 957, 285], [985, 957, 170], [1340, 957, 220]]
export function building(c, high, n, { flip = false } = {}) {
  const [x, y, tall] = HOMES[n]
  c.save()
  if (flip) c.scale(-1, 1)
  drawnAt(c, high / tall / 31, [x, y], () => paste(c, [`home.${n}`], INKED))
  c.restore()
}

// Leviathan, the city that sails, with its keel at 0,0
export const floatingCity = (c, size = 0.0075) => drawnAt(c, size, [800, 930], () => paste(c, ['city'], INKED))

// The net that it fishes with, hanging from above, its lowest point at 0,0
export function cityNet(c, size = 0.0036) {
  drawnAt(c, size, [768, 950], () => {
    paste(c, ['net'], INKED)
    c.strokeStyle = INKED; c.lineWidth = 11
    c.beginPath(); for (const [x, y, w] of [[2, 4, -1], [44, 2, -1], [1500, 2, 1], [1533, 4, 1]]) { c.moveTo(x, y); c.lineTo(x + w * 420, -640) } c.stroke()
  })
}

// The mouth of a cave, with the ground in the middle of it at 0,0. On both sides it goes on
// as in a mirror, so that no edge shows
export function caveMouth(c, size = 0.0105) {
  drawnAt(c, size, [755, 762], () => {
    paste(c, ['cave.rocks'], '#2a1c12')
    for (const x of [0, 1536]) { c.save(); c.beginPath(); c.rect(x ? 1535 : -601, 0, 602, 870); c.clip(); c.translate(x * 2, 0); c.scale(-1, 1); paste(c, ['cave.rocks'], '#2a1c12'); c.restore() }
  })
}

// Lord Erasmus, Cloak and the queen as they sit in their drawings, with the ground at 0,0. nod: how far
// they turn their head
const seated = (who, size, at) => (c, t, { nod = 0 } = {}) => drawnAt(c, size, at, () => {
  paste(c, [`${who}.whole`], INKED)
  piece(c, `${who}.head`, who === 'crouching' ? [610, 470] : who === 'enthroned' ? [496, 300] : [615, 405], nod + 0.018 * wave(t, 0.9))
})
export const erasmusSits = seated('erasmus', 0.00112, [545, 1470])
export const queenSits = seated('enthroned', 0.00152, [496, 1000])
export const cloakSits = seated('crouching', 0.001, [420, 1400])

// Darkhaven on its rock, with the foot of it at 0,0. To both sides its hills go on as in a
// mirror, and are lost in the haze
export const darkhavenDrawn = (c, size = 0.0075) => drawnAt(c, size, [830, 985], () => {
  paste(c, ['dh.city'], INKED)
  for (const x of [0, 1536]) { c.save(); c.beginPath(); c.rect(x ? 1535 : -419, 0, 420, 1024); c.clip(); c.translate(x * 2, 0); c.scale(-1, 1); paste(c, ['dh.city'], INKED); c.restore() }
  c.globalCompositeOperation = 'destination-out'
  for (const [from, to] of [[-420, 60], [1956, 1476]]) { const haze = c.createLinearGradient(from, 0, to, 0); haze.addColorStop(0, 'rgba(0,0,0,1)'); haze.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = haze; c.fillRect(Math.min(from, to) - 10, -10, Math.abs(to - from) + 10, 1044) }
  c.globalCompositeOperation = 'source-over'
})

// Tir'al'kar on its mountain, and Vel'zarath around its harbour, with what is in front of them
// at 0,0. To both sides they are lost in the haze
const lostIn = (c, wide, high) => {
  c.globalCompositeOperation = 'destination-out'
  for (const [from, to] of [[0, wide * 0.12], [wide, wide * 0.88]]) { const haze = c.createLinearGradient(from, 0, to, 0); haze.addColorStop(0, 'rgba(0,0,0,1)'); haze.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = haze; c.fillRect(Math.min(from, to) - 2, -9, Math.abs(to - from) + 4, high + 18) }
  c.globalCompositeOperation = 'source-over'
}
export const tiralkarDrawn = (c, size = 0.0092) => drawnAt(c, size, [887, 887], () => { paste(c, ['tk.city'], INKED); lostIn(c, 1774, 887) })
export const velzarathDrawn = (c, size = 0.0078) => drawnAt(c, size, [1086, 724], () => { paste(c, ['vz.city'], INKED); lostIn(c, 2172, 724) })

// Khemrath, a city split in two, and the Holdfasts that keep it together: with the ground
// between them at 0,0. The mountains go on to both sides as in a mirror, into the haze
export const khemrathDrawn = (c, size = 0.0098) => drawnAt(c, size, [768, 1024], () => {
  paste(c, ['kh.city'], INKED)
  for (const x of [0, 1536]) { c.save(); c.beginPath(); c.rect(x ? 1535 : -499, 0, 500, 1024); c.clip(); c.translate(x * 2, 0); c.scale(-1, 1); paste(c, ['kh.city'], INKED); c.restore() }
  c.globalCompositeOperation = 'destination-out'
  for (const [from, to] of [[-500, 40], [2036, 1496]]) { const haze = c.createLinearGradient(from, 0, to, 0); haze.addColorStop(0, 'rgba(0,0,0,1)'); haze.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = haze; c.fillRect(Math.min(from, to) - 10, -10, Math.abs(to - from) + 10, 1044) }
  c.globalCompositeOperation = 'source-over'
})

// The mountain that Darkhaven is built on and into. Some of its towers are built into it high
// above the rest: [what of the drawing, its foot there, x and y on the mountain, how large]
const HIGH_UP = [
  [[[42, 652], [42, 390], [215, 245], [350, 480], [345, 520], [282, 560], [282, 652]], [160, 650], -118, -158, 0.13],
  [[[735, 566], [735, 330], [766, 205], [802, 330], [818, 360], [962, 440], [978, 566]], [856, 564], -46, -212, 0.12],
  [[[1282, 480], [1282, 250], [1370, 345], [1408, 300], [1452, 420], [1442, 530]], [1364, 505], 142, -170, 0.15],
]
// The rock on both sides of the cave, in four pieces that meet along ridges: [where, what of
// the drawing is there, mirrored or not]. All its cracks lead up towards the summit
const ROCK = [[-372, 140, 1], [-151, 1420, -1], [0, 490, -1], [150, 1085, 1]]
const RIDGES = [[-600, -600], [-92, -218], [10, -16], [96, 214], [600, 600]].map(([top, foot], n) => Array.from({ length: 25 }, (_, k) => {
  const u = k / 24
  return [top + (foot - top) * u ** 1.2 + (n % 4 ? 5 * Math.sin(k * 2.3 + n * 2) + 7 * Math.sin(k * 0.9 + n) : 0), -340 + 350 * u]
}))
export function mountainDrawn(c) {
  const along = (points, first) => points.forEach(([x, y], n) => c[first && !n ? 'moveTo' : 'lineTo'](x, y))
  mountainside(c, () => {
    ROCK.forEach(([at, x, way], i) => {
      c.save()
      c.beginPath(); along(RIDGES[i], true); along([...RIDGES[i + 1]].reverse()); c.clip()
      c.translate(at, 0); c.scale(0.62 * way, 0.62); c.translate(-x, -550)
      paste(c, ['cave.face'], '#2a1c12')
      c.restore()
    })
    c.globalCompositeOperation = 'destination-out'
    c.lineJoin = c.lineCap = 'round'
    for (const ridge of RIDGES.slice(1, 4)) for (let k = 0; k < ridge.length - 1; k++) { c.lineWidth = 1.7 + 1.1 * Math.sin(k * 0.7); c.beginPath(); along(ridge.slice(k, k + 2), true); c.stroke() }
    c.globalCompositeOperation = 'source-over'
  }, 3)
  HIGH_UP.forEach(([shape, [x, y], left, up, k], i) => {
    const wide = (Math.max(...shape.map((p) => p[0])) - Math.min(...shape.map((p) => p[0]))) * k
    c.save()
    c.translate(left, up)
    c.save(); c.translate(0, -1.5); buttress(c, wide * 1.08, 62, i + 4, INKED); c.restore()
    c.scale(k, k); c.translate(-x, -y)
    c.beginPath(); shape.forEach(([a, b], n) => c[n ? 'lineTo' : 'moveTo'](a, b)); c.clip()
    paste(c, ['dh.city'], INKED)
    c.restore()
  })
}

// Zah'raan, with the sand before its gates at 0,0
export const zahraanDrawn = (c, size = 0.0085) => drawnAt(c, size, [820, 880], () => {
  paste(c, ['z.city'], INKED)
  // Lost in the haze to both sides
  c.globalCompositeOperation = 'destination-out'
  for (const [from, to] of [[0, 330], [1536, 1290]]) { const haze = c.createLinearGradient(from, 0, to, 0); haze.addColorStop(0, 'rgba(0,0,0,1)'); haze.addColorStop(0.15, 'rgba(0,0,0,.9)'); haze.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = haze; c.fillRect(Math.min(from, to) - 10, 200, Math.abs(to - from) + 20, 900) }
  c.globalCompositeOperation = 'source-over'
})

// Sundrel, the second sun, that hovers over it, with its middle at 0,0. falls: how far down
// its lines reach, in metres
export function sundrel(c, falls, size = 0.0085) {
  drawnAt(c, size, [820, 194], () => {
    c.strokeStyle = INKED; c.lineWidth = 2.4
    c.beginPath()
    for (const [x, late] of [[633, 0.1], [657, 0.02], [711, 0], [905, 0], [967, 0.03], [1003, 0.09]]) { const y = 194 + Math.sqrt(Math.max(0, 190 ** 2 - (x - 820) ** 2)); c.moveTo(x, y - 4); c.lineTo(x, 194 + falls / size + late * 300) }
    c.stroke()
    paste(c, ['z.sundrel'], INKED)
  })
}

// ── The ship ─────────────────────────────────────────────────────────────────

// Its sails, each from the yard it hangs from
const SAILS = [
  [[[437, 452], [172, 668]], [[437, 452], [395, 520], [372, 600], [380, 690], [330, 665], [250, 650], [172, 668]]],
  [[[490, 376], [692, 328]], [[490, 376], [692, 328], [660, 370], [650, 430], [655, 480], [682, 527], [620, 502], [560, 497], [500, 515], [455, 557], [437, 520], [433, 470], [450, 420]]],
  [[[440, 572], [692, 541]], [[440, 572], [692, 541], [655, 590], [637, 640], [640, 700], [659, 753], [600, 710], [540, 690], [480, 700], [448, 725], [444, 746], [415, 690], [406, 640], [415, 600]]],
  [[[785, 240], [1000, 187]], [[785, 240], [1000, 187], [972, 240], [970, 300], [985, 355], [1030, 407], [940, 378], [850, 372], [780, 395], [735, 430], [722, 449], [711, 400], [714, 340], [740, 285]]],
  [[[712, 467], [1047, 417]], [[712, 467], [1047, 417], [1000, 490], [975, 570], [973, 650], [1001, 753], [930, 705], [840, 682], [770, 688], [725, 715], [712, 746], [680, 690], [664, 620], [667, 560], [690, 500]]],
  [[[1268, 392], [1120, 505]], [[1268, 392], [1250, 440], [1250, 520], [1280, 600], [1322, 650], [1200, 645], [1110, 665], [1060, 702], [1053, 690], [1090, 600], [1120, 505]]],
]
const MASTS = [[[588, 330], [587, 780], 12], [[878, 190], [871, 860], 14], [[1130, 400], [1131, 760], 12], [[1333, 585], [1322, 685], 4]]

// It sails to the right, and lies in the water at 0,0. Its deck amidships is DECK_AT pixels
// higher. sail: 0 for all of them furled, to 1
// The rope ladders and stays that end behind a sail in the drawing, and go on behind it: [where
// their ropes begin, where they meet at the mast], and single ropes
const LADDERS = [
  [[[535, 716], [549, 717], [562, 719]], [580, 528]], [[[650, 674], [635, 754]], [592, 530]], [[[804, 716], [824, 716], [845, 717]], [866, 410]],
  [[[945, 735], [919, 737]], [884, 410]], [[[994, 576], [987, 614], [985, 652]], [890, 412]],
]
const STAYS = [[[334, 670], [584, 468]], [[374, 638], [440, 566]], [[978, 252], [884, 150]], [[977, 314], [884, 246]], [[912, 380], [884, 250]], [[830, 380], [872, 250]], [[622, 534], [596, 350]], [[536, 546], [584, 350]]]
export const DECK_AT = 77
export function vesselDrawn(c, t, { size = 0.0087, sail = 1 } = {}) {
  c.save()
  c.scale(-1, 1)
  c.rotate(0.006 * wave(t, 0.8))
  drawnAt(c, size, [800, 945], () => {
    paste(c, ['ship'], INKED)
    if (sail < 0.99) {
      const s = 0.4 + 0.6 * sail
      const outline = (points) => { c.beginPath(); points.forEach(([x, y], i) => { const [px, py] = points[(i + points.length - 1) % points.length]; i ? c.quadraticCurveTo((px + x) / 2, (py + y) / 2, x, y) : c.moveTo(x, y) }); c.closePath() }
      c.globalCompositeOperation = 'destination-out'
      for (const [, sheet] of SAILS) { outline(sheet); c.lineWidth = 13; c.fill(); c.stroke() }
      c.globalCompositeOperation = 'source-over'
      c.fillStyle = c.strokeStyle = INKED; c.lineCap = 'round'
      const rope = (a, b, w) => { c.lineWidth = w; c.beginPath(); c.moveTo(...a); c.lineTo(...b); c.stroke() }
      for (const [feet, top] of LADDERS) {
        for (const foot of feet) rope(foot, [top[0] + (foot[0] - top[0]) * 0.06, top[1]], 4.6)
        const [one, other] = [feet[0], feet.at(-1)]
        const steps = Math.round(Math.hypot(one[0] - top[0], one[1] - top[1]) / 27)
        for (let i = 0; i < steps - 1; i++) { const k = i / steps; const at = (p) => [p[0] + (top[0] + (p[0] - top[0]) * 0.06 - p[0]) * k, p[1] + (top[1] - p[1]) * k]; const [p, q] = [at(one), at(other)]; const out = Math.sign(p[0] - q[0]) * 3; rope([p[0] + out, p[1]], [q[0] - out, q[1]], 3.4) }
      }
      for (const [a, b] of STAYS) rope(a, b, 3.6)
      for (const [[ax, ay], [bx, by], w] of MASTS) { c.lineWidth = w * 2; c.beginPath(); c.moveTo(ax, ay); c.lineTo(bx, by); c.stroke() }
      // Drawn up towards their yard
      for (const [[a, b], sheet] of SAILS) {
        const [dx, dy] = [b[0] - a[0], b[1] - a[1]]
        outline(sheet.map(([x, y]) => { const k = ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy); const [px, py] = [a[0] + dx * k, a[1] + dy * k]; return [px + (x - px) * s, py + (y - py) * s] }))
        c.fill(); c.lineWidth = 9; c.beginPath(); c.moveTo(...a); c.lineTo(...b); c.stroke()
      }
      // Into the drawing as it is, without a jump
      if (sail > 0.8) { c.globalAlpha = (sail - 0.8) / 0.19; paste(c, ['ship'], INKED); c.globalAlpha = 1 }
    }
  })
  c.restore()
}

// ── Cosmos ───────────────────────────────────────────────────────────────────

// Follows Marigold (see play.js), and walks towards +x: in his drawing he looks left.
// step(t, pace): pace 0 for standing still. turn(k): around, 0 to 1
export function cosmos() {
  const [size, floor] = [0.00088, 848]
  const g = new Group()
  const made = (name, [x, y], [w, h], z) => {
    const { object } = drawn((c) => { c.scale(-size * 31, size * 31); c.translate(-x, -y); paste(c, [name], INKED) }, { w, h, below: h, hand: 0, res: 16 })
    object.position.set((700 - x) * size, (floor - y) * size, z)
    g.add(object)
    return object
  }
  const tail = made('c.tail2', [1045, 520], [20, 11], -0.01)
  const legs = [['c.fore', [460, 630]], ['c.back2', [765, 650]], ['c.near2', [625, 630]], ['c.hind', [930, 630]]].map(([name, at]) => made(name, at, [12, 7.5], 0))
  const body = made('c.body', [700, 640], [24, 12.5], 0)
  const head = made('c.face', [510, 440], [19, 7.5], 0.01)
  const [bodyY, headY] = [body.position.y, head.position.y]
  // He turns around in the ink like everybody else: another one of him, looking the other way
  const pieces = [...g.children]
  const twin = new Group()
  twin.scale.x = -1
  twin.visible = false
  const others = pieces.map((one) => {
    const other = one.clone()
    other.material = one.material.clone()
    other.material.uniforms = { ...one.material.uniforms, uDark: { value: 0 } }
    twin.add(other)
    return other
  })
  const dark = pieces.map((one) => one.material.uniforms.uDark.value)
  g.add(twin)
  return {
    object: g,
    turn(k) {
      twin.visible = k < 1
      const [now, was] = [ease(k * 1.7), 1 - ease(k * 1.7 - 0.7)]
      pieces.forEach((one, i) => { one.material.uniforms.uDark.value = dark[i] * now; others[i].material.uniforms.uDark.value = dark[i] * was })
      if (k < 1) pieces.forEach((one, i) => { others[i].position.copy(one.position); others[i].rotation.copy(one.rotation); others[i].scale.copy(one.scale) })
    },
    step(t, pace) {
      legs.forEach((leg, i) => { leg.rotation.z = 0.42 * pace * Math.sin(t * 9 + [0, Math.PI, Math.PI * 0.95, Math.PI * 1.95][i]) })
      const up = 0.008 * pace * Math.sin(t * 18)
      body.position.y = bodyY + up
      head.position.y = headY + up * 1.4
      head.rotation.z = 0.045 * wave(t, 1.7) + 0.03 * pace
      tail.rotation.z = 0.07 * wave(t, 2.1) + 0.12 * pace * wave(t, 9)
    },
  }
}
