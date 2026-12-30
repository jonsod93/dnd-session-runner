import { rubble, wagon } from '../scenes/places'
import { camel } from './art'
import { minarets, palms, sands, stool, tents } from './sets'
import { follows } from './story'

const mushroom = (h) => (c) => { c.fillStyle = '#110905'; c.beginPath(); c.moveTo(-h * 0.09, 0); c.lineTo(-h * 0.06, -h * 0.7); c.lineTo(h * 0.06, -h * 0.7); c.lineTo(h * 0.1, 0); c.fill(); c.beginPath(); c.moveTo(-h * 0.46, -h * 0.62); c.quadraticCurveTo(-h * 0.3, -h * 1.12, 0, -h * 1.08); c.quadraticCurveTo(h * 0.3, -h * 1.12, h * 0.46, -h * 0.62); c.quadraticCurveTo(0, -h * 0.76, -h * 0.46, -h * 0.62); c.fill() }
const gallows = (c) => { c.strokeStyle = '#110905'; c.lineCap = 'round'; c.lineWidth = 3.6; c.beginPath(); c.moveTo(-20, 0); c.lineTo(-20, -112); c.lineTo(12, -110); c.moveTo(-20, -92); c.lineTo(-4, -110); c.stroke() }

export const build = follows('11-rhizanths-crossing', ({ beat }) => {
  beat('«where caravans rest»-1', (b) => {
    b.shot(0, 2, 5.2).pan('«there sat an old»-0.8', 0.9, 1.4, 3.6).pan('«each take one»-1', 0.3, 1.4, 3.6).pan('«an interest in»-0.4', 0.7, 1.2, 2.9)
    b.mood({ warm: 0.4 })
    tents(b, [[-3.8, 104, 74], [0.6, 120, 90, 1.3], [4.4, 96, 68]])
    palms(b, [[-1.8, 116, 6]])
    b.set((c, t) => camel(c, 1, t * 3), -5, { w: 150, h: 92, hand: 0, size: 1.05, on: 'act', z: -1.4, live: true, fps: 24, dark: 0.8, move: (s) => [s * 0.75, 0], out: 14 })
    b.who('peddler', { x: 1.6, face: -1, from: 1.6, as: 'sit', do: [['«each take one»-0.8', 'hold'], ['«an interest in»', 'sit']], turns: [] })
    b.set(stool, 1.72, { w: 40, h: 24, on: 'act', z: -0.4 })
    b.party({ odd: -0.6, samuel: -1.5, marigold: { x: 0.3, nod: [['«an interest in»', 0.05]] }, chamel: -2.3 }, { walk: 1, takes: 5 })
    ;[[-0.4, 0], [-1.3, 1], [0.5, 2], [-2.1, 3]].forEach(([x, n]) => b.light((s, t) => { const k = Math.min(1, Math.max(0, (t - b.T('«each take one»') - n * 0.35) / 1.4)); return [1.25 + (x - 1.25) * k, 1 + 0.6 * Math.sin(k * Math.PI) + (n === 2 ? -0.2 : 0.1) * k] }, 0, 0.13, 0.85, `«each take one»+${(n * 0.35).toFixed(2)}`, '«an interest in»', 0.4))
  })
  beat('«Her bones you»', (b) => {
    b.shot(0.6, 1.2, 3)
    b.mood({ warm: 0.3 })
    tents(b, [[0.6, 120, 90, 1.3], [4.4, 96, 68]])
    b.who('peddler', { x: 1.2, face: -1, bow: [[0, 0.5], ['«perfectly fine»-0.8', -0.13, 1.8]], nod: [['«perfectly fine»', -0.1]] })
    b.party({ marigold: { x: -0.2, go: [['«perfectly fine»-1.6', -4, 3.4]] } }, { alone: true })
  }, { forms: 0.9 })
  // Someone else had been gardening
  beat('«for a flower and»-1.6', (b) => {
    sands(b, 3)
    palms(b, [[-4.4, 110, 2], [3.6, 118, 7], [5, 92, 1]])
    b.shot(0, 1.7, 4.6).pan('«someone else had»-0.4', 0.6, 1.5, 4).pan('«very much did not»', 0, 1.7, 4.4)
    b.mood({ night: 0.2 }).mood({ dim: 0.16 }, '«someone else had»')
    ;[[0.4, 46], [1.1, 34], [1.7, 58], [2.3, 38], [2.9, 50], [0.8, 24]].forEach(([x, h], n) => b.set(mushroom(h), x, { w: h * 1.2, h: h * 1.25, on: 'act', z: -0.8 + (n % 2) * 1.5, in: `«someone else had»+${(n * 0.25).toFixed(2)}`, takes: 1.8 }))
    b.set((c) => { c.fillStyle = '#110905'; c.fillRect(-0.8, -20, 1.6, 20); for (let i = 0; i < 7; i++) { const a = -1.5 + i * 0.5; c.beginPath(); c.moveTo(0, -20); c.lineTo(Math.sin(a - 0.2) * 11, -24 - Math.cos(a - 0.2) * 9); c.lineTo(Math.sin(a) * 15, -24 - Math.cos(a) * 13); c.lineTo(Math.sin(a + 0.2) * 11, -24 - Math.cos(a + 0.2) * 9); c.fill() } }, 3.5, { w: 50, h: 44, size: 1.1, on: 'act', z: 0.4 })
    b.light(3.5, 0.85, 0.5, 0.5, 0.5)
    b.crowd(['priest'], [0.5, 1.9, 2.8], { from: '«tended by people»-0.6', face: 1, turns: [['«very much did not»-0.2', -1]], do: [['«very much did not»+0.6', 'guard']] })
    b.party({ odd: { x: -0.7, do: [['«very much did not»+0.8', 'guard']] }, samuel: -1.7, marigold: -1.2, chamel: { x: -2.5, do: [['«very much did not»+1', 'guard']] } }, { walk: 1, takes: 3.4, armed: ['«very much did not»+0.4'] })
  })
  // At dawn
  const dawn = (b, { wall = false } = {}) => {
    minarets(b, [[-4.6, 46, 78, 2], [-3.1, 40, 58, 3], [3.4, 44, 74, 5], [4.9, 40, 58, 7]])
    ;[-3.9, -2.5, 2.6, 3.9].forEach((x, i) => {
      b.set(gallows, x, { w: 60, h: 130, size: 1.1, on: 'mid', z: -6, dark: 1.8 })
      b.who(`citizens.${1 + (i % 3)}#g${i}`, { x: x + 0.13, y: 1.45, z: -2, light: true, as: 'hang', limp: 0.4, nod: 0.5, back: 0.6, clean: false, face: i % 2 ? 1 : -1, tilt: (s, t) => 0.035 * Math.sin(t * 0.8 + i) })
    })
    if (wall) b.set((c) => { c.fillStyle = '#4a3625'; c.fillRect(-46, -92, 92, 94); for (let i = 0; i < 5; i++) c.fillRect(-46 + i * 20, -100, 12, 9) }, 1.2, { w: 110, h: 110, size: 1.05, on: 'act', z: -1, out: '«a wall burst»+0.1', takes: 0.3 })
  }
  beat('«At dawn»', (b) => {
    dawn(b, { wall: true })
    b.shot(-0.4, 1.9, 5).pan('«a wall burst»-0.4', 1, 1.6, 4, 1.6).pan('«Skin without a»-0.4', 1.2, 1.6, 2.9)
    b.mood({ dim: 0.16 }).mood({ dim: -0.06 }, '«Skin without a»')
    b.party({ odd: { x: -1, do: [['«a wall burst»+0.2', 'crouch'], ['«Skin without a»-1', 'stand']] }, samuel: -2, marigold: -1.4, chamel: { x: -2.8, do: [['«a wall burst»+0.3', 'crouch'], ['«Skin without a»-1', 'stand']] } }, { walk: 1, takes: 3 })
    b.set((c, t) => rubble(c, 120, 110, t, 5, 1), 1.2, { w: 150, h: 120, on: 'act', z: 0.6, live: true, in: '«a wall burst»', out: '«a wall burst»+1.6', takes: 0.3 })
    b.hit('«a wall burst»+0.1', 1.2, 1, 14).hit('«a wall burst»+0.4', 1.2, 1.6, 10)
    b.who('peddler_revealed', { x: 1.3, face: -1, from: '«a wall burst»+0.5', enter: 2, nod: [['«Skin without a»', -0.15]] })
    b.light(1.3, 1.5, 1.4, 0.4, '«out of the rubble»')
  })
  // Family gatherings
  beat('«then came the footsteps»-0.8', (b) => {
    dawn(b)
    b.shot(1.4, 1.8, 4.8).pan('«Sister said the»-0.6', 1.2, 1.7, 3.8).pan('«She told him»-0.4', 0.9, 1.6, 3.2).pan('«How had he»-0.4', 1.6, 1.8, 4.2).pan('«Then he killed»-0.6', 1.2, 1.6, 3)
    b.mood({ dim: 0.24 }).mood({ dim: 0.42 }, '«Then he killed»-0.6', undefined, 2.4)
    b.who('hanged_king', { x: 5.6, enter: false, go: [[0, 2.4, 6, 'formal'], ['«Then he killed»-0.5', 1.75, 1.6, 'formal']], face: -1, turns: [], do: [['«Then he killed»+0.8', 'hold'], ['«going quite»-2', 'stand']], nod: [['«Sister said the»', 0.12]] })
    b.who('peddler_revealed', { x: 0.5, face: 1, do: [['«She told him»', 'talk'], ['«How had he»-0.4', 'stand']], bow: [['«Then he killed»+1', -0.4]], y: [['«Then he killed»+1.2', 0.45, 2.4]], to: '«going quite»-3.4', leave: 3 })
    b.light(0.5, 1.5, 1.2, 0.35, 0, '«going quite»-3')
    b.light((s, t) => { const k = Math.min(1, Math.max(0, (t - b.T('«Then he killed»') - 2) / 3)); return [0.6 + 1.1 * k, 1.9 - 0.4 * k] }, 0, 0.3, 0.7, '«Then he killed»+1.8', '«going quite»-2.2')
    b.party({ odd: { x: -1.3, nod: [['«going quite»-1', 0.35]] }, samuel: -2.2, marigold: -0.7, chamel: -2.9 }, { alone: true })
    ;[-1.2, -2.1, -0.6, -2.8].forEach((x) => b.light(x, 0.95, 0.16, 0.8, '«little charms grew»-0.4', '«going quite»+1', 1.2))
  })
  beat('«He turned to»', (b) => {
    dawn(b)
    b.shot(0.2, 1.2, 3.2).pan('«and left»-0.4', 0.6, 1.8, 4.4)
    b.mood({ dim: 0.3 })
    b.who('hanged_king', { x: 1.2, face: -1, tilt: undefined, nod: [[0.8, 0.5, 1.6], ['«and left»-0.4', 0]], turns: [['«and left»-0.3', 1]], go: [['«and left»', 5.6, 4.6, 'formal']] })
    b.party({ marigold: { x: -0.4, nod: [[0.8, -0.35, 1.6]] }, odd: -1.7, samuel: -2.5 }, { alone: true })
  }, { forms: 0.9 })
  // A story worth telling to a prince
  beat('«Such things do»', (b) => {
    tents(b, [[-3, 110, 80], [3.2, 110, 80]])
    b.shot(0, 1.6, 4.4).pan('«So captain saretha»-0.6', 0.7, 1.5, 3.8)
    b.party({ odd: { x: -0.4, do: [['«had seen the»', 'talk'], ['«So captain saretha»-2', 'stand']] }, samuel: -1.4, marigold: -0.9, chamel: -2.2 })
    b.who('saretha', { x: 5, enter: false, from: '«So captain saretha»-2.6', go: [['«So captain saretha»-2.4', 1.4, 2.6]], face: -1, turns: [], do: [['«So captain saretha»+0.6', 'nod']] })
    b.crowd(['sandstrider'], [6, 6.8], { enter: false, from: '«So captain saretha»-2.4', face: -1, each: (n, x) => ({ go: [['«So captain saretha»-2.2', x - 3.4, 2.8]] }) })
  })
  beat('«An audience with»-0.6', (b) => {
    sands(b, 5)
    minarets(b, [[4.4, 40, 70, 1], [5.6, 34, 96, 2]], { in: 2, takes: 3 })
    b.shot(0, 1.8, 5).pan('«Few of them»', 0.8, 1.8, 4.6).pan('«Few ask what»', 0.8, 1.8, 4.6)
    b.mood({ warm: 0.5 })
    const ride = (s) => [s * 0.45, 0]
    b.set((c, t) => camel(c, 1, t * 2.4), 1.2, { w: 150, h: 92, hand: 0, size: 1.1, on: 'act', z: -0.6, live: true, fps: 24, move: ride })
    b.set((c, t) => camel(c, 1, t * 2.4 + 2), -4.2, { w: 150, h: 92, hand: 0, size: 1.1, on: 'act', z: -0.6, live: true, fps: 24, move: ride })
    b.set((c, t) => wagon(c, t, 1), -1.4, { w: 150, h: 100, size: 1.35, on: 'act', z: 0.3, live: true, fps: 20, move: ride })
  })
})
