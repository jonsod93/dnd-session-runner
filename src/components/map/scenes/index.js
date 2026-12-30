import { earlierVisits } from '../../../data/loginStops'
import { isTold } from '../../../data/narration'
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
//   length     seconds, as long as the recording it follows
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

export function sceneFor(waypoints, index) {
  const { label, type } = waypoints[index]
  if (type !== 'event') return null
  // The last stop has an ending of its own until its story has been recorded
  if (!isTold(waypoints, index)) return waypoints.some((wp, i) => i > index && wp.type === 'event') ? null : finale
  return SCENES[label]?.[earlierVisits(waypoints, index)] ?? null
}

// What carries the party to a stop, when not their own feet. One entry per visit.
const TRAVEL = {
  'Leviathan, the city of blades and bargains': ['ship'],
  "The Hanged King's Tomb": ['ship'],
  "Shadara's Cove": ['ship'],
  "Tir'al'kar": ['sand-ship'],
  'The Desert Rose': ['ship'],
  "Vel'zarath": ['ship'],
  'Darkhaven': ['ship'],
}

export const carriedTo = (waypoints, index) => TRAVEL[waypoints[index].label]?.[earlierVisits(waypoints, index)] ?? null

// Where ash is falling, one entry per visit
const ASH = { "Vel'zarath": [1] }

export const ashAt = (waypoints, index) => ASH[waypoints[index].label]?.[earlierVisits(waypoints, index)] ?? 0
