import { rubble } from '../scenes/places'
import { stones } from './art'
import { nonna, sandLizard } from './creatures'
import { minarets, palms, place, sands, spears, tents } from './sets'
import { follows } from './story'

const gallows = (c) => { c.strokeStyle = '#110905'; c.lineCap = 'round'; c.lineWidth = 3.6; c.beginPath(); c.moveTo(-20, 0); c.lineTo(-20, -112); c.lineTo(12, -110); c.moveTo(-20, -92); c.lineTo(-4, -110); c.stroke() }

// The old pedlar on her stick. She looks left, or right with `flip`. goes(t): how many metres she has walked
const pedlar = (b, x, { goes = () => 0, speaks = () => 0, flip = false, ...how } = {}) => b.set((c, t) => {
  const step = goes(t) * 5.5
  c.rotate(0.022 * Math.sin(step)); c.translate(0, -0.9 * Math.abs(Math.sin(step)))
  nonna(c, t, { speaks: speaks(t) })
}, x, { w: 70, h: 56, below: 3, hand: 0, res: 9, on: 'act', z: 0.1, live: true, fps: 40, flip, move: (s, t) => [(flip ? 1 : -1) * goes(t), 0], ...how })

export const build = follows('11-rhizanths-crossing', ({ beat }) => {
  beat('«where caravans rest»-1', (b) => {
    b.shot(0, 2, 5.2).pan('«there sat an old»-0.8', 0.9, 1.4, 3.6).pan('«each take one»-1', 0.3, 1.4, 3.6).pan('«an interest in»-0.4', 0.7, 1.2, 2.9)
    b.mood({ warm: 0.4 })
    tents(b, [[-3.9, 5, 112], [1.5, 2, 94], [5, 8, 86]])
    palms(b, [[-1.8, 116, 6]])
    pedlar(b, 1.6, { in: 1.6, speaks: b.ramp([['«each take one»-0.8', 1, 0.6], ['«an interest in»-0.6', 0, 0.8]]) })
    b.party({ odd: -0.6, samuel: -1.5, marigold: { x: 0.3, nod: [['«an interest in»', 0.05]] }, chamel: -2.3 }, { walk: 1, takes: 5 })
    ;[[-0.4, 0], [-1.3, 1], [0.5, 2], [-2.1, 3]].forEach(([x, n]) => b.light((s, t) => { const k = Math.min(1, Math.max(0, (t - b.T('«each take one»') - n * 0.35) / 1.4)); return [1.25 + (x - 1.25) * k, 1 + 0.6 * Math.sin(k * Math.PI) + (n === 2 ? -0.2 : 0.1) * k] }, 0, 0.13, 0.85, `«each take one»+${(n * 0.35).toFixed(2)}`, '«an interest in»', 0.4))
  })
  beat('«She did not want to go»-0.4', (b) => {
    b.shot(0.6, 1.2, 3)
    b.mood({ warm: 0.3 })
    tents(b, [[1.5, 2, 94], [5, 8, 86]])
    pedlar(b, 1.2, { goes: b.ramp([['«perfectly fine»-0.6', 4.2, 3.6]]), speaks: b.ramp([[0.4, 1, 0.8], ['«perfectly fine»-1.4', 0, 0.6]]) })
    b.party({ marigold: { x: -0.2, go: [['«perfectly fine»-1.6', -4, 3.4]] } }, { alone: true })
  }, { forms: 0.9 })
  // Someone else had been gardening
  beat('«for a flower and»-1.6', (b) => {
    sands(b, 3)
    palms(b, [[-4.4, 110, 3], [-2.9, 84, 2], [3.7, 118, 5], [5.2, 96, 1]])
    b.shot(0, 1.7, 4.6).pan('«someone else had»-0.4', 0.6, 1.5, 4).pan('«very much did not»', 0, 1.7, 4.4)
    b.mood({ night: 0.2 }).mood({ dim: 0.16 }, '«someone else had»')
    // Fungus, of the sort that makes people see things
    // The large ones stand behind the others, so that people are still seen in front of them
    ;[[0, 78, 0], [1.2, 17, 7], [1.3, 112, 5], [2.35, 20, 9], [2.7, 88, 8], [-0.05, 13, 6], [5.5, 124, 4], [3.15, 14, 1], [-1.6, 58, 3]].forEach(([x, h, kind], n) => place(b, `mushroom.${kind}`, x, h, { ...(h < 40 ? { on: 'act', z: 0.7, res: 8 } : { dark: 0.86, z: -7 }), flip: n % 3 === 1, in: `«someone else had»+${(n * 0.25).toFixed(2)}`, takes: 1.8 }))
    // The moonrose
    place(b, 'moonrose', 3.5, 38, { res: 14, size: 1.1, on: 'act', z: 0.4 })
    b.light(3.5, 1.15, 0.5, 0.5, 0.5)
    b.crowd(['bandit.0', 'bandit.1', 'bandit.2'], [0.5, 1.9, 2.8], { from: '«tended by people»-0.6', face: 1, armed: ['«very much did not»+0.3'], turns: [['«very much did not»-0.2', -1]], do: [['«very much did not»+0.6', 'guard']] })
    b.party({ odd: { x: -0.7, do: [['«very much did not»+0.8', 'guard']] }, samuel: -1.7, marigold: -1.2, chamel: { x: -2.5, do: [['«very much did not»+1', 'guard']] } }, { walk: 1, takes: 3.4, armed: ['«very much did not»+0.4'] })
    // She came along, for the company
    pedlar(b, -4.5, { flip: true, goes: b.ramp([[0.1, 0.8, 3.4]]) })
  })
  // At dawn
  const dawn = (b, { wall = false } = {}) => {
    minarets(b, [[-4.6, 46, 78, 2], [-3.1, 40, 58, 3], [3.4, 44, 74, 5], [4.9, 40, 58, 7]])
    // Nobody in the party in front of them, or it looks as if they hang there themselves
    ;[-5.4, -4.1, 2.6, 3.9].forEach((x, i) => {
      b.set(gallows, x, { w: 60, h: 130, size: 1.1, on: 'mid', z: -6, dark: 1.8 })
      b.who(`citizens.${1 + (i % 3)}#g${i}`, { x: x + 0.13, y: 1.45, z: -2, light: true, as: 'hang', limp: 0.4, nod: 0.5, back: 0.6, clean: false, face: i % 2 ? 1 : -1, tilt: (s, t) => 0.035 * Math.sin(t * 0.8 + i) })
    })
    if (wall) b.set((c) => stones(c, [[-46, 2], [-46, -100], [-34, -100], [-34, -92], [-26, -92], [-26, -100], [-14, -100], [-14, -92], [-6, -92], [-6, -100], [6, -100], [6, -92], [14, -92], [14, -100], [26, -100], [26, -92], [34, -92], [34, -100], [46, -100], [46, 2]], { row: 8, seed: 4, tone: '#4a3625' }), 1.2, { hand: 0, w: 110, h: 110, size: 1.05, on: 'act', z: -1, out: '«a wall burst»+0.1', takes: 0.3 })
  }
  beat('«At dawn»', (b) => {
    dawn(b, { wall: true })
    b.shot(-0.4, 1.9, 5).pan('«a wall burst»-0.4', 1, 1.6, 4, 1.6).pan('«Skin without a»-0.4', 1.2, 1.6, 2.9)
    b.mood({ dim: 0.16 }).mood({ dim: -0.06 }, '«Skin without a»')
    b.party({ odd: { x: -1, do: [['«a wall burst»+0.2', 'crouch'], ['«Skin without a»-1', 'stand']] }, samuel: -2, marigold: -1.4, chamel: { x: -2.8, do: [['«a wall burst»+0.3', 'crouch'], ['«Skin without a»-1', 'stand']] } }, { walk: 1, takes: 3 })
    b.set((c, t) => rubble(c, 120, 110, t, 5, 1), 1.2, { w: 150, h: 120, on: 'act', z: 0.6, live: true, in: '«a wall burst»', out: '«a wall burst»+1.6', takes: 0.3 })
    b.hit('«a wall burst»+0.1', 1.2, 1, 14).hit('«a wall burst»+0.4', 1.2, 1.6, 10)
    b.who('peddler', { x: 1.3, size: 1.12, face: -1, from: '«a wall burst»+0.5', enter: 2, nod: [['«Skin without a»', -0.15]] })
    b.light(1.3, 1.5, 1.4, 0.4, '«out of the rubble»')
  })
  // Family gatherings
  beat('«then came the footsteps»-0.8', (b) => {
    dawn(b)
    // Never so close that Chámel, furthest to the left, is not seen on a very wide screen
    b.shot(1.4, 1.8, 4.8).pan('«Sister said the»-0.6', 1.05, 1.7, 3.8).pan('«She told him»-0.4', 0.75, 1.6, 3.4).pan('«How had he»-0.4', 1.3, 1.8, 4.2).pan('«Then he killed»-0.6', 0.7, 1.6, 3.3)
    b.mood({ dim: 0.24 }).mood({ dim: 0.42 }, '«Then he killed»-0.6', undefined, 2.4)
    const king = b.who('hanged_king', { x: 5.6, enter: false, go: [[0, 2.4, 6, 'formal'], ['«Then he killed»-0.5', 1.75, 1.6, 'formal']], face: -1, turns: [], do: [['«Then he killed»+0.8', 'hold'], ['«going quite»-2', 'stand']], nod: [['«Sister said the»', 0.12]] })
    spears(b, king)
    // Into his hand, whatever she was
    b.who('peddler', { x: 0.5, size: 1.12, face: 1, clean: false, nod: [['«She told him»', -0.12], ['«How had he»', 0.05]], bow: [['«Then he killed»+1', -0.3]], y: [['«Then he killed»+1.2', 0.22, 2.4]], unravel: ['«Then he killed»+1.9', 4.4, 1.05, 1.62], to: '«Then he killed»+6.5', leave: 0.2 })
    b.light(0.5, 1.5, 1.2, 0.35, 0, '«going quite»-3')
    b.light((s, t) => { const k = Math.min(1, Math.max(0, (t - b.T('«Then he killed»') - 2) / 3)); return [0.6 + 1.1 * k, 1.9 - 0.4 * k] }, 0, 0.3, 0.7, '«Then he killed»+1.8', '«going quite»-2.2')
    b.party({ odd: { x: -1.3, nod: [['«going quite»-1', 0.35]] }, samuel: -2.05, marigold: -0.7, chamel: -2.75 }, { alone: true })
    ;[-1.2, -1.95, -0.6, -2.65].forEach((x) => b.light(x, 0.95, 0.16, 0.8, '«little charms grew»-0.4', '«going quite»+1', 1.2))
  })
  beat('«He turned to»', (b) => {
    dawn(b)
    b.shot(0.2, 1.2, 3.2).pan('«and left»-0.4', 0.6, 1.8, 4.4)
    b.mood({ dim: 0.3 })
    const king = b.who('hanged_king', { x: 1.2, face: -1, tilt: undefined, nod: [[0.8, 0.5, 1.6], ['«and left»-0.4', 0]], turns: [['«and left»-0.3', 1]], go: [['«and left»', 5.6, 4.6, 'formal']] })
    spears(b, king)
    b.party({ marigold: { x: -0.4, nod: [[0.8, -0.35, 1.6]] }, odd: -1.7, samuel: -2.45, chamel: -3.15 }, { alone: true })
  }, { forms: 0.9 })
  // A story worth telling to a prince
  beat('«Such things do»', (b) => {
    tents(b, [[-3, 6, 110], [3.5, 3, 100]])
    b.shot(0, 1.6, 4.4).pan('«So captain saretha»-0.6', 0.7, 1.5, 3.8)
    b.party({ odd: { x: -0.4, do: [['«had seen the»', 'talk'], ['«So captain saretha»-2', 'stand']] }, samuel: -1.4, marigold: -0.9, chamel: -2.2 })
    b.who('saretha', { x: 5, enter: false, from: '«So captain saretha»-2.6', go: [['«So captain saretha»-2.4', 1.4, 2.6]], face: -1, turns: [], do: [['«So captain saretha»+0.6', 'nod']] })
    b.crowd(['sandstrider.4', 'sandstrider.5', 'sandstrider.1'], [6.1, 6.95, 7.65], { enter: false, from: '«So captain saretha»-2.4', face: -1, each: (n, x) => ({ go: [['«So captain saretha»-2.2', x - 3.4, 2.8]] }) })
  })
  beat('«An audience with»-0.6', (b) => {
    sands(b, 5)
    minarets(b, [[4.4, 40, 70, 1], [5.6, 34, 96, 2]], { in: 2, takes: 3 })
    b.shot(0, 1.8, 5).pan('«Few ask what»', 0.8, 1.9, 5.2)
    b.mood({ warm: 0.5 }).water({ leave: 0.1, fade: 4.5 })
    const ride = (s) => [s * 0.62, 0]
    // Nothing but sand lizards, one behind the other, and everybody on the back of one
    const LARGE = 0.68
    ;['saretha', 'odd', 'marigold', 'samuel', 'chamel'].forEach((name, n) => {
      const x = 3.4 - n * 3.75
      b.set((c, t) => { c.scale(LARGE, LARGE); sandLizard(c, t, { gait: t * 4 + n * 1.7, seed: [2, 0, 1, 2, 0][n] }) }, x, { w: 200, h: 52, below: 6, hand: 0, res: 8, on: 'act', z: 0.2, live: true, fps: 50, move: ride })
      b.who(name, { x: x + 0.05, y: name === 'marigold' ? 0.72 : 0.56, as: 'sit', alone: true, face: 1, shift: (t) => ride(t - b.from)[0], clean: false })
    })
  })
})
