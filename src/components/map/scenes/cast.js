// Who is who in the scenes, as silhouettes (see figure() in figures.js).
// The players see these: no spoilers in names or comments.
//
//   height  in map units, 54 for a grown person       build  how broad, 1 is average
//   robe    0 a tunic, 1 down to the ground           cape   its length
//   hat     hair or headgear                          eyes   only if they glow
//   tone    a colour, for the one who has it          face   if not a human one
//   ears    long ones
//   crown   draws what else is on the head, with q() to place it
//   behind  draws what is behind the body, such as wings or a tail
//   coat    how far down it reaches, open at the front, with `pattern` along its hem
//   gnome   short legs and a large head              pale   white hair
//   sheath  what hangs at the hip                    blades crossed on the back
//   lanky   long arms                                stoop, hunch  how bent the back and the neck are
//   leather, bracers, claws, apron, sashes, violin   as they say

// The heroes, as their players describe them.
// Odd: a shifter, rugged but lean, in worn leather and fur
export const ODD = { height: 57, build: 1.02, seed: 1, face: 'shifter', hat: 'mane', robe: 0.06, leather: true, bracers: true, claws: true, stoop: 4, sheath: 'sword', held: 'sword' }
// After dinner with a prince
export const ODD_LATER = { ...ODD, stump: true }
// Samuel: tall, clean-shaven and well kept, in a long coat, sleek trousers and high boots
export const SAMUEL = { height: 60, build: 0.92, seed: 2, hat: 'swept', robe: 0, coat: 0.86, sheath: 'rapier', held: 'rapier' }
// Marigold: a gnome and a witch, but dressed like the apothecary she is
export const MARIGOLD = { height: 41, build: 1.12, seed: 3, gnome: true, hat: 'scarf', robe: 0.9, apron: true, held: 'herbs' }
// Chámel: half drow, lithe, with unruly curls, a coat with patterns along its hem, and his violin
export const CHAMEL = { height: 58, build: 0.84, seed: 4, ears: true, hat: 'curls', robe: 0, coat: 0.72, pattern: true, sashes: true, violin: true, held: 'violin' }
export const PARTY = [ODD, SAMUEL, MARIGOLD, CHAMEL]
export const unarmed = (look) => ({ ...look, held: null, shield: null })

const ORC = { build: 1.42, face: 'orc' }
export const ORCS = [
  { ...ORC, height: 61, seed: 11, hat: 'tail', held: 'axe', pads: true },
  { ...ORC, height: 63, seed: 12, held: 'axe', pads: true, robe: 0.2 },
  { ...ORC, height: 59, seed: 13, hat: 'helm', held: 'axe', shield: true },
  { ...ORC, height: 61, seed: 14, hat: 'braids', held: 'sword' },
]
export const DOHMA = { ...ORC, height: 76, build: 1.5, seed: 15, hat: 'braids', cape: 56, pads: true, sash: true, held: 'greataxe' }

export const TOWNSFOLK = [
  { height: 53, seed: 21, hat: 'cap' },
  { height: 51, build: 0.95, seed: 22, hat: 'long', robe: 0.96 },
  { height: 54, build: 1.1, seed: 23, hat: 'short', beard: 3 },
]
export const MAYOR = { height: 53, build: 1.36, seed: 24, hat: 'cap', robe: 0.7, collar: true, beard: 5, sash: true }
export const GIRL = { height: 37, seed: 25, child: true, hat: 'tail', robe: 0.55 }
export const OVERSEER = { height: 60, build: 1.12, seed: 26, beard: 9, robe: 1, sleeves: true, collar: true, cape: 58, held: 'rod' }

export const CAPTAIN = { height: 49, build: 0.96, seed: 31, hat: 'feather', robe: 0.55, collar: true, sash: true, held: 'rapier' }
export const SAILORS = [
  { height: 47, seed: 32, hat: 'cap' },
  { height: 49, build: 1.22, seed: 33, hat: 'short', beard: 4 },
]
export const DECKHAND = { height: 43, build: 0.9, seed: 34, hat: 'short' }
export const NOBLE = { height: 48, seed: 35, hat: 'cap', robe: 0.4, collar: true }
export const FERAL = { height: 49, seed: 36, hat: 'short', eyes: '#c22417' }

const VAMPIRE = { eyes: '#c22417' }
export const VAMPIRES = [
  { ...VAMPIRE, height: 56, seed: 41, hat: 'hood', robe: 0.8, cape: 44 },
  { ...VAMPIRE, height: 58, build: 0.94, seed: 42, hat: 'short', robe: 0.6, collar: true },
]
export const MORINES = { ...VAMPIRE, height: 60, build: 0.96, seed: 43, hat: 'short', robe: 0.55, collar: true, cape: 60 }
export const LOVER = { ...VAMPIRE, height: 55, build: 0.88, seed: 44, hat: 'long', hair: 36, robe: 1 }
export const SHIPPER = { height: 42, build: 0.95, seed: 45, gnome: true, ears: true, hat: 'bun', robe: 1, collar: true, held: 'letter' }
export const SCOUT = { height: 53, build: 0.94, seed: 46, hat: 'hood', cape: 50 }
export const FOREMAN = { height: 55, build: 1.4, seed: 47, hat: 'cap', beard: 4 }
export const WORKER = { height: 53, build: 1.1, seed: 48, hat: 'cap', held: 'crate' }
export const KESTRELL = { height: 39, build: 0.92, seed: 49, child: true, hat: 'long', hair: 34, pale: true, robe: 1, tone: '#64110c' }

// ── Dress and features ───────────────────────────────────────────────────────

const tricorn = (p, q) => p.poly([[13, -5], [8, -8], [5, -13], [-2, -15], [-9, -13], [-13, -8], [-15, -4], [-6, -6], [4, -5.4]].map(q))
const horns = (size) => (p, q) => {
  for (const [x, turn] of [[-2, 1], [2, 0.8]]) {
    p.poly([[x - 2, -7], [x - 5 * turn, -7 - 9 * size], [x - 12 * size, -8 - 12 * size], [x - 5 * size, -8 - 13.5 * size], [x + 2.6, -7]].map(q))
  }
}
const circlet = (p, q) => p.poly([[6, -6], [7, -10], [4, -9], [2, -13], [-1, -9.6], [-4, -12.6], [-6, -8.6], [-9, -10], [-8, -5]].map(q))
const noose = (p, q, t) => {
  p.limb(q([-6, 8]), q([4, 9.4]), 1.5, 1.5)
  const sway = Math.sin(t * 1.2) * 2
  p.limb(q([-6, 8]), q([-13 + sway, 24]), 1, 0.9)
  p.limb(q([-13 + sway, 24]), q([-12 + sway * 2, 46]), 0.9, 0.8)
}
const wings = (span, beat = 0) => (p, { across, t }) => {
  const lift = Math.sin(t * 3) * beat
  const [x, y] = across(0.85, -4)
  for (const side of [1, 0.72]) {
    p.poly([[x, y], [x - 16 * span * side, y - 34 * span + lift], [x - 44 * span * side, y - 40 * span + lift * 2], [x - 36 * span * side, y - 14 * span + lift], [x - 40 * span * side, y + 6 * span], [x - 24 * span * side, y + 2], [x - 20 * span * side, y + 20 * span], [x, y + 14]])
  }
}
const tail = (length, sting) => (p, { hip: [x, y], t }) => {
  let at = [x - 3, y + 2]
  for (let i = 0; i < 7; i++) {
    const a = (sting ? -1.2 + i * 0.42 : -0.5 + i * 0.12) + Math.sin(t * 1.8 - i * 0.6) * 0.16
    const next = [at[0] - Math.cos(a) * length / 7 * (sting && i > 4 ? -0.6 : 1), at[1] - Math.sin(a) * length / 7]
    p.limb(at, next, 2.8 - i * 0.3, 2.5 - i * 0.3)
    at = next
  }
  if (sting) p.poly([[at[0] - 3, at[1] - 3], [at[0] + 13, at[1] + 3], [at[0], at[1] + 4]])
}

// ── Uronas and the road south ────────────────────────────────────────────────

export const ALDRIC = { height: 56, build: 1.05, seed: 51, hat: 'swept', beard: 5, robe: 0, coat: 0.66 }
export const NOTARY = { height: 52, seed: 52, hat: 'cap', robe: 0, coat: 0.6, held: 'letter' }
export const SURVIVOR = { height: 52, build: 0.88, seed: 53, hat: 'long', hair: 24, robe: 0.9 }
export const NONNA = { height: 46, build: 1.05, seed: 54, hat: 'bun', robe: 1, sleeves: true, held: 'staff' }
export const NONNA_ROUSED = {
  height: 92, build: 1.05, seed: 55, lanky: true, stoop: 26, hunch: 48, claws: true, hat: 'long', hair: 30, robe: 1, eyes: '#c22417', held: 'staff',
  crown: (p, q) => {
    // Antlers, swept back and wide apart
    for (const [x, tilt, size] of [[2, 0.12, 1], [-4, -0.5, 0.86]]) {
      const at = (a, b) => q([x + (a * Math.cos(tilt) - b * Math.sin(tilt)) * size, -6 + (a * Math.sin(tilt) + b * Math.cos(tilt)) * size])
      const beam = [[0, 0], [-4, -9], [-3, -19], [3, -28], [11, -34]]
      for (let i = 1; i < beam.length; i++) p.limb(at(...beam[i - 1]), at(...beam[i]), 1.7 - i * 0.25, 1.5 - i * 0.28)
      for (const [from, to] of [[[-4, -9], [7, -16]], [[-3, -19], [-12, -27]], [[3, -28], [-1, -38]]]) p.limb(at(...from), at(...to), 1, 0.3)
    }
  },
  behind: (p, { across, t }) => {
    // A pelt over a crooked back, never quite still
    const points = [across(1.18, 4)]
    for (let i = 0; i <= 11; i++) {
      const k = i / 11
      const tuft = (i % 2 ? 3.5 : -1.5) + Math.sin(t * 1.4 + i) * 0.7
      points.push(across(1.34 - k * 0.98, -8 - Math.sin(k * Math.PI) * 17 - tuft))
    }
    points.push(across(0.3, 2))
    p.poly(points)
  },
}
export const KIRA = { height: 53, build: 0.88, seed: 56, hat: 'long', hair: 24, ears: true, robe: 0.1, leather: true, sheath: 'sword', held: 'knife' }
export const MERRICK = { height: 56, build: 0.98, seed: 57, hat: 'shaggy', beard: 1, robe: 0, coat: 0.7, cape: 48 }
export const BRECCA = { height: 58, build: 1.1, seed: 58, hat: 'short', beard: 1, robe: 0, coat: 0.62, blades: true, held: 'sword' }
export const BARON = { height: 56, build: 1.25, seed: 59, hat: 'cap', beard: 3, robe: 0, coat: 0.6, sash: true, held: 'sword' }
export const SOLDIER = { height: 56, build: 1.15, seed: 60, hat: 'helm', pads: true, robe: 0.12, held: 'spear' }

// ── Leviathan and the isles ──────────────────────────────────────────────────

export const FLAY = { height: 57, build: 1, seed: 61, crown: tricorn, hat: 'short', robe: 0, coat: 0.8, sheath: 'rapier', held: 'rapier' }
export const BROTHER = { height: 40, build: 1.05, seed: 62, gnome: true, hat: 'swept', beard: 1, robe: 0, coat: 0.5 } // a gnome, like Marigold
export const GALEHART = { height: 60, build: 0.94, seed: 63, hat: 'swept', ears: true, robe: 0, coat: 0.7 }
export const BONESEEKER = { height: 55, build: 0.9, seed: 64, hat: 'hood', robe: 1, sleeves: true, held: 'staff' }
export const PIRATES = [
  { height: 55, build: 1.1, seed: 65, crown: tricorn, hat: 'short', beard: 5, robe: 0.35, sash: true, held: 'sword' },
  { height: 53, seed: 66, hat: 'tail', robe: 0.1, held: 'sword' },
  { height: 57, build: 1.25, seed: 67, beard: 7, robe: 0.1, held: 'axe' },
]
export const PIRATE_KING = { height: 62, build: 1.3, seed: 68, crown: tricorn, hat: 'long', beard: 12, robe: 0.6, sash: true, held: 'sword' }
export const VERADIS = { height: 42, build: 1.3, seed: 71, crown: tricorn, gnome: true, beard: 9, robe: 0, coat: 0.6, held: 'sword' }
export const HOBGOBLINS = [
  { height: 60, build: 1.25, seed: 72, hat: 'helm', face: 'orc', pads: true, robe: 0.15, held: 'spear' },
  { height: 60, build: 1.25, seed: 73, hat: 'helm', face: 'orc', pads: true, robe: 0.15, held: 'sword', shield: true },
]
export const VARROX = {
  height: 72, build: 1.4, seed: 74, face: 'orc', pads: true, robe: 0.4, cape: 52, held: null,
  crown: (p, q) => {
    for (let i = 0; i < 7; i++) {
      const a = -2.7 + i * 0.36
      p.poly([[Math.cos(a) * 6, Math.sin(a) * 6], [Math.cos(a + 0.12) * (17 + (i % 2) * 6), Math.sin(a + 0.12) * (18 + (i % 2) * 7)], [Math.cos(a + 0.26) * 6, Math.sin(a + 0.26) * 6]].map(q))
    }
    for (const [x, y] of [[-6, -20], [3, -23]]) p.dot(q([x, y]), 3.4, 3.8)
  },
}
export const HANGED_KING = { height: 78, build: 0.82, seed: 75, hat: 'long', hair: 40, pale: true, robe: 0.92, sleeves: true, crown: noose }
export const TRAVELLER = { height: 55, seed: 76, hat: 'cap', robe: 0.9, cape: 46, beard: 3, held: 'staff' }

// ── Vel'kihrm ────────────────────────────────────────────────────────────────

export const CALITHA = { height: 56, build: 0.88, seed: 81, hat: 'long', hair: 30, ears: true, robe: 1, sleeves: true }
export const WIDOW = { height: 54, build: 0.9, seed: 82, hat: 'bun', robe: 1, collar: true }
export const HIGH_MAGE = { height: 58, seed: 83, hat: 'long', hair: 16, beard: 10, robe: 1, sleeves: true, held: 'rod' }
export const CORBEN = { height: 60, build: 1.12, seed: 84, face: 'cat', robe: 0.4, cape: 34, leather: true, held: 'spear', behind: tail(38) }
export const VILLAGER = { height: 53, seed: 85, hat: 'hood', robe: 1 }
export const CULTIST = { height: 56, seed: 86, hat: 'hood', robe: 0.9, held: 'spear' }
export const OLD_WOMAN = { height: 48, build: 0.95, seed: 87, hat: 'hood', robe: 1, sleeves: true, held: 'staff' }
export const DRYAD = {
  height: 55, build: 0.78, seed: 88, hat: 'long', hair: 40, robe: 0.8,
  crown: (p, q) => { for (const [x, y, u, v] of [[-3, -8, -12, -22], [0, -9, -1, -24], [3, -8, 11, -19]]) p.poly([[x - 1.4, y], [u, v], [x + 1.4, y]].map(q)) },
}
export const SARETHA = { height: 57, build: 1.02, seed: 89, hat: 'bun', collar: true, pads: true, robe: 0.5, cape: 40, held: 'spear' }
export const SANDSTRIDER = { height: 56, build: 1.05, seed: 90, hat: 'hood', robe: 0.5, held: 'spear' }
export const PEDDLER = { height: 47, build: 1.05, seed: 91, hat: 'hood', robe: 1, pack: true, held: 'staff' }
export const PEDDLER_REVEALED = { height: 70, build: 0.88, seed: 92, hat: 'long', hair: 42, robe: 1, sleeves: true }
export const PRINCE = { height: 61, build: 1.04, seed: 93, hat: 'short', robe: 0, coat: 0.78, cape: 52, sashes: true, held: 'sword' }
export const GUARD_LOOK = { height: 58, build: 1.15, seed: 94, hat: 'helm', pads: true, robe: 0.5, held: 'spear' }
export const SOUP = { height: 33, build: 1.25, seed: 95, face: 'kobold', robe: 0.1, pack: true, behind: tail(24) }
export const HIGH_PRIEST = {
  height: 60, build: 1.1, seed: 96, robe: 1, sleeves: true, held: 'rod',
  crown: (p, q) => p.poly([[7, -4], [10, -13], [4, -10], [2, -20], [-2, -11], [-8, -18], [-7, -9], [-14, -9], [-8, -2]].map(q)),
}
export const HIGH_PRIEST_TURNED = {
  ...HIGH_PRIEST, height: 74, eyes: '#c22417', held: null,
  behind: (p, { across, t }) => {
    for (let i = 0; i < 6; i++) {
      let at = across(0.7, -4)
      for (let k = 0; k < 6; k++) {
        const a = -2.6 + i * 0.5 + Math.sin(t * 2 - k * 0.7 + i * 2) * 0.4
        const next = [at[0] + Math.cos(a) * 11, at[1] + Math.sin(a) * 9]
        p.limb(at, next, 3 - k * 0.4, 2.6 - k * 0.4)
        at = next
      }
    }
  },
}
export const PRIEST = { height: 55, seed: 97, hat: 'hood', robe: 1, sleeves: true }
export const FRIEND = { height: 56, build: 1.05, seed: 98, hat: 'short', beard: 3, robe: 0.5 }
export const SPEAKER = { height: 57, seed: 99, hat: 'hood', robe: 1, sleeves: true, held: 'staff' }
export const ARCHMAGE = { height: 46, build: 0.95, seed: 100, gnome: true, hat: 'wild', pale: true, beard: 8, robe: 1, sleeves: true, held: 'rod' }
export const BLIGHTED = [
  { height: 52, build: 0.86, seed: 101, hat: 'hood', robe: 0.6 },
  { height: 54, build: 0.9, seed: 102, hat: 'short', robe: 0.3 },
  { height: 50, build: 0.86, seed: 103, hat: 'long', robe: 0.9 },
]
export const QAR = { height: 62, build: 1.35, seed: 104, robe: 0.1, held: 'knife' }
export const ATHENODORUS = { height: 61, build: 1.3, seed: 105, hat: 'short', pads: true, robe: 0.2, cape: 30, held: 'sword', shield: true }
export const AVALLA = { height: 55, build: 0.92, seed: 106, hat: 'long', hair: 26, robe: 1, cape: 44, sleeves: true, held: 'wand' }
export const CLOAK = { height: 58, build: 1, seed: 107, hat: 'hood', robe: 0.8, cape: 58, held: 'knife' }
export const ERASMUS = { height: 61, build: 1.35, seed: 108, hat: 'long', hair: 14, beard: 4, pads: true, robe: 0.3, held: 'sword' }
export const ANTHRACIA = { height: 57, build: 0.92, seed: 109, hat: 'braids', ears: true, robe: 0.7, sash: true, held: 'wand' }

// ── Further on ───────────────────────────────────────────────────────────────

export const SOLAN = { height: 63, build: 1.12, seed: 111, face: 'dragon', robe: 0, coat: 0.86, cape: 50 }
export const BOY = { height: 40, seed: 112, child: true, face: 'dragon', robe: 0.4 }
export const FORGOTTEN_KING = { height: 72, build: 0.9, seed: 113, crown: circlet, hat: 'long', hair: 30, robe: 1, sleeves: true, eyes: '#e8b04a', held: 'rod' }
export const COOK = { height: 56, build: 1.2, seed: 114, robe: 0.6, tone: '#a8470f' }
export const CHILDREN = [
  { height: 33, seed: 115, child: true, hat: 'tail', robe: 0.7 },
  { height: 37, seed: 116, child: true, hat: 'long', hair: 16, robe: 0.6 },
]
export const DEVILS = [
  { height: 58, build: 1.1, seed: 117, crown: horns(0.9), eyes: '#c22417', behind: tail(46, true), held: 'spear' },
  { height: 56, build: 1.1, seed: 118, crown: horns(0.8), eyes: '#c22417', behind: tail(44, true), held: 'spear' },
]
export const BONE_DEVIL = {
  height: 96, build: 0.72, seed: 119, face: 'dragon', crown: horns(1), eyes: '#c22417',
  behind: (p, at) => { wings(1.1, 5)(p, at); tail(78, true)(p, at) },
}

// ── Mírgorûn ─────────────────────────────────────────────────────────────────

export const MATRIARCH = { height: 63, build: 0.86, seed: 121, hat: 'long', hair: 52, pale: true, ears: true, pads: true, robe: 1, cape: 58, sleeves: true }
export const SCARRED = { height: 58, build: 1.15, seed: 122, hat: 'mane', pale: true, robe: 0, coat: 0.5, cape: 34 }
export const QUENLIN = { height: 57, build: 0.88, seed: 123, hat: 'curls', pale: true, robe: 0, coat: 0.72, violin: true, held: 'violin' }
export const QUEEN = { height: 60, build: 0.92, seed: 124, hat: 'long', hair: 38, crown: circlet, robe: 1, collar: true, pads: true }
export const AMARA = { height: 58, build: 0.9, seed: 125, hat: 'long', hair: 30, ears: true, crown: horns(0.7), robe: 1, sleeves: true }
export const BLACKTHORN = { height: 72, build: 1.5, seed: 126, crown: horns(1.25), hat: 'mane', beard: 7, stoop: 6, pads: true, leather: true, robe: 0.5, cape: 50 }
export const FELLCREST = { height: 56, build: 0.88, seed: 127, hat: 'bun', robe: 1, collar: true, sash: true }
export const KEEPER = { height: 56, seed: 128, hat: 'hood', robe: 1, sleeves: true, held: 'lantern' }
export const BLADE = { height: 63, build: 1.3, seed: 129, hat: 'greathelm', pads: true, robe: 0.6, cape: 54, held: 'sword' }
export const ELDRINA = { height: 57, build: 1, seed: 130, hat: 'braids', ears: true, robe: 1, sleeves: true, collar: true, held: 'rod' }
export const CITIZENS = [
  { height: 54, seed: 131, hat: 'hood', robe: 1, held: 'lantern' },
  { height: 52, seed: 132, hat: 'bun', robe: 1 },
  { height: 56, seed: 133, hat: 'cap', robe: 0.6 },
  { height: 53, seed: 134, hat: 'long', robe: 0.95 },
]
export const IDRIS = { height: 55, seed: 135, hat: 'short', beard: 7, robe: 0.95, collar: true, held: 'staff' }
export const RESEARCHER = { height: 53, build: 0.92, seed: 136, hat: 'bun', robe: 0.8, sleeves: true }
export const FAMOUS_BROTHER = { height: 58, seed: 137, hat: 'swept', robe: 0, coat: 0.8, cape: 50 }
