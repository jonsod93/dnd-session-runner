import { werewolf } from './creatures'
import { fog, mill, rain } from '../scenes/places'
import { DECK, PIER, chamber, homes, pier, place, sea, stands, vessel } from './sets'
import { follows } from './story'

const pour = (b) => b.set((c, t) => rain(c, 330, 170, t * 0.8, 0.5), 0, { w: 340, h: 180, on: 'mid', size: 1.15, live: true, fps: 24, res: 1.6 })

export const build = follows('05-saltmere', ({ beat }) => {
  beat('«Saltmere»', (b) => {
    b.shot(0, 1.8, 4.7).pan('«sleep in the streets»-1', 0.7, 1.4, 3.6).pan('«sure Odd noticed»-0.6', 0.6, 1.15, 2.7)
    b.mood({ night: 0.25, dim: 0.1 })
    homes(b, [[-4, 2], [-2.2, 3, 1.25, 52, 52], [-0.4, 4], [1.4, 5, 1.3, 52, 50], [3.2, 6, 1.35]])
    pour(b)
    b.who('blighted.0', { x: 1.7, z: -0.5, from: 2, do: [[-9, 'lie']], face: 1 })
    b.who('blighted.1', { x: 2.7, z: -0.4, from: 2, as: 'kneel', face: -1, nod: 0.5, bow: 0.25 })
    b.who('citizens.1', { x: 5.2, enter: false, from: '«the good people»-0.4', to: '«the good people»+6', go: [['«the good people»-0.3', -5.4, 7.5, 'walk']], light: true, z: 0.6, leave: false })
    b.party({ odd: { x: -0.8, go: [['«sure Odd noticed»-1.4', 0.7, 1.9]], do: [['«sure Odd noticed»+0.8', 'kneel']], nod: [['«sure Odd noticed»-1', 0.3]] }, samuel: -1.9, marigold: -1.4, chamel: -2.7 }, { walk: 1, takes: 4 })
  })
  // Pale as chalk
  beat('«A woman remembered»', (b) => {
    chamber(b, 3, { shelves: false })
    b.shot(0.2, 1.5, 3.9).pan('«while awake»', 1.1, 1.1, 2.7)
    place(b, 'bed.0', 1.45, 50, { res: 8, on: 'act', z: 0.3, dark: 0.55 })
    b.who('merrick', { x: 1.8, y: 0.82, tilt: () => -0.24, z: 0, do: [[-9, 'lie']], face: 1, nod: [['«Asleep he was»', -0.2], ['«Asleep he was»+1.6', 0.1]], clean: false })
    b.who('citizens.3', { x: -0.5, face: 1, z: 0.3, do: [[1, 'talk'], ['«while awake»', 'stand']] })
    b.party({ samuel: { x: -1.6, nod: 0.05 }, marigold: -2.3 })
    b.light(1.2, 1.8, 0.9, 0.22)
  })
  beat('«Down at the docks»', (b) => {
    b.shot(0, 1.9, 4.6).pan('«he was simply»-0.8', 1.1, 1.7, 3.8, 3)
    b.mood({ night: 0.3 })
    sea(b, { y: -0.35, x: 0.4 })
    pier(b, -1.3, 260)
    pour(b)
    b.who('h3', { x: 0, y: PIER, face: -1, z: 0.2, do: [[0.8, 'talk'], ['«asked about a place»', 'call']], turns: [['«asked about a place»-0.4', 1]] })
    b.party({ odd: -1.1, samuel: -1.9, marigold: -1.5, chamel: -2.8 }, { alone: true, y: PIER })
    b.who('merrick', { x: 2.3, y: PIER, face: 1, back: 0.7, z: -0.4, from: '«He had asked about»-0.6', to: '«he was simply»+1.8', enter: 1.4, leave: 1.6, nod: -0.1 })
  })
  // Loud stories attract interesting ears
  beat('«you do not just walk»', (b) => {
    chamber(b, 11)
    b.shot(0.2, 1.7, 4.2).pan('«rather loud in»-0.6', 0.4, 1.7, 3.6).pan('«the Stray Wolf»-1.2', 1.5, 1.6, 3.6)
    stands(b, 0.5, { w: 78 })
    for (const x of [-0.45, 1.5]) place(b, 'mug', x, 6.4, { y: 0.84, on: 'act', z: 0.6, res: 14, flip: x < 0 })
    place(b, 'barrels', 4.1, 42, { on: 'act', z: -1.6, dark: 0.8, res: 6 })
    b.who('kira', { x: 0.5, y: 0.82, z: 0.3, do: [['«rather loud in»-0.4', 'talk', { speed: 0.9 }], ['«the Stray Wolf»-0.6', 'stand']], from: '«rather loud in»-1.6' })
    b.party({ odd: -1, samuel: -1.9, marigold: -1.4, chamel: { x: -2.7, playing: [['«rather loud in»-1', '«the Stray Wolf»-1']] } }, { alone: true })
    b.crowd(['sailors.0', 'citizens.2'], [2.2, 3.3], { face: -1, to: '«the Stray Wolf»-0.8' })
    b.who('brecca', { x: 5.2, enter: false, from: '«interesting ears»-0.8', go: [['«interesting ears»-0.6', 2, 2.8]], face: -1, do: [['«He knew the way»', 'talk'], ['«All he asked»', 'stand']], turns: [] })
  })
  // The kind of affliction that howls
  beat('«There was a man at»', (b) => {
    b.shot(0.4, 1.9, 4.8).pan('«as close as»-0.4', 0.6, 1.5, 3.6).pan('«that howls»-2.4', 0.2, 1.9, 4.4, 2.4).pan('«Some debts are»', 0.8, 1.6, 3.9)
    b.mood({ night: 0.3 }, 0, undefined, 1.6).mood({ dim: 0.3 }, '«afflicted shall»').moon(-2.4, 3.3, 0.34).grass(6)
    b.set((c) => mill(c, 1), 3.2, { w: 200, h: 240, size: 1.35 })
    b.who('baron', { x: 1.5, face: -1, go: [['«that howls»+0.8', 2.5, 1.6]], turns: [['«that howls»+0.9', -1]], do: [['«Some debts are»-1', 'guard'], ['«not paid in»', 'fall']], armed: ['«that howls»+1.4'] })
    b.who('brecca', { x: 0.2, face: 1, limp: [['«afflicted shall»', 0.7], ['«that howls»+1', 0]], go: [['«Some debts are»+0.2', 1.7, 1.2]], do: [['«Some debts are»-1.4', 'guard'], ['«Some debts are»+1.4', 'strike']], strikes: [['«Some debts are»+1.4', 1.6]], armed: ['«Some debts are»-1.3'] })
    const howls = b.ramp([['«that howls»-0.8', 1, 1.2]])
    b.set((c, t) => werewolf(c, t, { howl: 0.4 + 0.6 * howls(t) }), -0.9, { y: -0.08, w: 70, h: 96, below: 4, size: 1.15, on: 'act', z: -4, live: true, fps: 30, hand: 0, res: 7, dark: 0.72, in: '«that howls»-1.4', out: '«Some debts are»-0.6' })
    b.party({ odd: -2.4, samuel: -3, marigold: -2, chamel: -3.6 }, { from: '«Some debts are»-1' })
  })
  // Not his ship, but why bother with details
  beat('«With that unpleasantness»', (b) => {
    b.shot(0.2, 2.2, 5.4).pan('«The guards on the»-0.4', -1.6, 1.6, 3.7).pan('«as soldiers came»-0.6', -0.9, 2, 5.4)
    b.mood({ night: 0.4 })
    sea(b, { y: -0.35 })
    pier(b, -3.9, 300)
    vessel(b, 4.6, { sail: 0, y: -0.35, dark: 0.42 })
    b.crowd(['valhedria_bare.0', 'valhedria_bare.2'], [-3, -2], { from: '«The guards on the»-1', as: 'sit', bow: 0.15, nod: 0.5, z: -0.5, y: PIER - 0.24, asleep: true, each: (n) => ({ face: n ? -1 : 1, limp: 0.15 }) })
    for (const x of [-2.95, -1.95]) place(b, 'chest', x, 17, { y: PIER, on: 'act', z: -0.55, res: 8, in: '«The guards on the»-1' })
    b.crowd(['valhedria_guard.1', 'valhedria_guard.3', 'valhedria_guard.4'], [-8.3, -9.2, -10.2], { y: PIER, from: '«as soldiers came»-0.6', enter: false, face: 1, armed: true, each: (n, x) => ({ go: [[`«as soldiers came»+${n * 0.2}`, x + 4.2, 2.2, 'jog']], do: [['«as soldiers came»+2.6', 'call']] }) })
    b.party({ odd: 0.4, samuel: -0.4, marigold: 0.1, chamel: -1.2 }, { alone: true, y: PIER, turns: [['«as soldiers came»+0.4', -1], ['«or sail»', 1]] })
    b.who('brecca', { x: 3.6, y: 0.42, z: -0.6, from: 1.6, face: -1, do: [['«or sail»-0.4', 'call']] })
  })
  beat('«They sailed»', (b) => {
    b.shot(0, 2.4, 5.8).pan('«snoring among»-1', 1.1, 1.9, 3.6, 3).pan('«Into the fog»', 0.2, 2.6, 6.2, 6)
    b.mood({ night: 0.45 })
    sea(b, { y: 0 })
    const y = DECK
    vessel(b, 0.3, { aboard: true, sail: (t) => Math.min(1, Math.max(0.2, (t - b.from) / 5)) })
    b.party({ odd: { x: -1.6, face: 1 }, samuel: -0.6, marigold: -0.1, chamel: { x: -2.4, face: -1 } }, { y, alone: true, z: -0.6 })
    b.who('brecca', { x: 2.6, y, z: -0.6, face: 1, nod: -0.05 })
    b.who('kira', { x: 1.5, y: y + 0.05, z: 0, do: [[-9, 'lie']], from: '«snoring among»-2.4', clean: false })
    b.set((c, t) => fog(c, 330, 120, t * 0.6, 1, '40, 26, 14'), 0, { on: 'mid', w: 420, h: 160, live: true, fps: 15, res: 1, glows: true, in: '«Into the fog»-0.6', takes: 4, k: 0.55, z: -3 })
    b.mood({ back: 1.6, dim: 0.3 }, '«Into the fog»', undefined, 6)
  })
})
