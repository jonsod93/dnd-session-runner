// Travel path event labels that may be named on the login screen, and how.
// The login screen is public, so stops missing from this list are drawn on the
// route without a name. Keep spoilers out of it.
export const LOGIN_STOPS = {
  'Uronas': 'Uronas',
  'Bramlow': 'Bramlow',
  'Graymire': 'Graymire',
  "Shtriga Nonna's Hut": "Nonna's Hut",
  'Saltmere': 'Saltmere',
  'Leviathan, the city of blades and bargains': 'Leviathan',
  "The Hanged King's Tomb": "The Hanged King's Tomb",
  "Shadara's Cove": "Shadara's Cove",
  'The lost temple of Zengar': 'The Lost Temple of Zengar',
  'The corpse of a Nightmare': 'The Corpse of a Nightmare',
  "Rhizanth's Crossing": "Rhizanth's Crossing",
  "Zah'raan": "Zah'raan",
  "Sha'vezkora": "Sha'vezkora",
  "Soran's Caravan and Orumai's Tomb": "Solan's Caravan",
  "Tir'al'kar": "Tir'al'kar",
  "We've got a vampire onboard!": 'The Desert Rose',
  "Vel'zarath": "Vel'zarath",
  'Darkhaven': 'Darkhaven',
  'Khemrath': 'Khemrath',
}

const portrait = (file, name) => ({ name, image: `/portraits/${file}.webp` })

// People met in more than one place
const ANTHRACIA = portrait('anthracia', 'Anthracia')
const AVALLA = portrait('lady-avalla', 'Lady Avalla Deseo')
const BRECCA = portrait('brecca-nyvrlight', 'Brecca Nyvrlight')
const CLOAK = portrait('cloak', 'Cloak')
const HANGED_KING = portrait('the-hanged-king', 'The Hanged King')
const KESTRELL = portrait('kestrell', 'Kestrell')
const KIRA = portrait('kira-greenwood', 'Kira Greenwood')
const QAR = portrait('qar', 'Qar')
const SOLAN = portrait('solan-varoth', 'Solan Varoth')

// People shown at a stop, by the same labels. A handful are shown at
// a time, and larger groups take turns. Just as public as the names above. Images are made by
// scripts/build-portraits.mjs.
const LOGIN_PORTRAITS = {
  'Uronas': [
    portrait('aldric-thornvale', 'Aldric Thornvale'),
    portrait('ash', 'Ash'),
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
    portrait('veradis-kastell', 'Veradis Kastell'),
    portrait('blood-lord-varrox', 'Blood Lord Varrox'),
  ],
  "Shadara's Cove": [portrait('corben-thornstep', 'Corben Thornstep')],
  'The lost temple of Zengar': [portrait('zengar', 'Zengar'), portrait('glaive-beast', 'Glaive Beast')],
  'The corpse of a Nightmare': [portrait('nightmare', 'Nightmare')],
  "Rhizanth's Crossing": [
    portrait('chief-talanara', "Chief Ta'lanara"),
    portrait('saretha-duneveil', 'Captain Saretha Duneveil'),
    portrait('sandstrider-eshren', 'Sandstrider Eshren'),
    HANGED_KING,
  ],
  "Zah'raan": [
    portrait('prince-akram', 'Prince Akram al-Nadir'),
    portrait('zahir-ilyas', 'Zahir Ilyas'),
    portrait('aeron-thalor', 'Aeron Thalor'),
    portrait('rhazim-athor', "Rhazim A'thor"),
    portrait('ygzereth', 'Ygzereth'),
    portrait('spark', 'Spark'),
    portrait('athenodorus', 'Athenodorus'),
    QAR,
    AVALLA,
    CLOAK,
  ],
  "Soran's Caravan and Orumai's Tomb": [SOLAN],
  "Tir'al'kar": [SOLAN],
  "Vel'zarath": [KESTRELL],
  'Khemrath': [ANTHRACIA, AVALLA, QAR, CLOAK, portrait('lord-erasmus', 'Lord Erasmus Deseo')],
  'Darkhaven': [
    portrait('queen-seraphine', 'Queen Seraphine Thalrûn'),
    portrait('the-blade', 'The Blade of Mírgorûn'),
    portrait('aemon-blackthorn', 'Aemon Blackthorn'),
    portrait('amara-vaelorus', 'Amara Vaelorus'),
    portrait('calai-vaelorus', 'Calai Vaelorus'),
    portrait('eldrina-othryss', 'Eldrina Othryss'),
    portrait('maelissa-fellcrest', 'Maelissa Fellcrest'),
    portrait('vaiel-sythrak', "Vai'el Sythrak"),
    portrait('quenlin', 'Quenlin'),
    KESTRELL,
    portrait('zhaelyth-skeldar', 'Zhaelyth Skeldar'),
  ],
}

export function portraitsFor(label) {
  return LOGIN_PORTRAITS[label] ?? []
}
