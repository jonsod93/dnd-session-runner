// Recordings played at each stop of the 3D journey, by the exact label on the
// travel path. A place visited more than once has one recording per visit, in
// order. Stops missing from this list are silent.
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
  "Soran's Caravan and Orumai's Tomb": ['15-solans-caravan'],
  "Tir'al'kar": ['16-tiralkar'],
  "We've got a vampire onboard!": ['17-the-desert-rose'],
  "Vel'zarath": ['18-velzarath'],
  'Darkhaven': ['19-darkhaven', '21-darkhaven-once-more'],
  'Khemrath': ['20-khemrath'],
}

// The recording for the waypoint at this index, or null
export function narrationFor(waypoints, index) {
  const { label, type } = waypoints[index]
  if (type !== 'event') return null
  const visit = waypoints.slice(0, index).filter((wp) => wp.type === 'event' && wp.label === label).length
  const file = NARRATION[label]?.[visit]
  return file ? `/narration/${file}.m4a` : null
}
