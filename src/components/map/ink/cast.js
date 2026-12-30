import { Vector3 } from 'three'
import * as LOOKS from '../scenes/cast'
import { cutout } from './cutout'
import { dressed, fiddle } from './dressed'
import { buildFigure } from './figure'
import { hash } from './hash'
import { raccoon, spikes } from './props'
import { around, wear } from './soft'
import { weaponSheet } from './tailor'

const wearing = (who, ...parts) => parts.map((p) => `${who} ${p}`)
// Longer and thinner than life, as puppets are
const PUPPET = { calf_l: 1.15, calf_r: 1.15, foot_l: 1.17, foot_r: 1.17, lowerarm_l: 1.14, lowerarm_r: 1.14, hand_l: 1.16, hand_r: 1.16, neck_01: 1.08, Head: 1.15 }
const many = (n, make) => Array.from({ length: n }, (_, i) => make(i, i / (n - 1)))
const between = (seed, a, b) => a + (b - a) * hash(seed)

const across = (bone, y, columns, { width = 0.2, depth = 0.13, from = 0.6 } = {}) => many(columns, (_, k) => {
  const a = Math.PI * (from + k * (2 - from * 2))
  return [bone, Math.sin(a) * width, y, -0.05 + Math.cos(a) * depth]
})

// Drawn by those who play them, or for them, and cut out for the shadow stage. Pixels are
// those of the drawing. arms: still is how they hold them when nothing is going on.
const BLADE = 1 / 520 / 0.00197 // the sword is drawn in units of its own
const ODD = {
  metres: 0.00197, size: 1, torso: 'o.torso', head: 'o.head',
  shoulders: { r: [150, 240], l: [343, 246] },
  arms: { r: { moves: 'o.arm' }, l: { moves: 'o.other' } },
  legs: { r: { leg: 'o.near', still: 'o.toe', moves: 'o.shoe' }, l: { leg: 'o.far', still: 'o.shoe', moves: 'o.shoe' } },
  tails: [{ part: 'o.back', side: -1 }, { part: 'o.mid' }, { part: 'o.front', side: 1 }],
  held: { part: 'weapon', scale: BLADE, long: 0.96, trail: -2.2 },
  // On his back, where the strap across his chest holds it, until he needs it
  fixed: [{ part: 'weapon', scale: BLADE, at: [[172, 158], [334, 618]], own: true, when: ({ armed }) => 1 - armed }],
}
// Later on he is without his right hand, the one nearest to us in the drawing, and
// fights with the other. The arm that swings the sword is then the one on that side.
const ODD_LATER = { ...ODD, shoulders: { r: ODD.shoulders.l, l: ODD.shoulders.r }, arms: { r: { moves: 'o.other' }, l: { moves: 'o.stump' } }, held: { ...ODD.held, trail: -0.95 } }
export const odd = (pack, scene) => cutout(pack, scene, { ...ODD, sheet: weaponSheet('sword') })
export const odd_later = (pack, scene) => cutout(pack, scene, { ...ODD_LATER, sheet: weaponSheet('sword') })

const SAMUEL = {
  metres: 0.00172, size: 1.04, torso: 's.torso', head: 's.head',
  shoulders: { r: [808, 228], l: [1000, 243] },
  arms: { r: { still: 's.pocket', moves: 'c.sleeve' }, l: { moves: 'c.sleeve', other: 's.book' } },
  legs: { r: { leg: 's.near', still: 's.toe', moves: 's.shoe' }, l: { leg: 's.near', still: 's.shoe', moves: 's.shoe', stance: 0.05 } },
  hips: { r: [888, 560], l: [952, 560] },
  tails: [{ part: 's.back', side: -1 }, { part: 's.front', side: 1 }],
  held: { part: 's.rapier', worn: true, long: 0.86 },
}
// wants: { l: 1 } for the book
export function samuel(pack, scene) {
  const actor = cutout(pack, scene, SAMUEL)
  actor.wants = (t) => ({ l: actor.reading?.(t) ?? 0 })
  return actor
}

const CHAMEL = {
  metres: 0.00169, size: 1, torso: 'c.torso', head: 'c.head',
  shoulders: { r: [314, 246], l: [478, 258] },
  arms: { r: { still: 'c.pocket', moves: 'c.sleeve' }, l: { moves: 'c.sleeve' } },
  legs: { r: { leg: 'c.near', still: 'c.toe', moves: 'c.shoe' }, l: { leg: 'c.far', still: 'c.shoe', moves: 'c.shoe' } },
  tails: [{ part: 'c.back', side: -1 }, { part: 'c.front', side: 1 }],
  // His violin, over his shoulder
  fixed: [{ part: 'c.scroll', when: ({ actor, t }) => (actor.playing?.(t) > 0.5 ? 0 : 1) }],
}
export const chamel = (pack, scene) => fiddle(cutout(pack, scene, CHAMEL), scene)

const MARIGOLD = {
  body: 'woman', metres: 0.00288, size: 0.7, torso: 'm.torso', head: 'm.head',
  shoulders: { r: [328 - 204, 166], l: [328 - 124, 168] },
  arms: { r: { moves: 'm.arm' }, l: { still: 'm.potion', moves: 'm.arm' } },
  legs: { r: { leg: 'm.far', still: 'm.other', moves: 'm.shoe' }, l: { leg: 'm.near', still: 'm.shoe', moves: 'm.shoe' } },
  tails: [{ part: 'm.skirt', stiff: 1.8 }, { part: 'm.bag', stiff: 2.4 }],
  fixed: [{ part: 'm.herbs' }],
}
export function marigold(pack, scene) {
  const actor = cutout(pack, scene, MARIGOLD)
  const cosmos = raccoon()
  cosmos.object.scale.setScalar(1.15)
  scene.add(cosmos.object)
  actor.cosmos = cosmos
  return actor
}

// Blood Lord Varrox, in all he wears
const VARROX = {
  metres: 0.00272, size: 1.28, torso: 'v.torso', head: 'v.head',
  shoulders: { r: [222, 306], l: [398, 336] },
  arms: { r: { moves: 'v.high', rest: [-1.85, -1.5, -1.45] }, l: { moves: 'v.open', rest: [-1.25, -0.62, -0.2] } },
  legs: { r: { leg: 'v.near', still: 'v.toe', moves: 'v.shoe' }, l: { leg: 'v.far', still: 'v.shoe', moves: 'v.shoe' } },
  tails: [{ part: 'v.left', from: 'back', side: -1 }, { part: 'v.right', from: 'back', side: 1 }, { part: 'v.drape', from: 'back' }, { part: 'v.fauld', stiff: 3 }],
  held: { part: 'v.sword', long: 1.1 },
}
export const varrox = (pack, scene) => cutout(pack, scene, VARROX)

// The orcs of Bramlow, and those who live there
export const orc = (pack, scene, { seed = 1, light = false } = {}) => dressed({ ...LOOKS.ORCS[Math.abs(seed) % 4], seed, furs: true, held: 'axe', strips: true })(pack, scene, { light })
export const villager = (pack, scene, { seed = 1, woman = seed % 2 === 1, size = 0.96 } = {}) => dressed(woman
  ? { height: 53, build: 0.95, seed, woman, hat: ['bun', 'long', 'hood', 'scarf'][Math.floor(seed / 2) % 4], hair: 20, robe: 0.92, apron: seed % 3 === 0 }
  : { height: 56, build: 0.96 + 0.16 * hash(seed), seed, hat: seed % 4 ? ['short', 'swept', 'shaggy'][seed % 3] : 'cap', beard: seed % 3 ? 0 : 3, robe: 0.36 })(pack, scene, { size: size / 0.96 })
export const mayor = dressed({ ...LOOKS.MAYOR, robe: 0, coat: 0.62, collar: undefined, cape: 26 })
export const girl = dressed({ ...LOOKS.GIRL, woman: true, hat: 'braids', hair: 21, robe: 0.66 })
// Dohma Raskovar, who leads the orcs
export const chief = dressed({ ...LOOKS.DOHMA, furs: true, beard: 0, strips: true })
// Borul Haretusk, the Arcane Overseer of Bramlow
export const overseer = dressed({ ...LOOKS.OVERSEER, collar: undefined, hat: 'hood' })
// Aldric, as they remember him
export const aldric = dressed(LOOKS.ALDRIC)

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
