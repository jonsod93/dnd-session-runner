import CUTOUTS from './cutouts.json'
import { tailor } from './tailor'

// The people drawn for every race in assets/silhouettes/ as bodies for the rest of the cast,
// numbered from left to right in their picture: h humans, e elves, d dwarves, t tabaxi,
// g gnomes, o orcs, u hobgoblins and n goblins (h1 to h6, and so on). And three who have a
// drawing of their own: king, blade and akram. Where to cut them: scripts/ink-people.mjs and
// scripts/ink-more-people.mjs.

// Metres to a pixel, how tall that makes them compared to somebody of 57 in the flat cast
const KINDS = { h: [0.00228, 1], e: [0.00228, 1], t: [0.0023, 1], d: [0.00248, 0.8], g: [0.00235, 0.72], o: [0.00232, 1], u: [0.0031, 1], n: [0.00265, 0.64], king: [0.0016, 1], blade: [0.00153, 1], akram: [0.00158, 1] }
const kindOf = (who) => KINDS[who] ?? KINDS[who[0]]
const WOMEN = new Set(['h4', 'h5', 'h6', 'e4', 'e5', 'e6', 'd4', 'd5', 'd6', 't4', 't5', 't6', 'g4', 'g5', 'g6', 'o4', 'o5', 'o6', 'u4', 'n5'])
const WIDE = new Set(['h6', 'e6', 't6', 'o6']) // sleeves so wide that the far one only looks right as it hangs
const CROSSED = { d2: 'd3', g2: 'g1', n2: 'n3' } // arms over their chest, and whose they borrow to measure by

const partOf = (name) => { for (const sheet of Object.values(CUTOUTS)) if (sheet.parts[name]) return sheet.parts[name]; return null }

// Whose near arm hangs beside them in the drawing, so that a blade can hang from it
const HANGING = new Set(['h1', 'h2', 'h3', 'h4', 'h5', 'e1', 'e2', 'e3', 'e4', 'e5', 't1', 't2', 't3', 't4', 'd1', 'd3', 'o1', 'o2', 'o3', 'o4', 'o5', 'u1', 'u2', 'u3', 'u5', 'n3'])
// Who carries something in the hand that is nearest to us in the drawing, and so uses the
// other one for everything else
const OTHER = new Set(['akram', 'u6', 'n4'])

// look: { body: 'h1', head: whose head they have instead, or 'own' for the one the tailor
// makes from their look, k: how large they are }, and what else is in their look: cape,
// held, shield, noose, diadem, lash, tendrils.
export function bodied(look, scene, fine) {
  const { body, head = body, k = 1 } = look
  const [metres, tall] = kindOf(body)
  const part = (name) => (partOf(`${body}.${name}`) ? `${body}.${name}` : null)
  const own = head === 'own'
  // Their heads may come from a picture of another size
  const headScale = own ? undefined : kindOf(head)[0] / metres
  const wants = [own && 'head', own && 'locks', 'cape', 'weapon', 'shield', 'noose', 'diadem', 'lash', 'tendril'].filter(Boolean)
  const made = tailor({ woman: WOMEN.has(body), ...look, sheath: undefined }, scene, { fine, only: wants })
  // The tailor's measures, brought to theirs
  const size = tall * k
  const scale = (1.84 / 956) * (own && look.gnome ? 1.12 : 1)
  const torso = partOf(part('torso'))
  const neck = torso.joints[2]
  const shift = [neck[0] - made.neck[0] * (scale / metres), neck[1] - made.neck[1] * (scale / metres)]
  const short = tall < 1 ? 0.76 : 1 // what small people carry
  const arms = CROSSED[body]
  const hand = (side) => (OTHER.has(body) ? { r: 'l', l: 'r' }[side] : side)
  const limbs = (side) => (arms ? { moves: `${arms}.${side}`, hidden: true } : side === 'l' && WIDE.has(body) ? { still: made.staff ? undefined : part('l'), moves: part('r') } : { moves: part(side) })
  const shoulder = (side) => partOf(arms ? part('torso') : part(side)).joints[arms ? 1 : 0]
  const skirt = partOf(part('skirt'))
  // What they carry in their drawing, unless they are given something else
  const [sword, staff] = ['sword', 'staff'].map((name) => (look.held ? null : part(name)))
  const reach = (name) => { const [[a, b], [x, y]] = partOf(name).joints; return Math.hypot(x - a, y - b) * metres * k }
  const [sx, , sw] = skirt.box
  return {
    sheet: made.sheet, own: scale / metres, metres: metres * k, size, body: WOMEN.has(body) ? 'woman' : 'man',
    torso: part('torso'), head: own ? 'head' : `${head}.head`, headScale,
    shoulders: { r: shoulder(hand('r')), l: shoulder(hand('l')) }, arms: { r: limbs(hand('r')), l: limbs(hand('l')) },
    legs: Object.fromEntries(['r', 'l'].map((s) => [s, { leg: part(`l${s}`), still: part(`f${s}`), moves: part('fl') }])),
    tails: [
      ...(part('cape') ? [{ part: part('cape'), from: 'back', side: -1 }] : []),
      ...(part('cloak') ? [{ part: part('cloak'), free: true, stiff: 0.6 }] : []),
      ...(!own && partOf(`${head}.braid`) ? [{ part: `${head}.braid`, scale: headScale, from: 'head', behind: 0.12, stiff: 0.9 }] : []),
      // Hair that the wind has hold of
      ...(!own && partOf(`${head}.hair`) ? [{ part: `${head}.hair`, scale: headScale, from: 'head', free: true, stiff: 0.45 }] : []),
      ...(part('tail') ? [{ part: part('tail'), free: true, stiff: 0.7 }] : []),
      { part: part('skirt'), stiff: 1.6, half: skirt.joints.map(([x], i) => (i ? Math.max(20, Math.min(x - sx, sx + sw - x)) : 50)) },
      // Everything below the neck is hung from their own shoulders
      ...made.tails.filter(({ part: name }) => made.sheet.parts[name]).map((tail) => ({ ...tail, shift: tail.from === 'head' ? undefined : shift, behind: 0.2 })),
    ],
    fixed: [...made.fixed.filter(({ part: name }) => name === 'shield'), ...(look.diadem ? [{ part: 'diadem', on: 'head', at: BROWS[own ? body : head].map((p) => p.map((v) => v * (headScale ?? 1))) }] : [])],
    held: sword ? { part: sword, long: reach(sword), trail: SWORDS[body], steady: true } : body === 'akram' && staff ? { part: staff, long: 1.1 } : made.held && { ...made.held, scale: (scale / metres) * short, trail: HANGING.has(body) ? -2.2 : undefined }, staff: staff ? { part: staff, scale: 1, ...STAFFS[body] } : made.staff && { ...made.staff, side: body === 'g3' ? 'r' : 'l', scale: (scale / metres) * (made.staff.hangs ? 1 : short) },
    stoop: made.stoop,
  }
}
// How a blade hangs from the hand in the drawing. And their staffs: how far below the hand the
// ground is, in which hand, and where that is if it is not in front of them
const SWORDS = { u1: -1.11, u6: 1.4, blade: -0.44 }
const STAFFS = { g6: { below: 320, side: 'l' }, u4: { below: 455, side: 'l' }, n4: { below: 308, side: 'l', out: -0.58, bend: -1 }, akram: { below: 733, side: 'l', out: -0.4, bend: -1 } }
// Where a crown sits: from the back of the head to the forehead
const BROWS = { h6: [[1562, 118], [1652, 126]], h4: [[1040, 118], [1106, 124]], e6: [[1566, 108], [1648, 112]], t6: [[1606, 128], [1690, 138]], king: [[580, 148], [686, 158]], n5: [[1262, 348], [1336, 356]] }
