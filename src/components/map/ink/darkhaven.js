import { cage } from '../scenes/places'
import { banner, spire } from '../scenes/props'
import { portal } from './art'
import { ash, capital, chamber, columns, hollow, khemrath, moths, place, stands, umbrial } from './sets'
import { building, endeavor, skullThrone } from './creatures'
import { follows } from './story'
import { thing } from './things'

const diadem = (c) => { c.fillStyle = '#110905'; c.beginPath(); c.moveTo(-14, 2); [[-16, -8], [-8, -3], [-6, -13], [-1.6, -4.6], [0, -19], [1.6, -4.6], [6, -13], [8, -3], [16, -8], [14, 2]].forEach(([x, y]) => c.lineTo(x, y)); c.fill() }

// The Weaver's, around 0,0
const mask = (c) => { c.translate(0, 45); thing(c, 'mask', 90) }

const court = (b) => { columns(b, [-4.4, -3, 3.2, 4.6], { kind: 3 }); b.mood({ back: 1.3 }) }
// In the jaws of a dragon
const throne = (b, { queen = 'queen', face = -1, ...how } = {}) => {
  b.set((c) => skullThrone(c), 1.3, { y: 0, w: 272, h: 174, below: 6, hand: 0, res: 4, on: 'act', z: -3, dark: 0.6 })
  b.mood({ back: 1.6, dim: 0.2 })
  if (queen) b.who(queen, { x: 1.3, y: 0.7, z: -1, face, as: 'sit', ...how })
}
const PEOPLE = { odd: -1.2, samuel: -2.1, marigold: -1.7, chamel: -2.9 }

export const build = follows('19-darkhaven', ({ beat }) => {
  beat('«The capital»', (b) => {
    capital(b, 0.4)
    ash(b)
    ;[-2.6, 2.8].forEach((x, i) => b.set((c, t) => banner(c, 124, t * 0.35 + i), x, { w: 90, h: 134, size: 1.1, on: 'act', z: -2, live: true, fps: 24, dark: 0.85 }))
    b.shot(-0.2, 3.5, 8.4).pan('«does not simply knock»-1', 0, 1.8, 4.8)
    b.mood({ dim: 0.2, back: 1.3 })
    b.party({ odd: 0.6, samuel: -0.4, marigold: 0.1, chamel: -1.3 }, { later: true, walk: 1, takes: 5 })
  })
  // Somebody with a great many connections
  beat('«And priscilla knew»', (b) => {
    b.shot(0.2, 1.7, 4.2)
    b.mood({ dim: 0.24 })
    // Nobody knows who that is, or even whether it is a man or a woman: there is only a mask
    b.set((c) => { c.strokeStyle = '#110905'; c.lineWidth = 0.7; for (let i = 0; i < 22; i++) { const [a, far] = [(i / 22) * Math.PI * 2 + 0.1, 230 + 60 * Math.sin(i * 2.4)]; c.beginPath(); c.moveTo(Math.cos(a) * 14, -Math.sin(a) * 18); c.quadraticCurveTo(Math.cos(a) * far * 0.5, -Math.sin(a) * far * 0.5 + 16, Math.cos(a + 0.05) * far, -Math.sin(a + 0.05) * far); c.stroke() } }, 1.7, { y: 1.95, w: 600, h: 300, below: 300, on: 'mid', z: -4, dark: 2 })
    b.set(mask, 1.7, { y: 1.95, w: 84, h: 48, below: 48, size: 1.05, hand: 0, res: 8, on: 'act', z: -0.8, in: 0.4, takes: 1.6, move: (s) => [0.02 * Math.sin(s * 0.7), 0.05 * Math.sin(s * 0.9)], turn: (s) => 0.05 * Math.sin(s * 0.6) })
    b.party({ odd: -0.9, samuel: -1.8, marigold: -1.4, chamel: -2.6 }, { later: true })
  })
  // Just a diadem to be swapped
  beat('«A security test»-0.4', (b) => {
    chamber(b, 5, { shelves: false })
    columns(b, [-3.8, 3.8], { kind: 3 })
    b.shot(0, 1.7, 4.4).pan('«So they swapped»-1.4', 0.7, 1.4, 2.4, 2).pan('«so proud»-1', 0, 1.8, 4.6)
    b.mood({ dim: 0.24 })
    b.set((c) => { c.fillStyle = '#110905'; c.beginPath(); c.moveTo(-19, 0); c.lineTo(-13, -5); c.lineTo(-11, -38); c.lineTo(-17, -43); c.lineTo(17, -43); c.lineTo(11, -38); c.lineTo(13, -5); c.lineTo(19, 0); c.fill() }, 1, { w: 50, h: 50, on: 'act', z: -0.4 })
    const swap = b.ramp([['«So they swapped»-0.2', 1, 1.2]])
    b.set(diadem, 1, { y: 1.42, w: 40, h: 24, below: 6, size: 0.8, on: 'act', z: 0.4, move: (s, t) => [-0.75 * swap(t), 0.12 * Math.sin(Math.PI * swap(t))] })
    b.set(diadem, 0.25, { y: 1.42, w: 40, h: 24, below: 6, size: 0.8, on: 'act', z: 0.6, in: '«So they swapped»-0.8', takes: 0.4, move: (s, t) => [0.75 * swap(t), -0.1 * Math.sin(Math.PI * swap(t))] })
    b.light(1, 1.6, 0.5, 0.5)
    b.party({ odd: { x: -1.8, face: -1 }, samuel: { x: -2.6 }, marigold: { x: 2.4, face: 1 }, chamel: { x: -2, go: [[1.2, 0.1, 2.4]], do: [['«So they swapped»-1', 'hold'], ['«No trace»', 'stand']] } }, { later: true })
  })
  // Strange company
  beat('«They waited outside»', (b) => {
    court(b)
    b.set((c) => portal(c, 92, 150, { seed: 7, pointed: true, planks: true }), 0.4, { hand: 0, w: 110, h: 160, size: 1.15, on: 'mid', dark: 1.6 })
    b.shot(0.3, 1.8, 4.8).pan('«Matriarch»-0.6', 3, 1.7, 3.4).pan('«arcane scar»-0.8', 1.8, 1.5, 3).pan('«His brothers»-0.4', 0, 1.5, 4).pan('«And quenlin»-0.4', 1, 1.5, 3.2).pan('«Marigold found his»-0.4', 0, 1.35, 3.4)
    b.who('matriarch', { x: 3.95, face: -1, from: 0.6 })
    b.who('scarred', { x: 2.35, face: -1, from: 1, nod: [['«arcane scar»', 0.12]] })
    b.light((s) => [2.27, 1.73 + 0.02 * Math.sin(s)], 0, 0.12, 0.8, '«arcane scar»-0.4', '«His brothers»+2')
    b.who('quenlin', { x: 1.2, face: -1, from: '«And quenlin»-1', playing: [['«crimson violin»-1']], z: 0.3 })
    b.party({ odd: -1.8, samuel: { x: -1.2, nod: [['«knew at once»-0.4', -0.14]] }, marigold: { x: -0.6, gap: 0.8, go: [['«Marigold found his»', 0.1, 1.6]], nod: [['«almost familiar»-0.4', -0.15]] }, chamel: -2.5 }, { later: true })
  })
  beat('«Red moths»', (b) => {
    court(b)
    b.set((c) => portal(c, 92, 150, { seed: 7, pointed: true, planks: true }), 1.4, { hand: 0, w: 110, h: 160, size: 1.15, on: 'mid', dark: 1.6 })
    b.shot(0.2, 1.6, 4.4)
    b.mood({ red: 1 }, 0, undefined, 0.1)
    moths(b, 0.6, 1.8, { count: 44, wide: 130, size: 4.6, move: (s) => [-0.3 * s, 0] })
    b.who('kestrell', { x: 1.4, face: -1, sheet: 'blaze', go: [[1.4, 0.4, 1.8]], z: 0.4, bow: [[4, 0.3], [5.6, 0]] })
    b.party({ odd: -0.9, samuel: -1.8, marigold: -1.4, chamel: -2.6 }, { later: true })
  }, { forms: 0.8 })
  // And on the throne
  beat('«the doors opened»-0.6', (b) => {
    throne(b)
    b.shot(0.6, 2.4, 5.4).pan('«on the throne seraphine»-0.6', 1, 1.8, 3.4).pan('«They told her»-0.4', -0.2, 1.8, 4.8).pan('«She did not kill»-0.4', 1.4, 1.7, 3.4)
    b.party({ odd: { x: -1.2, do: [['«on the throne seraphine»+0.6', 'kneel'], ['«They told her»-0.4', 'stand']] }, samuel: { x: -2.1, do: [['«on the throne seraphine»+0.8', 'kneel'], ['«They told her»-0.4', 'talk'], ['«She did not kill»-0.6', 'stand']] }, marigold: { x: -1.7 }, chamel: { x: -2.9, do: [['«on the throne seraphine»+1', 'kneel'], ['«They told her»-0.4', 'stand']] } }, { later: true, walk: 1, takes: 4 })
    // What they told her about
    ;[6, 1].forEach((kind, n) => umbrial(b, kind, -2.7 + n * 1.1, 42, { y: 2.3, dark: 0.85, in: '«living spells were»-0.6', out: '«lit the first»-0.6' }))
    b.set((c) => building(c, 80, 0), -2.1, { y: 2.6, w: 130, h: 90, hand: 0, size: 0.6, on: 'act', z: -1, dark: 0.9, in: '«lit the first»-0.4', out: '«She did not kill»-0.6' })
    b.fire(-2.1, 3.3, 0.4, 0.8, { in: '«lit the first»-0.2', out: '«She did not kill»-0.4', tongues: 2 })
    b.who('quenlin', { x: 2.7, face: -1, z: 0.2, from: '«She did not kill»', do: [['«Her wit had»', 'talk'], ['«Sensible man»', 'stand']] })
  })
  // Never out of sight
  beat('«Nor did she»', (b) => {
    court(b)
    b.shot(0, 1.8, 4.6)
    b.party({ odd: 0.4, samuel: -0.5, marigold: 0, chamel: -1.3 }, { later: true, walk: 1, takes: 4 })
    b.crowd(['guard_look'], [2.6, 3.6, -3.2], { from: '«never out of sight»-3', centre: 0.4 })
  })
  const lesson = (when, name, more = () => {}, shot = [0.4, 1.6, 3.8]) => beat(when, (b) => {
    court(b)
    b.shot(...shot)
    b.party({ odd: -0.7, samuel: -1.5, marigold: { x: -0.2, gap: 0.8 }, chamel: -2.3 }, { later: true })
    b.who(name, { x: 1.4, face: -1, do: [[0.8, 'talk'], [Math.max(3, b.long - 2.2), 'stand']] })
    more(b)
  }, { forms: 0.9, melts: 0.7 })
  lesson('«Amara mistress of»', 'amara', (b) => b.who('calai', { x: 2.7, face: -1, from: 0.8, z: -0.3 }))
  lesson('«Aemon blackthorn»', 'blackthorn', (b) => {
    b.shot(0.4, 2.05, 4.7)
    // The Endeavor
    b.set((c) => endeavor(c, 112), -1.5, { y: 2.3, w: 116, h: 60, hand: 0, res: 9, on: 'act', z: -2, dark: 0.9, in: '«Ebonhold»-0.4', move: (s, t) => [Math.max(0, t - b.T('«Ebonhold»')) * 0.22, 0] })
    b.set((c) => spire(c, 28, 60, 3, 0), 2.45, { y: 2.35, w: 70, h: 120, size: 0.66, on: 'act', z: -2, dark: 1, in: '«Ebonhold»-0.4' })
    b.fire(2.45, 3.55, 0.3, 0.7, { in: '«Ebonhold»+1', tongues: 2 })
  })
  lesson('«The matriarch told»', 'matriarch')
  lesson('«Mistress of coin»-2', 'fellcrest', (b) => {
    stands(b, 0.55, { w: 44, kind: 'roundtable' })
    b.set((c) => { c.fillStyle = '#110905'; [3, 5, 2, 6, 4].forEach((n, i) => { for (let k = 0; k < n; k++) c.fillRect(-16 + i * 7, -2 - k * 2.4, 5.4, 1.7) }) }, 0.55, { y: 0.84, w: 40, h: 18, on: 'act', z: 0.6 })
    b.crowd(['vampires.0', 'vampires.1'], [2.5, 3.3], { from: '«the court of blood»-0.8', face: -1, back: 0.3 })
  })
  // An afternoon with a vampire. As one does.
  beat('«After all that talk»', (b) => {
    chamber(b, 61)
    b.mood({ red: 1 }, 0, undefined, 0.1)
    b.shot(0.2, 1.5, 3.8)
    stands(b, 0.4, { w: 62 })
    ;[['goblet', -0.2, 7], ['kettle', 0.35, 12], ['cup.2', 0.95, 6]].forEach(([name, x, high]) => place(b, name, x, high, { y: 0.84, on: 'act', z: 0.6, res: 14 }))
    b.party({ odd: -1.85, samuel: { x: -0.7, as: 'sit' }, marigold: -1.3, chamel: -2.5 }, { later: true })
    place(b, 'armchair', -0.9, 38, { on: 'act', z: -0.6, res: 8 })
    moths(b, 1.5, 1.4, { count: 14, wide: 44, size: 3.6, in: '«kestrells name»', gather: b.ramp([['«kestrells name»+0.6', 0.7, 2]]) })
    b.who('kestrell', { x: 1.5, face: -1, sheet: 'blaze', from: '«kestrells name»+1', enter: 1.6, z: 0.3 })
  })
  // Little stones that wake the dead
  beat('«Then there was the first»', (b) => {
    court(b)
    b.shot(0, 1.7, 4.2).pan('«With the blade»-0.8', 1, 1.8, 4.4).pan('«Now imagine what»', 0.4, 2, 5).pan('«The blade could»-0.6', 0.8, 1.6, 4)
    b.stones(3, -0.2, { in: '«little stones that»-0.4', when: '«slip away and»+0.6', gone: [1.6, 1.25], y: 2.85 })
    b.who('keeper', { x: 0.7, face: -1, do: [['«ever charming»+1.4', 'nod'], ['«With the blade»', 'stand']] })
    b.who('blade', { x: 2.9, face: -1, armed: true, from: '«With the blade»-0.8', go: [['«The blade could»', 1.9, 1.4], ['«One more stone»', 5.6, 4.4]], do: [['«slip away and»+0.4', 'hold'], ['«One more stone»-0.6', 'stand']] })
    b.party({ odd: -1.6, samuel: -2.4, marigold: -2, chamel: { x: -0.5, z: 0.3, do: [['«ever charming»', 'talk'], ['«With the blade»-0.4', 'stand'], ['«One more stone»+1', 'no']] } }, { later: true })
    // If the fallen could simply get up again
    ;[-2.8, -1.9, 2.2, 3.1].forEach((x, i) => b.who(`guard_look#r${i}`, { x, z: -1.5, back: 0.65, light: true, face: 1, from: '«Now imagine what»', to: '«The blade could»-0.4', clean: false, do: [[-9, 'dead'], [`«could simply get»+${(i * 0.3).toFixed(1)}`, 'rise', { speed: 0.7 }]] }))
  })
  // Such a heavy heart
  beat('«In the city they»', (b) => {
    capital(b, 0.4, { size: 1.15, y: -1.6, flip: true })
    ash(b, 0.4)
    b.shot(0.2, 1.6, 4.2).pan('«She had come to»', 1, 1.3, 3).pan('«I wonder how»-0.4', 0.8, 1.4, 2.7)
    b.mood({ dim: 0.18 })
    place(b, 'memorial', 2.75, 62, { on: 'act', z: -1, dark: 0.85, res: 7 })
    b.who('anthracia', { x: 1.3, face: 1, as: 'kneel', nod: [[-1, 0.4], ['«how kind of»-0.6', 0]], do: [['«how kind of»-0.8', 'stand']], turns: [['«I wonder how»', -1]] })
    b.party({ odd: -0.8, samuel: { x: -1.6, nod: 0.15 }, marigold: { x: -0.2, gap: 0.8, nod: 0.1 }, chamel: -2.4 }, { later: true })
  })
  // Yes, that diadem
  beat('«Then came the day»', (b) => {
    capital(b, -0.6)
    ash(b, 0.4)
    const BOOM = '«quite the disaster»'
    b.set((c) => { c.fillStyle = '#110905'; c.beginPath(); c.moveTo(-62, 0); c.lineTo(-54, -28); c.lineTo(54, -28); c.lineTo(62, 0); c.fill() }, 0.8, { w: 130, h: 34, on: 'act', z: -1 })
    b.shot(0.2, 2, 5).pan('«Yes that diadem»-0.8', 0.8, 2.6, 2, 2).pan(`${BOOM}-0.6`, 0.4, 2, 5.4, 1.4).pan('«very difficult to»-0.6', 0.8, 2, 3.4).pan('«somebody had to»', -0.6, 1.8, 4.8)
    b.mood({ dim: 0.14 }).mood({ dim: 0.3, warm: 0.6 }, BOOM)
    b.who('crowned_queen', { x: 0.8, y: 0.9, z: -0.9, face: -1, from: '«wearing a diadem»-1.6', do: [[BOOM, 'blown'], [`${BOOM}+1.6`, 'crouch'], ['«very difficult to»-0.4', 'stand']] })
    b.light(0.72, 2.95, 0.4, 0.7, '«Yes that diadem»-0.6', BOOM)
    b.light(0.8, 2.4, 2.6, 1, BOOM, `${BOOM}+2.2`, 0.12).hit(BOOM, 0.8, 2.6, 10)
    b.fire(-0.6, 0.1, 0.6, 1.2, { in: `${BOOM}+0.2`, out: '«somebody had to»+3' }).fire(2.2, 0.1, 0.6, 1.3, { in: `${BOOM}+0.3`, out: '«somebody had to»+3' })
    b.crowd(['e5', 'd1', 'citizens.3', 'e2'], [-3, -3.6, 2.6, 3.4], { centre: 0.8, do: [[`${BOOM}+0.2`, 'crouch']], to: '«somebody had to»' })
    b.party({ odd: { x: -0.4, do: [[`${BOOM}+0.1`, 'crouch'], ['«very difficult to»', 'stand']] }, samuel: { x: -1.7, do: [[`${BOOM}+0.1`, 'crouch'], ['«very difficult to»', 'stand']] }, marigold: -1.3, chamel: { x: -2.1, do: [[`${BOOM}+0.2`, 'crouch'], ['«very difficult to»', 'stand']] } }, { later: true, z: 0.4 })
    b.crowd(['guard_look'], [-4.6, -5.4], { from: '«somebody had to»-0.4', enter: false, face: 1, each: (n, x) => ({ go: [['«somebody had to»', x + 1.6, 1.8, 'jog']] }) })
    b.crowd(['guard_look'], [4.8], { from: '«somebody had to»-0.4', enter: false, face: -1, each: () => ({ go: [['«somebody had to»', 1.9, 1.8, 'jog']] }) })
  })
  beat('«to prison they»-0.6', (b) => {
    b.shot(0, 1.5, 3.8)
    b.mood({ dim: 0.36 })
    b.party({ odd: { x: 0.7, face: -1, nod: 0.3 }, samuel: { x: -0.7, as: 'fold' }, marigold: { x: 0, nod: 0.35 }, chamel: { x: -1.4, as: 'kneel', nod: 0.4 } }, { later: true, alone: true })
    b.set((c) => cage(c, 170, 100, 0), -0.2, { w: 200, h: 130, size: 1.05, on: 'act', z: 1, takes: 0.3, in: 0.2 })
  }, { forms: 0.8 })
  // Bait, but bait that survives
  beat('«No sooner were»-0.4', (b) => {
    capital(b, 0.8, { size: 1.1, y: -1.5 })
    b.shot(0, 1.7, 4.6).pan('«The Blade was already»-0.8', 0.8, 1.8, 4.6).pan('«gave them a chance»-0.6', 0.6, 1.7, 4)
    b.mood({ night: 0.5, dim: 0.1 })
    b.crowd(['scout'], [5.2, 6], { enter: false, armed: true, from: '«tried to have them»-0.8', face: -1, to: '«realise what they»+1.6', leave: 1.4, each: (n, x) => ({ go: [['«tried to have them»-0.6', x - 4, 1.8, 'run']], do: [['«tried to have them»+1.4', n ? 'guard' : 'slash'], ['«realise what they»-0.8', 'fall']] }) })
    b.hit('«tried to have them»+2', 0.8, 1.2, 8)
    b.who('blade', { x: 5.6, face: -1, armed: true, enter: false, from: '«The Blade was already»-1.6', go: [['«The Blade was already»-1.4', 1.9, 3]], turns: [], do: [['«gave them a chance»', 'nod']] })
    b.party({ odd: { x: 0, do: [['«tried to have them»+0.4', 'guard'], ['«realise what they»', 'stand']] }, samuel: { x: -0.9, do: [['«tried to have them»+0.6', 'guard'], ['«realise what they»+0.4', 'stand']] }, marigold: { x: -1.4 }, chamel: { x: -2.1 } }, { later: true, walk: 1, takes: 2.6, armed: ['«tried to have them»', '«realise what they»+0.6'] })
  })
  // Down into the city, to a print left in blood
  beat('«down into the»-0.6', (b) => {
    hollow(b, 41)
    b.mood({ red: 1 }, 0, undefined, 0.1)
    b.shot(-0.2, 1.6, 4.4).pan('«to a print»-0.6', 0.9, 0.9, 2.4).pan('«with help from»-0.4', 1, 1.6, 4.2)
    b.set((c) => { c.fillStyle = '#000'; c.beginPath(); c.ellipse(0, 0, 8, 3, 0, 0, 7); c.fill(); for (let i = 0; i < 5; i++) { c.save(); c.translate(7 + i * 0.4, -4.4 + i * 2); c.rotate(-0.4 + i * 0.2); c.beginPath(); c.ellipse(4, 0, 6, 1.2, 0, 0, 7); c.fill(); c.restore() } }, 1.2, { y: 0.02, w: 60, h: 14, below: 12, size: 0.8, on: 'blaze', z: 0.6, in: '«to a print»-0.8' })
    b.party({ odd: { x: 0.1, do: [['«to a print»+0.6', 'kneel'], ['«with help from»', 'stand']] }, samuel: -0.9, marigold: -0.4, chamel: -1.8 }, { later: true, walk: 1, takes: 3 })
    b.who('matriarch', { x: 2.4, face: -1, from: '«with help from»-0.4', z: -0.4 })
    b.who('eldrina', { x: 3.2, face: -1, from: '«with help from»', raised: [['«with help from»+1.4', 0.8]] })
  })
  beat('«the lovely lady»-1|«straight to lady»-1', (b) => {
    chamber(b, 71)
    b.mood({ red: 1, dim: 0.16 }, 0, undefined, 0.1)
    b.shot(0.3, 1.5, 4).pan('«She was the»-0.6', 1.6, 1.5, 2.8)
    const run = b.ramp([[0.1, 1, 2]])
    b.set((c, t) => { const k = run(t); c.strokeStyle = '#000'; c.lineCap = 'round'; c.lineWidth = 3; c.beginPath(); for (let i = 0; i <= 60 * k; i++) c.lineTo(-120 + i * 3.2, -6 + 5 * Math.sin(i * 0.3) * (1 - i / 62)); c.stroke() }, 0, { y: 0.1, w: 260, h: 24, below: 10, on: 'blaze', z: 0.5, live: true })
    b.who('fellcrest', { x: 2.1, face: 1, turns: [['«She was the»-0.8', -1]] })
    // The mask she wore as the Weaver
    const falls = b.ramp([['«She was the»+0.9', 1, 1.1]])
    b.set(mask, 1.35, { y: 1.5, w: 84, h: 48, below: 48, size: 0.36, hand: 0, res: 12, on: 'act', z: 0.3, in: '«She was the»-0.4', takes: 0.8, move: (s, t) => [-0.1 * falls(t), -1.38 * falls(t) ** 2], turn: (s, t) => 1.2 * falls(t) })
    b.party({ odd: -0.8, samuel: -1.7, marigold: -1.2, chamel: -2.5 }, { later: true })
  })
  // Then someone filled the bottle
  beat('«a little bottle»-0.8', (b) => still(b))
  beat('«a small bottle»-0.8', (b) => still(b))
  function still(b) {
    b.shot(0, 1.6, 2.8)
    b.mood({ dim: 0.34 })
    b.set((c) => { c.strokeStyle = c.fillStyle = '#110905'; c.lineWidth = 3; c.beginPath(); c.moveTo(-7, -44); c.lineTo(-7, -24); c.bezierCurveTo(-30, -16, -30, 36, -18, 38); c.lineTo(18, 38); c.bezierCurveTo(30, 36, 30, -16, 7, -24); c.lineTo(7, -44); c.stroke(); c.fillRect(-10, -56, 20, 13) }, 0, { y: 1.55, w: 80, h: 64, below: 46, size: 1, on: 'act' })
    b.set((c, t) => { c.fillStyle = '#110905'; c.save(); c.beginPath(); c.moveTo(-6, -24); c.bezierCurveTo(-27, -14, -28, 34, -17, 36); c.lineTo(17, 36); c.bezierCurveTo(28, 34, 27, -14, 6, -24); c.clip(); c.beginPath(); c.moveTo(-30, 40); for (let i = 0; i <= 12; i++) c.lineTo(-30 + i * 5, 6 + 4 * Math.sin(i * 0.9 + t * 0.7) + 3 * Math.sin(i * 0.5 - t * 0.5)); c.lineTo(30, 40); c.fill(); c.restore() }, 0, { y: 1.55, w: 80, h: 64, below: 46, size: 1, on: 'act', z: -1.9, live: true })
    b.light(0, 1.6, 1.4, 0.3)
  }
  // Some songs are only songs
  beat('«So the day of»', (b) => {
    capital(b, 0.6, { size: 0.9 })
    b.shot(0, 1.7, 4.6).pan('«a song was»-0.6', 0, 1.5, 3.6).pan('«The hanged kings»', 0, 2.3, 5.6)
    b.mood({ night: 0.3, dim: 0.14 }).mood({ dim: 0.34 }, '«The hanged kings»-0.4')
    b.who('h4', { x: 0, face: 1, z: 0.3, do: [['«a song was»-0.8', 'talk', { speed: 0.4 }]], nod: [['«a song was»-0.8', -0.22, 1.4]] })
    b.crowd(['citizens.0', 'e6', 'd4', 'citizens.0'], [-3.4, -2.7, 2.3, 3], {})
    b.party({ odd: { x: -1.2 }, chamel: { x: -1.95 }, samuel: { x: 1.1, face: -1 }, marigold: { x: 1.6, face: -1 } }, { later: true, alone: true })
    b.who('hanged_king', { x: 0.2, face: -1, size: 1.6, y: -0.4, z: -3.6, back: 0.75, clean: false, from: '«The hanged kings»-0.4', enter: 3, nod: 0.2 })
  })
  // Every step resounds through time
  beat('«They walked the»', (b) => {
    capital(b, 0.6, { size: 0.9, on: 'far' })
    b.shot(0, 1.7, 5)
    b.mood({ dim: 0.12 })
    const walkers = ['blighted.0', 'blighted.1', 'odd_later', 'blighted.2', 'samuel']
    walkers.forEach((name, n) => { const x = -1.6 - n * 1.15; b.who(name, { x, go: [[0, x + 8.4, b.long, 'walk']], enter: false, alone: true }) })
    // And the echo of them, thinner every time
    ;[1, 2].forEach((echo) => ['blighted.0', 'blighted.1', 'servant', 'blighted.2'].forEach((name, n) => { const x = -1.6 - n * 1.15 - echo * 0.5; b.who(`${name}#e${echo}${n}`, { x, z: -1 - echo, light: true, clean: false, back: 0.45 + echo * 0.25, go: [[echo * 0.7, x + 8.4, b.long, 'walk']], from: `«resounds through»+${(echo * 1.2 - 1).toFixed(1)}`.replace('+-', '-') }) }))
  })
  // Not forgiven, not yet
  beat('«At last the»', (b) => {
    throne(b, { do: [['«They were not»-0.4', 'sittalk']] })
    b.shot(0.2, 1.9, 4.8).pan('«Go to»-0.4', 0.8, 1.8, 3.8)
    b.party(PEOPLE, { later: true })
  })
  const hunts = (b) => {
    b.mood({ red: 1 }, '«be allowed to»-2', undefined, 0.1)
    b.who('kestrell', { x: 3.6, face: -1, sheet: 'blaze', from: '«be allowed to»-1', go: [['«be allowed to»-0.4', 0, 3.4]], bow: [['«already knows»-0.4', 0.35]], z: 0.5 })
    moths(b, 2, 1.7, { count: 12, wide: 90, size: 3.8, in: '«be allowed to»-0.8' })
  }
  // As large as the one in Valhedria, over her own city
  beat('«hopes to give»-0.8', (b) => {
    capital(b, 0.4, { size: 0.85, y: -0.6 })
    b.shot(0, 2.6, 6.4).pan('«hopes to give»+1.6', 0.2, 3, 5.6, 5)
    b.mood({ dim: 0.16 })
    place(b, 'archspire', 0.3, 108, { y: 2.1, on: 'act', z: -2, dark: 0.85, res: 5, in: '«hopes to give»', takes: 2.4, move: (s) => [0, 0.06 * Math.sin(s * 0.7)] })
    for (let n = 0; n < 7; n++) b.light((s) => { const a = (n / 7) * Math.PI * 2 + s * 0.35; return [0.3 + 1.5 * Math.cos(a), 3.85 + 0.32 * Math.sin(a)] }, 0, 0.16, 0.7, `«hopes to give»+${(2.2 + n * 0.25).toFixed(2)}`)
    b.party(PEOPLE, { later: true })
  })
  // And if they do not
  beat('«should they fail»-0.8', (b) => {
    throne(b)
    b.shot(0.2, 1.7, 4.8)
    b.party(PEOPLE, { later: true })
    hunts(b)
  })
  // Something with his name on it
  beat('«waiting for samuel»-2', (b) => {
    khemrath(b, { size: 0.6, y: -0.15, z: -6, dark: 0.7 })
    b.shot(0, 2.2, 5.6).pan('«with his name»-0.8', 0.4, 1.5, 3.4)
    b.mood({ dim: 0.2 })
    b.set((c) => { c.fillStyle = '#110905'; c.beginPath(); c.moveTo(-24, 0); c.lineTo(-24, -58); c.lineTo(0, -82); c.lineTo(24, -58); c.lineTo(24, 0); c.fill(); c.globalCompositeOperation = 'destination-out'; c.beginPath(); c.arc(0, -36, 4.4, 0, 7); c.fill(); c.fillRect(-1.6, -35, 3.2, 13) }, 1.3, { w: 60, h: 90, on: 'act', z: -1 })
    b.light(1.3, 1.1, 0.7, 0.6)
    b.party({ odd: -1.6, samuel: { x: -0.4 }, marigold: -1.1, chamel: -2.4 }, { later: true })
  })
})
