import { earlierVisits } from '../../../data/loginStops'
import { isTold } from '../../../data/narration'
import { TIMING } from './timing'

// When he says «these words» in a recording, or so many seconds before or after. Infinity if
// he does not.
export const saidAt = (recording, when) => {
  const [, words, more] = /^«([^»]+)»([+-][\d.]+)?$/.exec(when)
  return (TIMING[recording]?.[words] ?? Infinity) + +(more ?? 0)
}

// Ink scenes: told in ink dripped into water, over the whole screen, while the narrator
// speaks. By the exact label on the travel path, one for each visit.
// The players see all of it: only show what the narrator tells.
//
// Each has the recording it follows, when everybody at the stop is shown in the corner (by
// the name in loginStops.js, and what he says at that moment, see story.js), and the scene
// itself. Three.js and the figures come along with that, so never import anything else from
// this folder outside of it.
const film = (recording, portraits, load) => {
  const at = (when) => saidAt(recording, when)
  return { portraits: portraits === 'none' ? 'none' : Object.fromEntries(Object.entries(portraits).map(([name, when]) => [name, Math.max(0, at(when))])), load }
}

const FILMS = {
  'Uronas': [film('01-uronas', { 'Aldric Thornvale': '«Aldric Thornvale»', 'Queen Bargnot': '«begged some questions»' }, () => import('./uronas'))],
  'Bramlow': [film('02-bramlow', { 'Scytha': '«Orcs had come for»+1.6', 'Dohma Raskovar': '«the leader of the»-0.6' }, () => import('./bramlow'))],
  'Graymire': [film('03-graymire', {}, () => import('./graymire'))],
  "Shtriga Nonna's Hut": [film('04-shtriga-nonnas-hut', { 'Shtriga Nonna': '«Shtriga Nonna»', 'Kira Greenwood': '«Kira Greenwood»' }, () => import('./nonnasHut'))],
  'Saltmere': [film('05-saltmere', { 'Brecca “Stray Wolf” Nyvrlight': '«the Stray Wolf»-1' }, () => import('./saltmere'))],
  'Leviathan, the city of blades and bargains': [film('06-leviathan', { 'Brecca “Stray Wolf” Nyvrlight': '«Leviathan»+2', 'Isolde Gleamreach': '«Here nobody asks»', 'Raviaan Lorvax': '«Here nobody asks»+5', 'Calitha Wavescribe': '«A single case of»+1', 'Eryndor Galehart': '«At the head of the»+2', 'Grist Harrow': '«a voice»', 'Admiral Harridan Flay': '«admiral flay»', 'Merrick Kael': '«But first merrick»', 'Kira Greenwood': '«But first merrick»+3.5' }, () => import('./leviathan'))],
  "The Hanged King's Tomb": [film('07-the-hanged-kings-tomb', { 'Captain Veradis Kastell': '«Captain Veradis»', 'Blood Lord Varrox': '«was polite about it»-1', 'The Hanged King': '«the hanged king»' }, () => import('./hangedKingsTomb'))],
  "Shadara's Cove": [film('08-shadaras-cove', { 'Corben Thornstep': '«They needed a guide»+2' }, () => import('./shadarasCove'))],
  'The lost temple of Zengar': [film('09-the-ruins-of-zengar', { 'Glaive Beast': '«the glaive»', 'Zengar': '«beloved spirit»' }, () => import('./zengar'))],
  'The corpse of a Nightmare': [film('10-the-corpse-of-a-nightmare', { 'Nightmare': '«Too many wrong»+1' }, () => import('./nightmareCorpse'))],
  "Rhizanth's Crossing": [film('11-rhizanths-crossing', { "Chief Ta'lanara": '«where caravans rest»', 'Eshren “Ash-Hand” Delar': '«where caravans rest»+4', 'The Hanged King': '«then came the footsteps»+4', 'Captain Saretha Duneveil': '«So captain saretha»' }, () => import('./rhizanthsCrossing'))],
  "Zah'raan": [
    film('12-zahraan', { 'Prince Akram al-Nadir': '«The prince they»+2', 'Glint': '«great beast»', 'Zahir Ilyas': '«Then they talked»', 'Soup': '«new friend of»', "Rhazim A'thor": '«about it upstairs»-2', 'Ygzereth': '«did not save»' }, () => import('./zahraan')),
    film('14-zahraan-once-more', { 'Prince Akram al-Nadir': '«Back from the»+2', 'Cloak': '«one of his own»+2', 'Archmage Aeron Thalor': '«had a visitor»+2', 'Lady Avalla Deseo': '«Well the black»+2', 'Qar': '«A message came»+2', 'Athenodorus': '«the pact did not»+3' }, () => import('./zahraanOnceMore')),
  ],
  "Sha'vezkora": [film('13-shavezkora', { 'The Hall of Voices': '«The hall of»' }, () => import('./shavezkora'))],
  "Solan's Caravan and Orumai's Tomb": [film('15-solans-caravan', { 'Solan Varoth': '«Then came the»+2' }, () => import('./solansCaravan'))],
  "Tir'al'kar": [film('16-tiralkar', { 'Solan Varoth': '«The dunes turned»+1' }, () => import('./tiralkar'))],
  'The Desert Rose': [film('17-the-desert-rose', {}, () => import('./desertRose'))],
  "Vel'zarath": [film('18-velzarath', { 'Kestrell - The Wraith in Red': '«a little girl»+3' }, () => import('./velzarath'))],
  'Darkhaven': [film('19-darkhaven', { 'Matriarch Zhaelyth Skeldar': '«Matriarch»', "Vai'el Sythrak": '«arcane scar»', 'Quenlin The Queens Wit': '«And quenlin»+1', 'Kestrell - The Wraith in Red': '«Red moths»+3', 'Queen Seraphine Thalrûn': '«on the throne seraphine»', 'Amara Vaelorus': '«Amara mistress of»', 'Calai Vaelorus': '«Amara mistress of»+3.5', 'Aemon Blackthorn': '«Aemon blackthorn»', 'Lady Maelissa Fellcrest': '«Mistress of coin»-1', 'The Blade of Mírgorûn': '«With the blade»', 'Anthracia, Princess of Venom': '«In the city they»+2', 'Eldrina Othryss': '«with help from»+2' }, () => import('./darkhaven')),
    film('21-darkhaven-once-more', { 'The Hanged King': '«his court was here»-1', 'Quenlin The Queens Wit': '«looking for quenlin»' }, () => import('./darkhavenAgain'))],
  'Khemrath': [film('20-khemrath', { 'Anthracia, Princess of Venom': '«Anthracia had found»', 'Lord Erasmus Deseo': '«Anthracia had found»+2', 'Qar': '«stole the voices»-1', 'Lady Avalla Deseo': '«made every spell»-1', 'Cloak': '«went after»' }, () => import('./khemrath'))],
}
const ENDING = film('final-stop', 'none', () => import('./finale'))

// A browser that has never heard of WebGL 2 gets the text, like phones. One that has may still
// fail now and then, but that passes.
const able = typeof WebGL2RenderingContext !== 'undefined'

export function filmFor(waypoints, index) {
  if (!able) return null
  const { label, type } = waypoints[index]
  if (type !== 'event') return null
  // The last stop has an ending of its own until its story has been recorded
  if (!isTold(waypoints, index)) return waypoints.some((wp, i) => i > index && wp.type === 'event') ? null : ENDING
  return FILMS[label]?.[earlierVisits(waypoints, index)] ?? null
}

// The small files with the scenes themselves, once there is time for it. Then a new version of
// the site that goes live while somebody is listening does not leave them without.
let fetched = false
async function fetchAll() {
  if (fetched) return
  fetched = true
  for (const { load } of [...Object.values(FILMS).flat(), ENDING]) await load().catch(() => {})
}

const PATIENCE = [300, 1000, 2500, 5000, 8000] // milliseconds before each new try
const SETTLED = 10000 // after so long without trouble it may try as often again

const hasGraphics = () => {
  try { return !!document.createElement('canvas').getContext('webgl2') } catch { return false }
}

// Opens one scene in a box on the page. It is ready some time later. If it cannot be loaded,
// or the graphics crash, it starts anew by itself and `ready` tells when it is back.
// onFail: it will not be shown, whatever we do.
export function openFilm(film, box, onFail) {
  let canvas = null
  let play = null
  let closed = false
  let drawn = ''
  let tries = 0
  let since = 0
  let played = false
  let waiting

  function clear() {
    const [was, old] = [play, canvas]
    play = canvas = null
    drawn = ''
    old?.remove()
    try { was?.close() } catch { /* there is nothing left to clean up */ }
  }

  function start() {
    const mine = canvas = document.createElement('canvas')
    const trouble = (error) => {
      if (closed || canvas !== mine) return
      if (play && performance.now() - since > SETTLED) tries = 0
      clear()
      console.warn('The ink scene stopped:', error)
      // Without any graphics there is no use in going on, unless there were some a moment ago
      const hopeless = !played && tries > 1 && !hasGraphics()
      if (tries < PATIENCE.length && !hopeless) waiting = setTimeout(start, PATIENCE[tries++])
      else {
        closed = true
        onFail()
      }
    }
    mine.addEventListener('webglcontextlost', () => trouble('lost the graphics context'))
    mine.style.visibility = 'hidden'
    box.append(mine)
    Promise.all([import('./play'), film.load()]).then(([{ openPlay }, { build }]) => (
      closed || canvas !== mine ? null : openPlay(mine, build, { width: box.clientWidth, height: box.clientHeight })
    )).then((opened) => {
      if (closed || canvas !== mine) return opened?.close()
      // The first picture takes the longest. Better now than when they get there.
      opened.show(2.6, { reveal: 0 })
      opened.show(0, { reveal: 0 })
      play = opened
      played = true
      since = performance.now()
      setTimeout(fetchAll, 4000)
    }).catch(trouble)
  }
  start()

  return {
    film,
    get ready() { return !!play },
    get closed() { return closed },
    // reveal: how far the page has spread over the map, from `heart` in the picture
    show(t, reveal, heart) {
      if (!play) return
      canvas.style.visibility = reveal > 0 ? 'visible' : 'hidden'
      const next = `${t} ${reveal}`
      if (next === drawn) return // paused
      drawn = next
      play.show(t, { reveal, heart })
    },
    resize() {
      drawn = ''
      play?.resize(box.clientWidth, box.clientHeight)
    },
    close() {
      closed = true
      clearTimeout(waiting)
      clear()
    },
  }
}
