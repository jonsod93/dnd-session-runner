import * as LOOKS from '../scenes/cast'
import { cutout } from './cutout'
import { dressed, fiddle } from './dressed'
import { cosmos as raccoon } from './creatures'
import { weaponSheet } from './tailor'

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
const ODD_LATER = { ...ODD, shoulders: { r: ODD.shoulders.l, l: ODD.shoulders.r }, arms: { r: { moves: 'o.other' }, l: { moves: 'o.stump' } }, held: { ...ODD.held, trail: -0.95 },
  // Looking left, the drawing is mirrored, and then the other arm is the right one
  mirrored: { shoulders: ODD.shoulders, arms: { r: { moves: 'o.arm' }, l: { moves: 'o.stump' } }, trail: ODD.held.trail } }
// Seen from far away, or from close by
const sized = (spec, size = 1) => (size === 1 ? spec : { ...spec, metres: spec.metres * size, size: spec.size * size })
export const odd = (pack, scene, { size } = {}) => cutout(pack, scene, sized({ ...ODD, sheet: weaponSheet('sword') }, size))
export const odd_later = (pack, scene, { size } = {}) => cutout(pack, scene, sized({ ...ODD_LATER, sheet: weaponSheet('sword') }, size))

const SAMUEL = {
  metres: 0.00172, size: 1.04, torso: 's.torso', head: 's.head',
  shoulders: { r: [808, 228], l: [1000, 243] },
  arms: { r: { still: 's.pocket', moves: 'c.sleeve' }, l: { moves: 'c.sleeve', other: 's.book' } },
  legs: { r: { leg: 's.near', still: 's.toe', moves: 's.shoe' }, l: { leg: 's.near', still: 's.shoe', moves: 's.shoe', stance: 0.05 } },
  hips: { r: [888, 560], l: [952, 560] },
  tails: [{ part: 's.back', side: -1 }, { part: 's.front', side: 1 }],
  // At his hip with the pommel in front, and the point out behind him
  held: { part: 's.rapier', worn: true, long: 0.86, wears: [[1040, 500], [608, 722]] },
}
// wants: { l: 1 } for the book
export function samuel(pack, scene, { size } = {}) {
  const actor = cutout(pack, scene, sized(SAMUEL, size))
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
export const chamel = (pack, scene, { size } = {}) => fiddle(cutout(pack, scene, sized(CHAMEL, size)), scene, size)

const MARIGOLD = {
  body: 'woman', metres: 0.00288, size: 0.7, torso: 'm.torso', head: 'm.head',
  shoulders: { r: [328 - 204, 166], l: [328 - 124, 168] },
  arms: { r: { moves: 'm.arm' }, l: { still: 'm.potion', moves: 'm.arm' } },
  legs: { r: { leg: 'm.far', still: 'm.other', moves: 'm.shoe' }, l: { leg: 'm.near', still: 'm.shoe', moves: 'm.shoe' } },
  tails: [{ part: 'm.skirt', stiff: 1.8 }, { part: 'm.bag', stiff: 2.4 }],
  fixed: [{ part: 'm.herbs' }],
}
export function marigold(pack, scene, { size } = {}) {
  const actor = cutout(pack, scene, sized(MARIGOLD, size))
  if (size) return actor // too far away to see him
  const cosmos = raccoon()
  scene.add(cosmos.object)
  actor.cosmos = cosmos
  return actor
}

// Blood Lord Varrox, in all he wears. He needs no sword.
const VARROX = {
  metres: 0.00272, size: 1.28, torso: 'v.torso', head: 'v.head',
  shoulders: { r: [222, 306], l: [398, 336] },
  arms: { r: { moves: 'v.high', rest: [-1.85, -1.5, -1.45] }, l: { moves: 'v.open', rest: [-1.25, -0.62, -0.2] } },
  legs: { r: { leg: 'v.near', still: 'v.toe', moves: 'v.shoe' }, l: { leg: 'v.far', still: 'v.shoe', moves: 'v.shoe' } },
  tails: [{ part: 'v.left', from: 'back', side: -1 }, { part: 'v.right', from: 'back', side: 1 }, { part: 'v.drape', from: 'back' }, { part: 'v.fauld', stiff: 3 }],
}
export const varrox = (pack, scene) => cutout(pack, scene, VARROX)

// The orcs of Bramlow, and those who live there
const ORCS = [{ body: 'o2' }, { body: 'o1' }, { body: 'o2', head: 'o1', held: 'battered' }, { body: 'o1', head: 'o2' }]
export const orc = (pack, scene, { seed = 1, light = false } = {}) => dressed({ height: 62, build: 1.42, held: 'axe', k: 1.06, ...ORCS[Math.abs(seed) % 4], seed })(pack, scene, { light })
const FOLK = [['h2', 'h4'], ['h1', 'h5'], ['h3', 'h6']]
export const villager = (pack, scene, { seed = 1, woman = seed % 2 === 1, size = 0.96 } = {}) => dressed({ body: FOLK[seed % 3][+woman] })(pack, scene, { size: size / 0.96 })
export const mayor = dressed({ body: 'h2', head: 'h3', k: 0.98 })
export const girl = dressed({ ...LOOKS.GIRL, woman: true, hat: 'braids', hair: 21, robe: 0.66 })
// Dohma Raskovar, who leads the orcs
export const chief = dressed({ body: 'o3', k: 1.24, height: 76, build: 1.5, seed: 15, held: 'greataxe' })
// Borul Haretusk, the Arcane Overseer of Bramlow
export const overseer = dressed({ ...LOOKS.OVERSEER, collar: undefined, hat: 'hood', body: 'e3', head: 'own', k: 1.03, cape: 0 })
// Aldric, as they remember him
export const aldric = dressed({ body: 'aldric' })

// Idris Qaleem, who tells the story. hands: (t) => { r, l }, where each hand is led when he
// conducts his puppets: [x, y, z, how much, open, , down]. That is where the tips of the
// fingers go. open: 0 to 1, how far the palm is raised. down: how far the hand points below
// straight ahead, in degrees
export const idris = (pack, scene, set = {}) => dressed({ body: 'idris', looms: set.size > 2 })(pack, scene, set)
