import * as LOOKS from '../scenes/cast'
import { dressed } from './dressed'

// Everybody else in the story. Who they are is the same as in the flat scenes, down to
// their profile and what is on their head (see ../scenes/cast.js), only here the tailor
// makes shadow puppets of them (see tailor.js).
// The players see these: no spoilers in names or comments.

const women = ['NOTARY', 'SURVIVOR', 'KIRA', 'FLAY', 'BONESEEKER', 'CALITHA', 'WIDOW', 'SARETHA', 'PEDDLER', 'DRYAD', 'OLD_WOMAN', 'QUEEN', 'MATRIARCH', 'AMARA', 'FELLCREST', 'ELDRINA', 'ANTHRACIA', 'AVALLA', 'LOVER', 'SHIPPER', 'SCOUT', 'RESEARCHER', 'KEEPER', 'KESTRELL', 'NONNA', 'NONNA_ROUSED', 'CAPTAIN']
// Their stiff collars stick out like plates when they are seen this close
const plain = (look) => ({ ...look, tone: undefined, collar: undefined })
// Horns that curl, and tails that sway
const MORE = { NONNA_ROUSED: { behind: undefined, hump: true }, AMARA: { crown: undefined, horns: 0.7 }, BLACKTHORN: { crown: undefined, horns: 1.2, furs: true }, DEVILS: { crown: undefined, horns: 0.9, ears: true, beard: 1, behind: undefined, lash: { long: 46, barb: true } }, SOUP: { behind: undefined, lash: { long: 24 } }, BONE_DEVIL: { crown: undefined, behind: undefined, wings: 0.8, lash: { long: 64, barb: true } } }
// Whose body they have (see bodies.js), whose head on it if not that one's, how large they
// are, and a cape if it goes with that body. 'own': the head from their look, for hats, helmets, horns and hair that is only theirs.
const HOOD = { head: 'own' }
const BODIES = {
  NOTARY: { body: 'h4', k: 0.97 }, SURVIVOR: { body: 'h4', head: 'h5', k: 0.97 }, NONNA: { body: 'h6', head: 'h4', k: 0.84, stoop: 9 },
  KIRA: { body: 'e5', head: 'e4', k: 0.95 }, MERRICK: { body: 'merrick', held: undefined }, BRECCA: { body: 'brecca', held: undefined, k: 1.03 },
  BARON: { body: 'h2', head: 'h3' }, SOLDIER: { body: 'h2', ...HOOD }, FLAY: { body: 'flay', held: undefined },
  BROTHER: { body: 'g1', k: 0.98 }, FAMOUS_BROTHER: { body: 'h1', k: 1.05, cape: 46 }, GALEHART: { body: 'e1', k: 1.03 }, BONESEEKER: { body: 'h6', head: 'h2', k: 1.02 },
  PIRATE_KING: { body: 'h3', ...HOOD, k: 1.08 }, VERADIS: { body: 'veradis', k: 0.78 }, TRAVELLER: { body: 'h2', head: 'h3' },
  CALITHA: { body: 'e6' }, WIDOW: { body: 'h6', head: 'h4' }, HIGH_MAGE: { body: 'e3', k: 1.02 }, CORBEN: { body: 't3', k: 1.08 }, VILLAGER: { body: 'h5' },
  CULTIST: { body: 'h2', ...HOOD }, OLD_WOMAN: { body: 'linsa' }, DRYAD: { body: 'dryad' }, SARETHA: { body: 'saretha', held: undefined },
  PEDDLER: { body: 'h6', held: undefined, k: 0.96 }, PRINCE: { body: 'akram', k: 1.1, held: undefined }, GUARD_LOOK: { body: 'h2', ...HOOD, k: 1.03 }, GUARD_BLADE: { body: 'h2', ...HOOD, k: 1.03 },
  HIGH_PRIEST: { body: 'rhazim', k: 1.04, held: undefined }, PRIEST: { body: 'e2', ...HOOD }, FRIEND: { body: 'h1', head: 'h3' }, SPEAKER: { body: 'e2', ...HOOD },
  ARCHMAGE: { body: 'aeron', k: 0.94, held: undefined }, QAR: { body: 'qar', k: 1.1, held: undefined }, ATHENODORUS: { body: 'athenodorus', k: 1.05, held: undefined, shield: undefined }, AVALLA: { body: 'avalla', held: undefined }, CLOAK: { body: 'cloak', k: 0.97 },
  ERASMUS: { body: 'erasmus', k: 1.08, held: undefined }, ANTHRACIA: { body: 'anthracia', k: 1.02, held: undefined }, SOLAN: { body: 'solan', k: 1.1, held: undefined },
  MATRIARCH: { body: 'matriarch', k: 1.12, held: undefined }, SCARRED: { body: 'vaiel', k: 1.02 }, QUENLIN: { body: 'quenlin', violin: undefined, held: undefined }, QUEEN: { body: 'seraphine', k: 1.07 }, AMARA: { body: 'amara', k: 1.05, held: undefined },
  BLACKTHORN: { body: 'blackthorn', k: 1.26, held: undefined }, FELLCREST: { body: 'fellcrest' }, KESTRELL: { body: 'kestrell' }, KEEPER: { body: 'h6', ...HOOD }, BLADE: { body: 'blade', k: 1.14, held: undefined }, ELDRINA: { body: 'eldrina', k: 1.02, held: undefined },
  MORINES: { body: 'morines', cape: undefined }, LOVER: { body: 'cilanthe', cape: undefined, k: 1.07 }, SHIPPER: { body: 'n5', k: 1.04 }, SCOUT: { body: 'h5', ...HOOD }, FOREMAN: { body: 'h3', head: 'h2' }, WORKER: { body: 'h2', head: 'h1', held: undefined, k: 0.96 }, FERAL: { body: 'feral' },
  CAPTAIN: { body: 'sorn', held: undefined }, NOBLE: { body: 'edric' }, RESEARCHER: { body: 'guide' },
}
const SEVERAL = {
  PIRATES: [{ body: 'h2', ...HOOD, held: 'scimitar' }, { body: 'h5', held: 'scimitar' }, { body: 'd3', held: 'axe' }],
  SAILORS: [{ body: 'h2', head: 'h1', k: 0.96 }, { body: 'd3', k: 0.98 }, { body: 'h1', head: 'h3', k: 0.98 }],
  VAMPIRES: [{ body: 'h1', ...HOOD }, { body: 'e4', head: 'h5' }],
  BLIGHTED: [{ body: 'h2', ...HOOD, k: 0.95 }, { body: 'h1', k: 0.95 }, { body: 'h4', k: 0.95 }],
  HOBGOBLINS: [{ body: 'u6', held: undefined }, { body: 'u1', held: undefined, shield: undefined }, { body: 'u3', held: 'axe', k: 1.03 }, { body: 'u2', held: 'scimitar', shield: undefined, k: 0.97 }],
  // Two girls and two boys. Kestrell is the one in red
  CHILDREN: [{ body: 'kestrell', head: 'h4', k: 0.95 }, { body: 'kestrell', k: 0.88 }, { body: 'lad' }, { body: 'tyke' }],
  CITIZENS: [{ body: 'h6', ...HOOD }, { body: 'h4' }, { body: 'h2' }, { body: 'h5' }],
}
const look = (name, more) => ({ ...plain(LOOKS[name]), ...MORE[name], woman: women.includes(name), ...(BODIES[name] && { cape: 0, ...BODIES[name] }), ...more })
// By the names in the flat cast, in lower case: 'hanged_king', 'pirates.1' for the second of
// several. Or one of those drawn by hand as they are, for a crowd: 'h1', 'd4', 'o5'.
const made = new Map()
export function called(name) {
  if (!made.has(name)) {
    const [key, i] = name.split('.')
    const NAME = key.toUpperCase()
    if (!/^(?:[hedtgoun][1-6]|w[0-9])$/.test(key) && !SPECIAL[key] && !LOOKS[NAME]) throw new Error(`Nobody is called ${name}`)
    const base = /^(?:[hedtgoun][1-6]|w[0-9])$/.test(key) ? { body: key }
      : SPECIAL[key]?.(+i || 0) ?? (i === undefined ? look(NAME) : { ...plain(LOOKS[NAME][+i % LOOKS[NAME].length]), ...MORE[NAME], ...(SEVERAL[NAME] && { cape: 0, ...SEVERAL[NAME][+i % SEVERAL[NAME].length] }), seed: 40 + (+i) * 7 })
    made.set(name, dressed(base))
  }
  return made.get(name)
}

const SQUAD = ['hooded', 'veiled', 'goliath', 'lizard', 'panther', 'curls']
// Guards, by where they serve: every realm has its own peoples. There are no tieflings in Mythranos
const WATCH = { kihrm: ['w4', 'w5', 'w7', 'w1'], valhedria: ['w1', 'w2', 'w3', 'w6', 'w8', 'w7'], mirgorun: ['w9', 'w0', 'w8', 'w7', 'w2', 'w1'] }
const GROWN = { w9: 1.2, w4: 1.08, w7: 1.03, w1: 1.02 }
// Without their capes when they sit, lie down or stand close: those are stiff, and hide too much
const serves = (realm, how) => (i) => { const body = WATCH[realm][i % WATCH[realm].length]; return { body, k: GROWN[body] ?? 1, ...how } }
const SPECIAL = {
  // Those in Vel'kihrm who follow the king: two hobgoblins, a tabaxi and one of the lizardfolk
  follower: (i) => [{ body: 'satchel' }, { body: 't3' }, { body: 'scarf' }, { body: 'lizardfolk', k: 1.02 }][i % 4],
  kihrm_guard: serves('kihrm'), valhedria_guard: serves('valhedria'), mirgorun_guard: serves('mirgorun'),
  kihrm_bare: serves('kihrm', { mantle: false }), valhedria_bare: serves('valhedria', { mantle: false }), mirgorun_bare: serves('mirgorun', { mantle: false }),
  // His cape is cut around him as he stands, and comes loose when he moves
  athenodorus_bare: () => ({ ...look('ATHENODORUS'), mantle: false }),
  // The Queen's Wit, when he does not play
  wit: () => ({ body: 'wit', k: 1 }),
  ash: () => ({ body: 'ash' }),
  lizardfolk: () => ({ body: 'lizardfolk', k: 1.02 }),
  hanged_king: () => ({ body: 'king', k: 1.26 }),
  sandstrider: (i) => ({ body: SQUAD[i % SQUAD.length], k: SQUAD[i % SQUAD.length] === 'goliath' ? 1.14 : 1 }),
  ruler: () => ({ body: 'e3', head: 'king', k: 1.24, diadem: 1 }),
  // Brothers and sisters, none like the other
  steward: (i) => [
    { body: 'e2', head: 'h1', k: 1.14 },
    { body: 'e6', k: 1.12 }, { body: 'h3', k: 1.16 }, { body: 'e4', k: 1.1 },
  ][i % 4],
  crowned_queen: () => ({ ...look('QUEEN'), head: 'crowned' }),
  sister: () => ({ body: 'g5' }),
  corben: () => ({ ...look('CORBEN'), height: 60, held: undefined, behind: undefined }),
  // Aldric Thornvale of Uronas, the son of Solan Varoth, and the first mate of Admiral Flay
  aldric: () => ({ body: 'aldric' }),
  // He is around sixteen
  boy: () => ({ body: 'heir', k: 0.93 }),
  // Hobgoblins who have put their weapons away
  digger: (i) => ({ ...[{ body: 'u6' }, { body: 'u1' }, { body: 'u2', k: 0.97 }, { body: 'u1', head: 'u6' }][i % 4], held: 'pickaxe', seed: 50 + i * 7 }),
  // The two Keepers of the Ashen Resolve, in Darkhaven and in Khemrath
  first_keeper: () => ({ body: 'e6', k: 1.05 }),
  flame_keeper: () => ({ body: 'e4', k: 1.03 }),
  // Sent to silence them
  // In the temple of Tir'al'kar
  priestess: () => ({ body: 't6', k: 1.03 }),
  // Who did not want visitors, none like the other
  bandit: (i) => ({ ...[{ body: 'h3', held: 'scimitar' }, { body: 'd3', held: 'axe' }, { body: 'o5', held: 'sword', k: 0.97 }][i % 3], height: 58, seed: 71 + i }),
  cutthroat: () => ({ ...look('SCOUT'), body: 'h2', head: 'h2', k: 1, cape: 0, held: 'kris', woman: false }),
  smith: (i) => ({ body: ['u6', 'u1'][i % 2], held: 'hammer', seed: 50 + i * 7 }),
  illithid: () => ({ body: 'illithid', k: 1.06 }),
  calai: () => ({ body: 'calai', k: 0.97 }),
  // The princess of the Emerald Jungle
  kalila: () => ({ body: 't6' }),
  // They all shave their heads, and most of them are women
  voice: (i) => ({ body: ['h6', 'e5', 'h2', 'e6'][i % 4], head: ['h2', 'e5', 'h2', 'e5'][i % 4], k: [1.02, 1, 1, 0.98][i % 4] }),
  boneseeker: () => ({ ...look('BONESEEKER'), hat: undefined }),
  old_woman: () => ({ ...look('OLD_WOMAN'), held: null }),
  varrox: () => ({ ...look('VARROX'), held: null }),
  striker: () => ({ body: 'h1', head: 'h3', height: 56, build: 1.02, seed: 34, hat: 'short', robe: 0.3, held: 'sword' }),
  goblin: (i) => [{ body: 'n1', held: 'knife' }, { body: 'n3', held: 'axe', k: 1.04 }, { body: 'n6', k: 0.98 }][i % 3],
  goblin_queen: () => ({ body: 'n4', head: 'n5', k: 1.28, diadem: 0.8 }),
  servant: () => ({ body: 'h1', k: 0.94, height: 54, seed: 34, hat: 'short', robe: 0.3 }),
  little_odd: () => ({ body: 'elder' }),
  // Eric's, in Shadara's Cove, and the deckhand who falls ill on the Desert Rose
  erics_son: () => ({ body: 'younger' }),
  tilo: () => ({ body: 'tilo' }),
  odds_mother: () => ({ body: 'h6', head: 'h4', k: 0.96, height: 54, seed: 232, hat: 'bun', robe: 0.95, woman: true }),
  raider: (i) => ({ ...[{ body: 'o2' }, { body: 'o1', head: 'o2' }, { body: 'o5', head: 'o4' }, { body: 'n3' }][i % 4], k: 1.08, held: 'battered', height: 66, seed: 61 }),
  friend_bard: () => ({ body: 'h1', height: 56, build: 0.9, seed: 231, hat: 'shaggy', robe: 0.2, coat: 0.6, violin: true }),
}
