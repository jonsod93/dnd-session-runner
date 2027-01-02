import CUTOUTS from './cutouts.json'
import { tailor } from './tailor'

// The people drawn for every race in assets/silhouettes/ as bodies for the rest of the cast,
// numbered from left to right in their picture: h humans, e elves, d dwarves, t tabaxi,
// g gnomes, o orcs, u hobgoblins and n goblins (h1 to h6, and so on). And those who have a
// drawing of their own, by name: king, akram, everybody at the court of Mírgorûn, idris, who
// tells the story, and aldric, brecca, merrick, solan and his heir, flay and the illithid at
// her side, veradis and aeron, and the Black Iron Pact: anthracia, athenodorus, avalla,
// erasmus, cloak and qar. And rhazim and the dryad, and
// captain saretha with her sandstriders: goliath, hooded, veiled, panther, lizard and curls;
// feral, morines and cilanthe, the vampires, and linsa, the old woman among the vines,
// and ash, the street urchin. Where to cut them: scripts/ink-people.mjs and
// scripts/ink-more-people.mjs.

// Metres to a pixel, how tall that makes them compared to somebody of 57 in the flat cast
const KINDS = { h: [0.00228, 1], e: [0.00228, 1], t: [0.0023, 1], d: [0.00248, 0.8], g: [0.00235, 0.72], o: [0.00232, 1], u: [0.0031, 1], n: [0.00265, 0.64], king: [0.0016, 1], blade: [0.00153, 1], akram: [0.00158, 1],
  amara: [0.00135, 1], blackthorn: [0.00137, 1], calai: [0.00133, 1], eldrina: [0.00115, 0.8], kestrell: [0.0009, 0.68], fellcrest: [0.00125, 1], seraphine: [0.00118, 1], crowned: [0.00118, 1], quenlin: [0.00126, 1], vaiel: [0.00128, 1], matriarch: [0.0013, 1],
  idris: [0.00126, 1],
  aldric: [0.00122, 1], brecca: [0.00123, 1], merrick: [0.00121, 1], solan: [0.00122, 1], heir: [0.00122, 1], flay: [0.0012, 1], illithid: [0.0012, 1], veradis: [0.00103, 0.74], aeron: [0.00104, 0.74],
  anthracia: [0.00121, 1], athenodorus: [0.00128, 1], avalla: [0.00122, 1], erasmus: [0.00128, 1], cloak: [0.00187, 1], qar: [0.0012, 1], rhazim: [0.00121, 1], dryad: [0.00218, 1],
  saretha: [0.00325, 1], goliath: [0.00325, 1], hooded: [0.00325, 1], veiled: [0.00325, 1], panther: [0.00325, 1], lizard: [0.00325, 1], curls: [0.00325, 1], feral: [0.00162, 1], linsa: [0.00115, 0.9], morines: [0.0013, 1], cilanthe: [0.0012, 1], ash: [0.00104, 0.84],
  lizardfolk: [0.00385, 1], sorn: [0.00192, 1], wit: [0.00188, 1], guide: [0.00195, 1], satchel: [0.00192, 1], scarf: [0.00194, 1],
  // The guards, see scripts/ink-guards.mjs
  w1: [0.00455, 1], w2: [0.00455, 1], w3: [0.0044, 0.8], w4: [0.0043, 1], w5: [0.0044, 1], w6: [0.0046, 0.72], w7: [0.0044, 1], w8: [0.0043, 1], w9: [0.0042, 1], w0: [0.0039, 0.64], edric: [0.00201, 1],
  lad: [0.0019, 0.735], tyke: [0.0019, 0.69], younger: [0.0016, 0.62], elder: [0.0017, 0.71], tilo: [0.0018, 0.93],
}
const kindOf = (who) => KINDS[who] ?? KINDS[who[0]]
const WOMEN = new Set(['guide', 'satchel', 'scarf', 'w2', 'w5', 'w8', 'sorn', 'h4', 'h5', 'h6', 'e4', 'e5', 'e6', 'd4', 'd5', 'd6', 't4', 't5', 't6', 'g4', 'g5', 'g6', 'o4', 'o5', 'o6', 'u4', 'n5', 'amara', 'calai', 'eldrina', 'kestrell', 'fellcrest', 'seraphine', 'matriarch', 'flay', 'anthracia', 'avalla', 'dryad', 'saretha', 'veiled', 'curls', 'linsa', 'cilanthe'])
const WIDE = new Set(['h6', 'e6', 't6', 'o6']) // sleeves so wide that the far one only looks right as it hangs. With a staff in that hand they have the arm of number 5, or the sleeve would hide it
// Whose hands are in their pockets, folded or busy in the drawing. They stand like that, and
// use the arms of somebody dressed much like them for everything else: [r, l]. Not Flay's left one: that is a blade
const LENT = { guide: [null, 'guide.r'], e4: [null, 'e4.r'], e5: [null, 'e5.r'], lad: ['lad.l'], tyke: ['lad.l', 'lad.l'], ash: ['merrick.r', 'merrick.l'], brecca: ['merrick.r', 'merrick.l'], flay: ['merrick.r'], solan: ['heir.l', 'heir.l'], heir: ['heir.l'], anthracia: [null, 'anthracia.r'], qar: ['qar.l'], saretha: [null, 'saretha.r'], linsa: [null, 'linsa.r'], veiled: [null, 'veiled.r'], lizard: [null, 'lizard.r'] }
// Who never takes their hands out of their pockets, for nobody else's arms look right on them. Give
// them nothing to hold, and nothing to do but to stand and walk
const POCKETED = new Set(['aldric', 'edric', 'scarf'])
// Whose feet both point the wrong way in the drawing, and in whose boots they walk
const BOOTS = { saretha: 'veiled', hooded: 'veiled' }
// Who hold their arms away from their body in the drawing, and let them hang when nothing is going on
const SPREAD = new Set(['younger', 'elder', 'tilo'])
const CROSSED = { d2: 'd3', g2: 'g1', n2: 'n3' } // arms over their chest, and whose they borrow to measure by

const partOf = (name) => { for (const sheet of Object.values(CUTOUTS)) if (sheet.parts[name]) return sheet.parts[name]; return null }

// Whose near arm hangs beside them in the drawing, so that a blade can hang from it
const HANGING = new Set(['h1', 'h2', 'h3', 'h4', 'h5', 'e1', 'e2', 'e3', 'e4', 'e5', 't1', 't2', 't3', 't4', 'd1', 'd3', 'o1', 'o2', 'o3', 'o4', 'o5', 'u1', 'u2', 'u3', 'u5', 'n3'])
// Who carries something in the hand that is nearest to us in the drawing, and so uses the
// other one for everything else
const OTHER = new Set(['akram', 'u6', 'n4', 'blackthorn', 'w1', 'w2', 'w5', 'w9'])
// Whose gown hides their legs even in the drawing, or who sits in it, and where the ground is
// when they stand. They walk on somebody else's: [ground, whose, how far apart]
const GOWNS = { fellcrest: [1506], seraphine: [1506], matriarch: [1512], cilanthe: [1498], erasmus: [1520, 'athenodorus', 62] }
const SOLES = { h6: 862, athenodorus: 1505 } // where the ground is in their drawing

// looms: larger than life behind the stage, with both hands free. The rest of the look is
// look: { body: 'h1', head: whose head they have instead, or 'own' for the one the tailor
// makes from their look, k: how large they are, grown: how large their head is, tail: null for no tail }, and what else is in their look: cape,
// held, shield, noose, diadem, lash, tendrils.
export function bodied(look, scene, fine) {
  const { body, head = body, k = 1, grown = 1 } = look
  const [metres, tall] = kindOf(body)
  const part = (name) => (partOf(`${body}.${name}`) ? `${body}.${name}` : null)
  const own = head === 'own'
  // Their heads may come from a picture of another size
  const headScale = own ? undefined : (kindOf(head)[0] / metres) * grown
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
  // He tells with the open hand that he holds out behind him in the drawing. In front of
  // him it is turned over
  const lent = (side) => LENT[body]?.[side === 'r' ? 0 : 1]
  const limbs = (side) => (POCKETED.has(body) ? { moves: part(side), pocketed: true } : lent(side) ? { still: part(side), moves: lent(side), reach: kindOf(lent(side).split('.')[0])[0] / metres, tells: side === 'r' } : body === 'idris' ? { still: look.looms && side === 'l' ? undefined : part(side), moves: part('arm'), turned: true, tells: side === 'r', led: look.looms && side === 'l' } : body === 'quenlin' ? { r: { still: part('r'), moves: part('r'), stick: part('stick') }, l: { still: part('violin'), moves: part('l') } }[side] : arms ? { moves: `${arms}.${side}`, hidden: true } : side === 'l' && WIDE.has(body) ? (made.staff ? { moves: `${body[0]}5.r` } : { still: part('l'), moves: part('r') }) : { moves: part(side), rest: SPREAD.has(body) ? partOf(part(side)).joints.slice(1).map(([x, y], i) => { const [a, b] = partOf(part(side)).joints[i]; return -Math.PI / 2 + 0.34 * (Math.atan2(b - y, x - a) + Math.PI / 2) }) : undefined })
  const shoulder = (side) => partOf(arms ? part('torso') : part(side)).joints[arms ? 1 : 0]
  const skirt = part('skirt') && partOf(part('skirt'))
  const [hx, hy] = [torso.joints[0][0], torso.joints[0][1] + 50]
  const [ground, whose = 'h6', apart = 28] = GOWNS[body] ?? []
  const borrowed = ground && ((ground - hy) * metres) / ((SOLES[whose] - partOf(`${whose}.lr`).joints[0][1]) * kindOf(whose)[0])
  // What they carry in their drawing, unless they are given something else
  const [sword, staff] = ['sword', 'staff'].map((name) => (look.held || look.looms ? null : part(name)))
  const reach = (name) => { const [[a, b], [x, y]] = partOf(name).joints; return Math.hypot(x - a, y - b) * metres * k }
  const [sx, , sw] = skirt?.box ?? []
  // Where their hand is in the drawing, which way the elbow points and how the hand is turned
  const asDrawn = ({ ground }) => {
    const [S, E, W, F] = partOf(part(hand('l'))).joints
    const way = (a, b) => Math.atan2(a[1] - b[1], b[0] - a[0])
    const apart = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b))
    return { side: 'l', below: ground - W[1], out: ((W[0] - torso.joints[0][0]) * metres) / tall, bend: apart(way(S, W), way(S, E)) > 0 ? 1 : -1, turned: apart(way(W, F), way(E, W)), lean: true }
  }
  return {
    sheet: made.sheet, own: scale / metres, metres: metres * k, size, body: WOMEN.has(body) ? 'woman' : 'man',
    torso: part('torso'), head: own ? 'head' : `${head}.head`, headScale,
    shoulders: { r: shoulder(hand('r')), l: shoulder(hand('l')) }, arms: { r: limbs(hand('r')), l: limbs(hand('l')) },
    legs: Object.fromEntries(['r', 'l'].map((s) => [s, borrowed ? { leg: `${whose}.l${s}`, still: `${whose}.f${s}`, moves: `${whose}.fl`, scale: (borrowed * kindOf(whose)[0]) / metres } : { leg: part(`l${s}`), still: part(`f${s}`), moves: BOOTS[body] ? `${BOOTS[body]}.fl` : part('fl') }])),
    hips: borrowed && { r: [hx - apart, hy], l: [hx + apart, hy] },
    tails: [
      ...(part('cape') ? [{ part: part('cape'), from: 'back', side: -1 }] : []),
      ...(part('mantle') && look.mantle !== false ? [{ part: part('mantle'), from: 'back', stiff: 1.2, ...(/^w\d/.test(body) && { behind: 0.25 }) }] : []),
      ...['cloak', 'train'].filter((name) => part(name) && look.mantle !== false).map((name) => ({ part: part(name), free: true, stiff: 0.6 })),
      ...(!own && partOf(`${head}.braid`) ? [{ part: `${head}.braid`, scale: headScale, from: 'head', behind: 0.12, stiff: 0.9 }] : []),
      // Hair that the wind has hold of
      ...(!own && partOf(`${head}.hair`) ? [{ part: `${head}.hair`, scale: headScale, from: 'head', free: true, stiff: 0.45, ...FALLS[head] }] : []),
      ...(part('tail') && look.tail !== null ? [{ part: part('tail'), free: true, stiff: 0.7 }] : []),
      ...(skirt ? [{ part: part('skirt'), stiff: 1.6, half: skirt.joints.map(([x], i) => (i ? Math.max(20, Math.min(x - sx, sx + sw - x)) : 50)) }] : []),
      // Everything below the neck is hung from their own shoulders
      ...made.tails.filter(({ part: name }) => made.sheet.parts[name]).map((tail) => ({ ...tail, shift: tail.from === 'head' ? undefined : shift, behind: 0.2 })),
    ],
    fixed: [...made.fixed.filter(({ part: name }) => name === 'shield'), ...(look.diadem ? [{ part: 'diadem', on: 'head', at: BROWS[own ? body : head].map((p) => p.map((v) => v * (headScale ?? 1))) }] : [])],
    held: sword ? { part: sword, long: reach(sword), trail: SWORDS[body], steady: true, ...(part('second') && { worn: true, second: part('second') }) } : body === 'akram' && staff ? { part: staff, long: 1.1 } : made.held && { ...made.held, curved: ['scimitar', 'katana'].includes(look.held), scale: (scale / metres) * short, trail: HANGING.has(body) ? -2.2 : undefined }, staff: staff ? { part: staff, scale: 1, ...(STAFFS[body].ground ? asDrawn(STAFFS[body]) : STAFFS[body]) } : made.staff && { ...made.staff, side: body === 'g3' ? 'r' : 'l', scale: (scale / metres) * (made.staff.hangs ? 1 : short) },
    stoop: made.stoop, gaze: body === 'idris' ? 0.3 : 0,
  }
}
// Whose hair the wind has hold of in the drawing, although it should fall: how much of the way
// down each length of it hangs, and how far it is gathered from there on
const FALLS = { king: { falls: [0.5, 0.8, 0.92], gather: [0.95, 0.84, 0.72, 0.66] } }
// How a blade hangs from the hand in the drawing. And their staffs: how far below the hand the
// ground is, and in which hand. Or only where the ground is, to hold it just as in the drawing
const SWORDS = { w2: -1.73, w4: -1.88, w7: -1.88, brecca: -1.15, u1: -1.11, u6: 1.4, blade: -0.44, erasmus: -1.24 }
const STAFFS = { w1: { ground: 490 }, w3: { ground: 489 }, w5: { ground: 998 }, w6: { ground: 998 }, w8: { ground: 999 }, w9: { ground: 999 }, w0: { ground: 997 }, g6: { below: 320, side: 'l' }, u4: { below: 455, side: 'l' }, n4: { ground: 780 }, akram: { ground: 1258 }, amara: { ground: 1503 }, blackthorn: { ground: 1440 }, matriarch: { ground: 1512 }, idris: { ground: 1508 }, athenodorus: { ground: 1508 }, avalla: { ground: 1506 }, linsa: { ground: 1468 } }
// Where a crown sits: from the back of the head to the forehead
const BROWS = { h6: [[1562, 118], [1652, 126]], h4: [[1040, 118], [1106, 124]], e6: [[1566, 108], [1648, 112]], king: [[580, 148], [686, 158]], n5: [[1262, 348], [1336, 356]], seraphine: [[446, 92], [592, 76]] }
