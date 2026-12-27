// Travel path event labels that may be named on the login screen, and how.
// The login screen is public, so stops missing from this list are drawn on the
// route without a name. Keep spoilers out of it.
export const LOGIN_STOPS = {
  'Uronas': 'Uronas',
  'Bramlow': 'Bramlow',
  'Graymire investigation': 'Graymire',
  "Brenna's hut": "Brenna's Hut",
  "Shtriga Nonna's Hut": "Nonna's Hut",
  'Saltmere': 'Saltmere',
  'Leviathan, city of blades and bargains': 'Leviathan',
  "The Hanged King's Tomb": "The Hanged King's Tomb",
  "Sharada's Cove": "Shadara's Cove", // spelled as on the map
  "Rhizanth's Crossing": "Rhizanth's Crossing",
  "Zah'raan": "Zah'raan",
  "Sha'vezkora": "Sha'vezkora",
  "Solan's Caravan": "Solan's Caravan",
  "Tir'al'kar": "Tir'al'kar",
  'Darkhaven': 'Darkhaven',
}

// Places shown even while the travel path has no event with that label. Position
// is [lat, lng], as in the travel path. Once the path gets there, its event is
// used instead and the road leading in is drawn.
export const LOGIN_PLACES = [
  { label: 'Darkhaven', position: [8960, 17716] },
]

const portrait = (file, name) => ({ name, image: `/portraits/${file}.webp` })

const SOLAN = portrait('solan-varoth', 'Solan Varoth')

// People shown at a stop, by the same labels. With several, each visit shows a
// different one. Just as public as the names above. Images are made by
// scripts/build-portraits.mjs.
const LOGIN_PORTRAITS = {
  'Uronas': [portrait('aldric-thornvale', 'Aldric Thornvale'), portrait('ash', 'Ash')],
  "Shtriga Nonna's Hut": [portrait('kira-greenwood', 'Kira Greenwood')],
  'Saltmere': [portrait('brecca-nyvrlight', 'Brecca Nyvrlight')],
  'Leviathan, city of blades and bargains': [
    portrait('harridan-flay', 'Admiral Harridan Flay'),
    portrait('isolde-gleamreach', 'Isolde Gleamreach'),
    portrait('calitha-wavescribe', 'Calitha Wavescribe'),
    portrait('eryndor-galehart', 'Eryndor Galehart'),
    portrait('grist-harrow', 'Grist Harrow'),
    portrait('raviaan-lorvax', 'Raviaan Lorvax'),
    portrait('merrick-kael', 'Merrick Kael'),
  ],
  "The Hanged King's Tomb": [
    portrait('the-hanged-king', 'The Hanged King'),
    portrait('veradis-kastell', 'Veradis Kastell'),
  ],
  "Rhizanth's Crossing": [portrait('chief-talanara', "Chief Ta'lanara")],
  "Zah'raan": [
    portrait('prince-akram', 'Prince Akram al-Nadir'),
    portrait('zahir-ilyas', 'Zahir Ilyas'),
    portrait('aeron-thalor', 'Aeron Thalor'),
  ],
  "Solan's Caravan": [SOLAN],
  "Tir'al'kar": [SOLAN],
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
    portrait('kestrell', 'Kestrell'),
    portrait('zhaelyth-skeldar', 'Zhaelyth Skeldar'),
  ],
}

export function portraitsFor(label) {
  return LOGIN_PORTRAITS[label] ?? []
}
