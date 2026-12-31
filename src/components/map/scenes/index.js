import { earlierVisits } from '../../../data/loginStops'
import { FINAL_STOP, isTold, recordingOf } from '../../../data/narration'
import { bramlow } from './bramlow'
import { darkhaven } from './darkhaven'
import { desertRose } from './desertRose'
import { finale } from './finale'
import { graymire } from './graymire'
import { hangedKingsTomb } from './hangedKingsTomb'
import { khemrath } from './khemrath'
import { leviathan } from './leviathan'
import { nightmareCorpse } from './nightmareCorpse'
import { nonnasHut } from './nonnasHut'
import { PINS } from './retimed'
import { rhizanthsCrossing } from './rhizanthsCrossing'
import { saltmere } from './saltmere'
import { shadarasCove } from './shadarasCove'
import { shavezkora } from './shavezkora'
import { solansCaravan } from './solansCaravan'
import { tiralkar } from './tiralkar'
import { uronas } from './uronas'
import { velzarath } from './velzarath'
import { zahraan } from './zahraan'
import { zahraanOnceMore } from './zahraanOnceMore'
import { zengar } from './zengar'

// A shadow play for the stops of the 3D journey, by the exact label on the travel
// path. Stops missing from this list show their text on the map instead.
// The players see all of it: only draw what the narrator tells.
//
// The seconds are those of the first recordings. In the ones used now he says the same words
// at other times, so retimed.js moves the scene along (see scripts/retime-flat-scenes.mjs).
//
//   length     seconds, as long as that recording
//   portraits  when each person at the stop is first shown, by the name in
//              loginStops.js. Only the latest two are up at any time, and those left
//              out are there from the start. 'none' to show nobody.
//   draw(s, t) draws the moment t on the stage s (see theatre.js), and may return
//              { shake, ash } for the whole view
const SCENES = {
  'Uronas': [uronas],
  'Bramlow': [bramlow],
  'Graymire': [graymire],
  "Shtriga Nonna's Hut": [nonnasHut],
  'Saltmere': [saltmere],
  'Leviathan, the city of blades and bargains': [leviathan],
  "The Hanged King's Tomb": [hangedKingsTomb],
  "Shadara's Cove": [shadarasCove],
  'The lost temple of Zengar': [zengar],
  'The corpse of a Nightmare': [nightmareCorpse],
  "Rhizanth's Crossing": [rhizanthsCrossing],
  "Zah'raan": [zahraan, zahraanOnceMore],
  "Sha'vezkora": [shavezkora],
  "Solan's Caravan and Orumai's Tomb": [solansCaravan],
  "Tir'al'kar": [tiralkar],
  'The Desert Rose': [desertRose],
  "Vel'zarath": [velzarath],
  'Darkhaven': [darkhaven],
  'Khemrath': [khemrath],
}

// From one column of the pins to the other, evenly in between
function along(pins, value, from, to) {
  let i = 0
  while (i < pins.length - 1 && pins[i + 1][from] <= value) i++
  const [a, b] = [pins[i], pins[i + 1]]
  return b ? a[to] + ((value - a[from]) * (b[to] - a[to])) / (b[from] - a[from]) : a[to] + value - a[from]
}

const fitted = new Map()

function fit(scene, recording) {
  const pins = PINS[recording]
  if (!scene || !pins) return scene ?? null
  if (!fitted.has(recording)) {
    const { portraits, length } = scene
    fitted.set(recording, {
      ...scene,
      length: along(pins, length, 1, 0),
      portraits: portraits && portraits !== 'none' ? Object.fromEntries(Object.entries(portraits).map(([name, at]) => [name, along(pins, at, 1, 0)])) : portraits,
      // What the stage and the scene itself go by, for they have to agree
      clock: (t) => along(pins, t, 0, 1),
    })
  }
  return fitted.get(recording)
}

export function sceneFor(waypoints, index) {
  const { label, type } = waypoints[index]
  if (type !== 'event') return null
  // The last stop has an ending of its own until its story has been recorded
  if (!isTold(waypoints, index)) return waypoints.some((wp, i) => i > index && wp.type === 'event') ? null : fit(finale, FINAL_STOP)
  return fit(SCENES[label]?.[earlierVisits(waypoints, index)], recordingOf(waypoints, index))
}

// Where ash is falling, one entry per visit
const ASH = { "Vel'zarath": [1] }

export const ashAt = (waypoints, index) => ASH[waypoints[index].label]?.[earlierVisits(waypoints, index)] ?? 0
