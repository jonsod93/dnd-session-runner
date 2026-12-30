import CUTOUTS from './cutouts.json'
import { tailor } from './tailor'

// The thirty people of assets/silhouettes/{humans,elves,dwarves,tabaxi,gnomes}.webp as bodies for
// the rest of the cast: h1 to h6, e1 to e6, d1 to d6, t1 to t6 and g1 to g6, from left to
// right in their picture. Where to cut them: scripts/ink-people.mjs.

// Metres to a pixel, how tall that makes them compared to somebody of 57 in the flat cast
const KINDS = { h: [0.00228, 1], e: [0.00228, 1], t: [0.0023, 1], d: [0.00248, 0.8], g: [0.00235, 0.72] }
const WOMEN = new Set(['h4', 'h5', 'h6', 'e4', 'e5', 'e6', 'd4', 'd5', 'd6', 't4', 't5', 't6', 'g4', 'g5', 'g6'])
const WIDE = new Set(['h6', 'e6', 't6']) // sleeves so wide that the far one only looks right as it hangs
const CROSSED = { d2: 'd3', g2: 'g1' } // arms over their chest, and whose they borrow to measure by

const partOf = (name) => { for (const sheet of Object.values(CUTOUTS)) if (sheet.parts[name]) return sheet.parts[name]; return null }

// Whose near arm hangs beside them in the drawing, so that a blade can hang from it
const HANGING = new Set(['h1', 'h2', 'h3', 'h4', 'h5', 'e1', 'e2', 'e3', 'e4', 'e5', 't1', 't2', 't3', 't4', 'd1', 'd3'])

// look: { body: 'h1', head: whose head they have instead, or 'own' for the one the tailor
// makes from their look, k: how large they are }, and what else is in their look: cape,
// held, shield, noose, diadem, lash, tendrils.
export function bodied(look, scene, fine) {
  const { body, head = body, k = 1 } = look
  const [metres, tall] = KINDS[body[0]]
  const part = (name) => (partOf(`${body}.${name}`) ? `${body}.${name}` : null)
  const own = head === 'own'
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
  const limbs = (side) => (arms ? { moves: `${arms}.${side}`, hidden: true } : side === 'l' && WIDE.has(body) ? { still: made.staff ? undefined : part('l'), moves: part('r') } : { moves: part(side) })
  const shoulder = (side) => partOf(arms ? part('torso') : part(side)).joints[arms ? 1 : 0]
  const skirt = partOf(part('skirt'))
  const [sx, , sw] = skirt.box
  return {
    sheet: made.sheet, own: scale / metres, metres: metres * k, size, body: WOMEN.has(body) ? 'woman' : 'man',
    torso: part('torso'), head: own ? 'head' : `${head}.head`,
    shoulders: { r: shoulder('r'), l: shoulder('l') }, arms: { r: limbs('r'), l: limbs('l') },
    legs: Object.fromEntries(['r', 'l'].map((s) => [s, { leg: part(`l${s}`), still: part(`f${s}`), moves: part('fl') }])),
    tails: [
      ...(part('cape') ? [{ part: part('cape'), from: 'back', side: -1 }] : []),
      ...(!own && partOf(`${head}.braid`) ? [{ part: `${head}.braid`, from: 'head', behind: 0.12, stiff: 0.9 }] : []),
      ...(part('tail') ? [{ part: part('tail'), free: true, stiff: 0.7 }] : []),
      { part: part('skirt'), stiff: 1.6, half: skirt.joints.map(([x], i) => (i ? Math.max(20, Math.min(x - sx, sx + sw - x)) : 50)) },
      // Everything below the neck is hung from their own shoulders
      ...made.tails.filter(({ part: name }) => made.sheet.parts[name]).map((tail) => ({ ...tail, shift: tail.from === 'head' ? undefined : shift, behind: 0.2 })),
    ],
    fixed: [...made.fixed.filter(({ part: name }) => name === 'shield'), ...(look.diadem ? [{ part: 'diadem', on: 'head', at: BROWS[own ? body : head] }] : [])],
    held: made.held && { ...made.held, scale: (scale / metres) * short, trail: HANGING.has(body) ? -2.2 : undefined }, staff: part('staff') && !look.held ? { part: part('staff'), below: 320, side: 'l', scale: 1 } : made.staff && { ...made.staff, side: body === 'g3' ? 'r' : 'l', scale: (scale / metres) * (made.staff.hangs ? 1 : short) },
    stoop: made.stoop,
  }
}
// Where a crown sits: from the back of the head to the forehead
const BROWS = { h6: [[1562, 118], [1652, 126]], h4: [[1040, 118], [1106, 124]], e6: [[1566, 108], [1648, 112]], t6: [[1606, 128], [1690, 138]] }
