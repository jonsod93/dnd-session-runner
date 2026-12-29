// Stops that have been given a new name, by the label they were saved with.
// Applied wherever the travel path is loaded, so everything below and in
// narration.js uses the new names. The saved path gets them on its next edit.
const RENAMED = {
  "Soran's Caravan and Orumai's Tomb": "Solan's Caravan and Orumai's Tomb",
  "We've got a vampire onboard!": 'The Desert Rose',
}

export function renameStops(waypoints) {
  return waypoints.map((wp) => (Object.hasOwn(RENAMED, wp.label) ? { ...wp, label: RENAMED[wp.label] } : wp))
}

// Travel path event labels that may be named on the login screen, and how.
// The login screen is public, so stops missing from this list are drawn on the
// route without a name. Keep spoilers out of it.
// Names of places and people are spelled as in Notion.
export const LOGIN_STOPS = {
  'Uronas': 'Uronas',
  'Bramlow': 'Bramlow',
  'Graymire': 'Graymire',
  "Shtriga Nonna's Hut": "Shtriga Nonna's Hut",
  'Saltmere': 'Saltmere',
  'Leviathan, the city of blades and bargains': 'Leviathan',
  "The Hanged King's Tomb": "The Hanged King's Tomb",
  "Shadara's Cove": "Shadara's Cove",
  'The lost temple of Zengar': 'Ruins of Zengar',
  'The corpse of a Nightmare': 'The Corpse of a Nightmare',
  "Rhizanth's Crossing": "Rhizanth's Crossing",
  "Zah'raan": "Zah'raan",
  "Sha'vezkora": "Sha'vezkora",
  "Solan's Caravan and Orumai's Tomb": "Solan's Caravan",
  "Tir'al'kar": "Tir'al'kar",
  'The Desert Rose': 'The Desert Rose',
  "Vel'zarath": "Vel'Zarath",
  'Darkhaven': 'Darkhaven',
  'Khemrath': 'Khemrath',
}

const portrait = (file, name) => ({ name, image: `/portraits/${file}.webp` })

// People met in more than one place
const AKRAM = portrait('prince-akram', 'Prince Akram al-Nadir')
const ANTHRACIA = portrait('anthracia', 'Anthracia, Princess of Venom')
const AVALLA = portrait('lady-avalla', 'Lady Avalla Deseo')
const BRECCA = portrait('brecca-nyvrlight', 'Brecca “Stray Wolf” Nyvrlight')
const CLOAK = portrait('cloak', 'Cloak')
const HANGED_KING = portrait('the-hanged-king', 'The Hanged King')
const KESTRELL = portrait('kestrell', 'Kestrell - The Wraith in Red')
const KIRA = portrait('kira-greenwood', 'Kira Greenwood')
const QAR = portrait('qar', 'Qar')
const SOLAN = portrait('solan-varoth', 'Solan Varoth')

// People shown at a stop, by the same labels. The login screen and the
// 3D journey both use them. Just as public as the names above. Images are made by
// scripts/build-portraits.mjs.
// A place with different people on each visit has one list per visit, in order.
const LOGIN_PORTRAITS = {
  'Uronas': [
    portrait('aldric-thornvale', 'Aldric Thornvale'),
    portrait('queen-bargnot', 'Queen Bargnot'),
  ],
  'Bramlow': [portrait('dohma-raskovar', 'Dohma Raskovar'), portrait('scytha', 'Scytha')],
  "Shtriga Nonna's Hut": [portrait('shtriga-nonna', 'Shtriga Nonna'), KIRA],
  'Saltmere': [BRECCA],
  'Leviathan, the city of blades and bargains': [
    portrait('harridan-flay', 'Admiral Harridan Flay'),
    portrait('isolde-gleamreach', 'Isolde Gleamreach'),
    portrait('calitha-wavescribe', 'Calitha Wavescribe'),
    portrait('eryndor-galehart', 'Eryndor Galehart'),
    portrait('grist-harrow', 'Grist Harrow'),
    portrait('raviaan-lorvax', 'Raviaan Lorvax'),
    portrait('merrick-kael', 'Merrick Kael'),
    BRECCA,
    KIRA,
  ],
  "The Hanged King's Tomb": [
    HANGED_KING,
    portrait('veradis-kastell', 'Captain Veradis Kastell'),
    portrait('blood-lord-varrox', 'Blood Lord Varrox'),
  ],
  "Shadara's Cove": [portrait('corben-thornstep', 'Corben Thornstep')],
  'The lost temple of Zengar': [portrait('zengar', 'Zengar'), portrait('glaive-beast', 'Glaive Beast')],
  'The corpse of a Nightmare': [portrait('nightmare', 'Nightmare')],
  "Rhizanth's Crossing": [
    portrait('chief-talanara', "Chief Ta'lanara"),
    portrait('saretha-duneveil', 'Captain Saretha Duneveil'),
    portrait('eshren-delar', 'Eshren “Ash-Hand” Delar'),
    HANGED_KING,
  ],
  "Zah'raan": [
    [
      AKRAM,
      portrait('zahir-ilyas', 'Zahir Ilyas'),
      portrait('rhazim-athor', "Rhazim A'thor"),
      portrait('ygzereth', 'Ygzereth'),
      portrait('glint', 'Glint'),
      portrait('soup', 'Soup'),
    ],
    [
      AKRAM,
      portrait('aeron-thalor', 'Archmage Aeron Thalor'),
      portrait('athenodorus', 'Athenodorus'),
      QAR,
      AVALLA,
      CLOAK,
    ],
  ],
  "Sha'vezkora": [{ ...portrait('hall-of-voices', 'The Hall of Voices'), landscape: true }],
  "Solan's Caravan and Orumai's Tomb": [SOLAN],
  "Tir'al'kar": [SOLAN],
  "Vel'zarath": [KESTRELL],
  'Khemrath': [ANTHRACIA, AVALLA, QAR, CLOAK, portrait('lord-erasmus', 'Lord Erasmus Deseo')],
  'Darkhaven': [
    ANTHRACIA,
    portrait('queen-seraphine', 'Queen Seraphine Thalrûn'),
    portrait('the-blade', 'The Blade of Mírgorûn'),
    portrait('aemon-blackthorn', 'Aemon Blackthorn'),
    portrait('amara-vaelorus', 'Amara Vaelorus'),
    portrait('calai-vaelorus', 'Calai Vaelorus'),
    portrait('eldrina-othryss', 'Eldrina Othryss'),
    portrait('maelissa-fellcrest', 'Lady Maelissa Fellcrest'),
    portrait('vaiel-sythrak', "Vai'el Sythrak"),
    portrait('quenlin', 'Quenlin The Queens Wit'),
    KESTRELL,
    portrait('zhaelyth-skeldar', 'Matriarch Zhaelyth Skeldar'),
  ],
}

// How many times the path has already stopped at the place of this waypoint
export function earlierVisits(waypoints, index) {
  const { label } = waypoints[index]
  return waypoints.slice(0, index).filter((wp) => wp.type === 'event' && wp.label === label).length
}

export function portraitsFor(waypoints, index) {
  const list = LOGIN_PORTRAITS[waypoints[index].label] ?? []
  return Array.isArray(list[0]) ? list[earlierVisits(waypoints, index)] ?? [] : list
}
