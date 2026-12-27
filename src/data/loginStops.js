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
}

const ALDRIC = { name: 'Aldric Thornvale', image: '/portraits/aldric-thornvale.webp' }
const AKRAM = { name: 'Prince Akram al-Nadir', image: '/portraits/prince-akram.webp' }

// People shown at a stop, by the same labels. Just as public as the names above.
// Images are made by scripts/build-portraits.mjs.
const LOGIN_PORTRAITS = {
  'Uronas': ALDRIC,
  "Zah'raan": AKRAM,
}

// TEMPORARY: fills every other stop so the portraits can be tried out.
// Set to null to show portraits only where they belong.
const TEST_PORTRAIT = ALDRIC

export function portraitFor(label) {
  return LOGIN_PORTRAITS[label] ?? TEST_PORTRAIT
}
