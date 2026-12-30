import * as LOOKS from '../scenes/cast'
import { dressed } from './dressed'

// Everybody else in the story. Who they are is the same as in the flat scenes, down to
// their profile and what is on their head (see ../scenes/cast.js), only here the tailor
// makes shadow puppets of them (see tailor.js).
// The players see these: no spoilers in names or comments.

const women = ['SURVIVOR', 'KIRA', 'FLAY', 'BONESEEKER', 'CALITHA', 'WIDOW', 'SARETHA', 'PEDDLER', 'PEDDLER_REVEALED', 'DRYAD', 'OLD_WOMAN', 'QUEEN', 'MATRIARCH', 'AMARA', 'FELLCREST', 'ELDRINA', 'ANTHRACIA', 'AVALLA', 'LOVER', 'SHIPPER', 'SCOUT', 'RESEARCHER', 'KEEPER', 'KESTRELL', 'NONNA', 'NONNA_ROUSED', 'CAPTAIN']
// Their stiff collars stick out like plates when they are seen this close
const plain = (look) => ({ ...look, tone: undefined, collar: undefined })
// Horns that curl, and tails that sway
const MORE = { HIGH_PRIEST_TURNED: { behind: undefined, tendrils: 6 }, NONNA_ROUSED: { behind: undefined, hump: true }, AMARA: { crown: undefined, horns: 0.7 }, BLACKTHORN: { crown: undefined, horns: 1.2, furs: true }, DEVILS: { crown: undefined, horns: 0.9, ears: true, beard: 1, behind: undefined, lash: { long: 46, barb: true } }, SOUP: { behind: undefined, lash: { long: 24 } }, BONE_DEVIL: { crown: undefined, behind: undefined, wings: 0.8, lash: { long: 64, barb: true } } }
const look = (name, more) => ({ ...plain(LOOKS[name]), ...MORE[name], woman: women.includes(name), ...more })
// By the names in the flat cast, in lower case: 'hanged_king', 'pirates.1' for the second of several
const made = new Map()
export function called(name) {
  if (!made.has(name)) {
    const [key, i] = name.split('.')
    const NAME = key.toUpperCase()
    const base = SPECIAL[key]?.(+i || 0) ?? (i === undefined ? look(NAME) : { ...plain(LOOKS[NAME][+i % LOOKS[NAME].length]), ...MORE[NAME], seed: 40 + (+i) * 7 })
    made.set(name, dressed(base))
  }
  return made.get(name)
}

const DARK_ONES = { child: true }
const SPECIAL = {
  hanged_king: () => ({ ...look('HANGED_KING'), noose: true, crown: undefined }),
  ruler: () => ({ ...look('HANGED_KING'), crown: (p, q) => p.poly([[6, -7], [9, -15], [4, -11], [1, -18], [-3, -11.4], [-9, -15], [-8, -6]].map(q)) }),
  steward: () => ({ height: 66, build: 0.86, hat: 'hood', robe: 1, sleeves: true, seed: 260 }),
  crowned_queen: () => ({ ...look('QUEEN'), crown: (p, q) => p.poly([[7, -6], [10, -13], [5, -10.6], [3, -18], [-1, -11], [-5, -16], [-6, -9.6], [-11, -11], [-8, -5]].map(q)) }),
  sister: () => ({ ...look('MARIGOLD'), height: 39, seed: 152, hat: 'long', hair: 20, apron: false, held: null, woman: true }),
  corben: () => ({ ...look('CORBEN'), cat: true, height: 64, build: 1.24, held: 'greataxe', pads: true, behind: undefined, lash: { long: 46 } }),
  // The princess of the Emerald Jungle
  kalila: () => ({ height: 58, build: 0.86, seed: 301, cat: true, slender: true, woman: true, robe: 1, sleeves: true, lash: { long: 52 }, crown: (p) => { p.poly([[6.4, -7], [4.6, -9.8], [0, -10.6], [-4.8, -8.6], [-4.6, -7.6], [0, -9.2], [4, -8.6]]); for (const [x, y, l] of [[4.8, -9.6, 4.6], [2, -10.4, 6.6], [-1, -10.2, 4.8]]) p.poly([[x - 1, y + 0.6], [x + 0.4, y - l], [x + 1.2, y + 0.4]]) } }),
  // They all shave their heads, and most of them are women
  voice: (i) => ({ height: [58, 55, 60, 56][i % 4], build: [0.9, 0.86, 0.98, 0.9][i % 4], seed: 310 + i * 7, robe: 1, sleeves: true, cape: i % 2 ? 0 : 50, woman: i % 4 !== 2 }),
  boneseeker: () => ({ ...look('BONESEEKER'), hat: undefined }),
  old_woman: () => ({ ...look('OLD_WOMAN'), held: null }),
  varrox: () => ({ ...look('VARROX'), held: 'falchion' }),
  striker: () => ({ height: 56, build: 1.02, seed: 34, hat: 'short', robe: 0.3, held: 'sword' }),
  goblin: () => ({ height: 36, build: 1.15, seed: 141, face: 'goblin', robe: 0.1, held: 'knife' }),
  goblin_queen: () => ({ height: 48, build: 1.5, seed: 142, face: 'goblin', robe: 0.8, woman: true, held: 'staff', crown: LOOKS.QUEEN.crown }),
  servant: () => ({ height: 54, seed: 34, hat: 'short', robe: 0.3 }),
  little_odd: () => ({ ...DARK_ONES, height: 36, seed: 7, hat: 'short', robe: 0.3 }),
  odds_mother: () => ({ height: 54, seed: 232, hat: 'bun', robe: 0.95, woman: true }),
  raider: () => ({ ...look('SOLDIER'), height: 66, build: 1.35, face: 'orc', cape: 50, held: 'sword' }),
  friend_bard: () => ({ height: 56, build: 0.9, seed: 231, hat: 'shaggy', robe: 0.2, coat: 0.6, violin: true }),
}
