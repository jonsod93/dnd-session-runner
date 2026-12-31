import { earlierVisits } from './loginStops'

// Recordings played at each stop of the 3D journey, by the exact label on the
// travel path. A place visited more than once has one recording per visit, in
// order. Stops missing from this list are silent, except the last one on the path:
// there he says that this is as far as the story goes (FINAL_STOP).
// The files are made by scripts/build-narration.ps1.
const NARRATION = {
  'Uronas': ['01-uronas'],
  'Bramlow': ['02-bramlow'],
  'Graymire': ['03-graymire'],
  "Shtriga Nonna's Hut": ['04-shtriga-nonnas-hut'],
  'Saltmere': ['05-saltmere'],
  'Leviathan, the city of blades and bargains': ['06-leviathan'],
  "The Hanged King's Tomb": ['07-the-hanged-kings-tomb'],
  "Shadara's Cove": ['08-shadaras-cove'],
  'The lost temple of Zengar': ['09-the-ruins-of-zengar'],
  'The corpse of a Nightmare': ['10-the-corpse-of-a-nightmare'],
  "Rhizanth's Crossing": ['11-rhizanths-crossing'],
  "Zah'raan": ['12-zahraan', '14-zahraan-once-more'],
  "Sha'vezkora": ['13-shavezkora'],
  "Solan's Caravan and Orumai's Tomb": ['15-solans-caravan'],
  "Tir'al'kar": ['16-tiralkar'],
  'The Desert Rose': ['17-the-desert-rose'],
  "Vel'zarath": ['18-velzarath'],
  'Darkhaven': ['19-darkhaven'],
  'Khemrath': ['20-khemrath'],
}

export const FINAL_STOP = 'final-stop'

export const recordingOf = (waypoints, index) => NARRATION[waypoints[index].label]?.[earlierVisits(waypoints, index)]

// Whether the story of this stop has been recorded
export const isTold = (waypoints, index) => !!recordingOf(waypoints, index)

// The recording for the waypoint at this index, or null
export function narrationFor(waypoints, index) {
  if (waypoints[index].type !== 'event') return null
  const isLast = !waypoints.some((wp, i) => i > index && wp.type === 'event')
  const file = recordingOf(waypoints, index) ?? (isLast ? FINAL_STOP : null)
  return file ? `/narration/${file}.m4a` : null
}
