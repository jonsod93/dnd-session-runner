import { earlierVisits } from './loginStops'

// Music, background sounds and effects for the 3D journey, played by
// src/components/map/soundscape.js. The players download these files, so keep
// spoilers out of the names.
//
// volume: every sound is brought to the loudness of the narrator first, so 1 is as
// loud as he is, whatever the file is like. 0.2 is a background that he is easily
// heard over, and while he speaks everything is lowered further.
// loops:   heard all the time, or `until` he says «these words»
// details: heard now and then, with [min, max] seconds of silence between
// moments: heard once, when the narrator says «these words», or so many seconds before or
//          after. Words that no ink scene waits for yet: run scripts/time-ink-scenes.mjs. Few and
//          far between, for what matters most: no footsteps, no clashing swords.
const file = (name) => `/sounds/${name}.mp3`
const loop = (name, volume) => ({ src: file(name), volume })
const detail = (name, volume, every) => ({ src: file(name), volume, every })

// One theme per region. On the road only the music of the next stop is heard, louder.
const HEARTLAND = loop('theme-heartland', 0.3)
const SEA = loop('theme-sea', 0.3)
const JUNGLE = loop('theme-jungle', 0.3)
const DESERT = loop('theme-desert', 0.3)
const COURT = loop('theme-court', 0.3)

// The same every time one of the five is spent
const STONE = loop('crystal-tone', 0.4)

const HARBOUR_TOWN = {
  music: COURT,
  loops: [loop('furnaces', 0.16), loop('harbour-water', 0.1)],
  details: [detail('chains', 0.16, [12, 28]), detail('moth-wings', 0.14, [25, 50])],
}
const CAPITAL = {
  music: COURT,
  loops: [loop('citadel', 0.18)],
  details: [detail('great-bell', 0.18, [25, 50]), detail('court-murmur', 0.13, [12, 28])],
}

// By the exact label on the travel path. A place that sounds different on each
// visit has one entry per visit, in order. Stops missing from this list are silent.
const PLACES = {
  'Uronas': {
    music: HEARTLAND,
    loops: [loop('town-rain', 0.17)],
    details: [detail('town-bell', 0.15, [25, 50]), detail('tunnel-drips', 0.15, [12, 28])],
  },
  'Bramlow': {
    music: HEARTLAND,
    loops: [loop('spring-water', 0.17)],
    details: [detail('war-horn', 0.16, [25, 55])],
    moments: [['«The first of five»-1.3', STONE]],
  },
  'Graymire': {
    music: HEARTLAND,
    loops: [loop('ruins-wind', 0.19)],
    details: [detail('shutter', 0.17, [12, 28]), detail('crow', 0.15, [20, 45])],
  },
  "Shtriga Nonna's Hut": {
    music: HEARTLAND,
    loops: [loop('marsh-night', 0.15)],
    details: [detail('hut-steps', 0.22, [15, 32]), detail('cauldron', 0.15, [10, 25])],
  },
  'Saltmere': {
    music: SEA,
    loops: [loop('harbour-water', 0.2)],
    details: [detail('gulls', 0.16, [9, 24]), detail('hull-creak', 0.18, [12, 30])],
  },
  'Leviathan, the city of blades and bargains': {
    music: SEA,
    loops: [loop('harbour-water', 0.14), loop('tavern', 0.12)],
    details: [detail('ship-bell', 0.14, [25, 55]), detail('hull-creak', 0.18, [12, 30])],
  },
  "The Hanged King's Tomb": {
    music: HEARTLAND,
    loops: [loop('dead-wood-wind', 0.2)],
    details: [detail('crow', 0.16, [20, 45])],
    moments: [['«Bare feet on»-1.4', loop('iron-door', 0.5)]],
  },
  "Shadara's Cove": {
    music: JUNGLE,
    loops: [loop('jungle', 0.15), loop('harbour-water', 0.11)],
    details: [detail('jungle-birds', 0.14, [10, 26])],
  },
  'The lost temple of Zengar': {
    music: JUNGLE,
    loops: [loop('stone-halls', 0.2)],
    details: [detail('stone-grind', 0.2, [18, 40]), detail('tunnel-drips', 0.16, [8, 20])],
    moments: [['«Now came the second»+1.2', STONE]],
  },
  'The corpse of a Nightmare': {
    music: JUNGLE,
    loops: [loop('jungle', 0.14), loop('flies', 0.1)],
    details: [detail('whispers', 0.14, [15, 35])],
  },
  "Rhizanth's Crossing": {
    music: JUNGLE,
    loops: [loop('cicadas', 0.15)],
    details: [detail('bazaar', 0.13, [12, 28])],
  },
  "Zah'raan": [
    {
      music: DESERT,
      loops: [loop('desert-wind', 0.18)],
      details: [detail('glass-chimes', 0.14, [10, 25]), detail('bazaar', 0.14, [8, 20])],
      moments: [['«great beast»+0.8', loop('beast-roar', 0.4)]],
    },
    {
      music: DESERT,
      loops: [loop('desert-wind', 0.18)],
      details: [detail('dice', 0.16, [14, 32]), detail('bazaar', 0.14, [8, 20])],
      moments: [['«That makes three»+1', STONE]],
    },
  ],
  "Sha'vezkora": {
    music: DESERT,
    loops: [loop('hall-of-voices', 0.16)],
    details: [detail('whispers', 0.15, [10, 25])],
  },
  "Solan's Caravan and Orumai's Tomb": {
    music: DESERT,
    loops: [{ ...loop('sandstorm', 0.17), until: '«a little something»-1.4' }],
    details: [detail('caravan-bells', 0.13, [10, 25]), detail('stone-grind', 0.18, [22, 45])],
  },
  "Tir'al'kar": {
    music: DESERT,
    loops: [loop('sea-cave', 0.18)],
    details: [detail('temple-gong', 0.15, [25, 50]), detail('bazaar', 0.13, [12, 28])],
  },
  'The Desert Rose': {
    music: SEA,
    loops: [loop('ship-at-sea', 0.19)],
    details: [detail('hull-creak', 0.2, [8, 22]), detail('hens', 0.13, [18, 40])],
  },
  "Vel'zarath": HARBOUR_TOWN,
  'Darkhaven': CAPITAL,
  'Khemrath': {
    music: COURT,
    loops: [loop('gorge-wind', 0.19)],
    details: [detail('chain-groan', 0.19, [14, 32]), detail('chains', 0.15, [18, 40])],
    moments: [['«came a dragon»+0.5', loop('deep-roar', 0.55)]],
  },
}

export const EFFECTS = {
  arrive: { src: file('arrive'), volume: 0.4 },
  teleport: { src: file('teleport'), volume: 0.5 },
}

// { scene, music } for the waypoint at this index
export function soundsFor(waypoints, index) {
  const { label, type } = waypoints[index]
  const place = type === 'event' ? PLACES[label] : null
  const scene = Array.isArray(place) ? place[earlierVisits(waypoints, index)] : place
  return { scene: scene ?? null, music: scene?.music ?? null }
}
