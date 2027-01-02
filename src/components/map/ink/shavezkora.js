import { portal } from './art'
import { firstBeggar } from './creatures'
import { hollow, kingsDoor, minarets, place } from './sets'
import { follows } from './story'
import { altar } from './things'

// Shelf upon shelf, one row of vaults on top of the other
const walls = (b, how = {}) => { for (const [row, xs] of [[0, [-8.6, -4.3, 0, 4.3, 8.6]], [1, [-6.45, -2.15, 2.15, 6.45]]]) for (const x of xs) place(b, 'skulls', x + 0.4, 104, { y: -0.1 + row * 3.28, size: 1, z: -8, dark: row ? 0.5 : 0.62, res: 3.4, ...how }) }

export const build = follows('13-shavezkora', ({ beat }) => {
  beat('«The hall of»', (b) => {
    b.shot(0, 3, 7)
    b.mood({ night: 0.2 })
    // Cut into the mountain itself
    place(b, 'voices', 1.3, 208, { y: -0.12, on: 'mid', z: -4, dark: 1.15, res: 4, in: -1 })
    b.light(1.3, 2.1, 0.7, 0.5)
    b.party({ odd: 0.2, samuel: -0.7, marigold: -0.2, chamel: -1.5 }, { later: true, walk: 1, takes: 6 })
  })
  // Shelf upon shelf of people
  beat('«All of them»', (b) => {
    walls(b)
    b.mood({ back: 1.6 }).mood({ dim: 0.2 }, '«ask for blood»-0.6')
    b.shot(0, 2.6, 5.4).pan('«One simply asks»', -0.6, 1.8, 4.2).pan('«who should greet»-0.4', 0.4, 1.6, 4).pan('«ask for blood»-1', 1.4, 1.6, 4).pan('«our investigator»-0.6', -0.8, 1.4, 2.9)
    b.party({ odd: { x: -1.7, nod: [[1, -0.3], ['«who should greet»', 0]] }, samuel: { x: -0.9, nod: [[1, -0.3], ['«who should greet»', 0], ['«our investigator»+0.6', 0.4]], go: [['«Samuel did not»-0.3', 0.3, 1.2], ['«our investigator»-0.2', -0.5, 1.6]] }, marigold: { x: -2.3 }, chamel: { x: -0.1, go: [['«chamel had it»-0.4', 1.5, 2.4]], back: [['«chamel had it»+3', 0.8]], to: '«our investigator»' } }, { later: true })
    b.who('boneseeker', { x: 5, enter: false, from: '«who should greet»-1', go: [['«who should greet»-0.8', 2.35, 2.6]], face: -1, turns: [], do: [['«putting questions»', 'talk'], ['«ask for blood»', 'stand'], ['«Samuel did not»', 'call']] })
    b.set((c) => portal(c, 58, 92, { seed: 4, pointed: true, planks: true }), 1.35, { w: 90, h: 116, hand: 0, on: 'mid', z: -6, dark: 1.3, in: '«ask for blood»-1.4' })
  })
  // Down, so far down
  beat('«So chamel went in»', (b) => {
    b.shot(-1.2, 3.3, 5.6).pan(0.4, 0, 1.9, 5.2, 4.6)
    b.mood({ dim: 0.24, back: 1.8 })
    b.set((c) => { c.fillStyle = '#110905'; c.beginPath(); c.moveTo(-200, 60); c.lineTo(-200, -112); for (let i = 0; i < 13; i++) { c.lineTo(-132 + i * 22, -112 + i * 10); c.lineTo(-132 + i * 22, -102 + i * 10) } c.lineTo(230, 18); c.lineTo(230, 60); c.fill() }, 0, { y: 0, w: 480, h: 130, below: 70, on: 'act', z: -1 })
    b.who('chamel', { x: -4.2, go: [[0, 2.2, 5.6, 'walk']], y: (s) => { const x = Math.max(-4.2, Math.min(2.2, -4.2 + 6.4 * Math.min(1, Math.max(0, s / 5.6)))); return Math.max(-0.5, 3.5 - Math.max(0, x + 4.2) * 0.46) }, z: 0 })
    ;[[-3, 4.8], [-0.4, 3.7], [2.2, 2.6]].forEach(([x, y]) => b.light(x, y, 0.3, 0.6))
  })
  // The oldest of them all
  // wakes: when it leaves its altar. Before that it is only an old skull
  const TOP = 25 // of the altar
  const LIES = TOP / 31 - 0.02
  const UP = 1.22
  const vault = (b, how = {}, wakes) => {
    const up = wakes ? b.ramp([[wakes, 1, 1.9]]) : () => 1
    const speaks = wakes ? b.ramp([[wakes.replace('-2.4', '-0.1'), 1, 0.4]]) : () => 1
    const high = (t) => LIES + up(t) * (UP - LIES + 0.045 * Math.sin(t * 1.1))
    hollow(b, 23, { w: 400, h: 180 })
    b.set((c) => altar(c, TOP), 1.8, { w: 54, h: 54, below: 4, hand: 0, res: 14, on: 'mid', z: -0.6, dark: 1.1 })
    for (const x of [1.25, 2.35]) b.light(x, 1.5, 0.1, 0.35)
    b.set((c, t) => firstBeggar(c, t, { speaks: speaks(t), size: 0.00066 }), 1.8, { y: 0, w: 24, h: 22, below: 5, hand: 0, res: 24, on: 'act', z: -0.1, live: true, fps: 40, flip: true, move: (s, t) => [0, high(t)], turn: (s, t) => up(t) * 0.05 * Math.sin(t * 0.7) - 0.06 * (1 - up(t)) })
    // The light behind its eyes
    ;[[1.785, 0.09, 0.75], [1.615, 0.06, 0.75], [1.74, 0.75, 0.26]].forEach(([x, size, strength]) => b.light((s, t) => [x, 0.375 + high(t)], 0, size, strength, wakes, undefined, 1.6))
    b.who('chamel', { x: -0.4, face: 1, z: 0.2, ...how })
  }
  // What it remembers is seen above, further away
  const seen = (b, name, x, how) => b.who(name, { x, z: -1.4, back: 0.75, ...how })
  beat('«until eventually there»', (b) => {
    vault(b, { x: -4.6, enter: false, go: [[0, -0.4, 4]], nod: [['«for you»', 0.1]], do: [] }, '«The first time»-2.4')
    b.shot(0.6, 1.6, 4.2).pan('«The first time»-0.4', 1.2, 1.7, 2.9).pan('«I begged my»-0.6', -0.4, 1.7, 4.8)
    seen(b, 'steward.0', -2.4, { from: '«I begged my»-0.4', as: 'kneel', do: [['«I begged my»+0.4', 'kneel']], nod: [['«I begged my»+1', -0.3]] })
    ;[-3.4, -4.1].forEach((x, i) => seen(b, `steward.${i + 1}`, x, { from: '«I begged my»', face: 1 }))
  })
  // When you die, you go to him
  beat('«their father named»-1.4|«Father named us»-1.4', (b) => {
    vault(b, { x: -3.4, back: 0 })
    b.shot(-0.4, 1.9, 4.8).pan('«you go to him»-1', -0.6, 1.7, 4).pan('«Athonius»-1.6', -0.6, 1.6, 3.4).pan('«Athoneus»-1.6', -0.6, 1.6, 3.4).pan('«father was gone»-0.6', -0.4, 1.8, 4.6)
    ;[-2.2, -1.4, 0.2].forEach((x, i) => seen(b, `steward.${i}`, x, { from: 0.8 + i * 0.3, to: '«The beggars charge»+1', nod: -0.2, face: 1 }))
    b.light(-0.6, 3.2, 1.2, 0.6, 1, '«father was gone»+0.6')
    b.who('hanged_king', { x: -0.6, face: -1, z: -0.4, back: 0.35, from: '«The beggars charge»+1.6', to: '«knew the name»-0.6', do: [['«you go to him»', 'hold']] })
    for (let n = 0; n < 5; n++) b.light((s, t) => { const u = ((t - b.T('«you go to him»')) * 0.11 + n / 5) % 1; return [-4 + 7 * u, 1.5 + 0.35 * Math.sin(u * 9 + n)] }, 0, 0.14, 0.7, '«you go to him»-0.4', '«knew the name»-1')
    b.who('ruler', { x: -0.6, face: -1, z: -0.4, from: '«knew the name»', enter: 1.6, to: '«father was gone»+1' })
    ;[-2.6, -1.5, -0.4, 0.7].forEach((x, i) => seen(b, `steward.${i}`, x, { from: '«father was gone»-0.2', face: i % 2 ? 1 : -1, nod: [['«father was gone»+1', 0.3]] }))
  })
  // Those who did not
  beat('«His brother believes»', (b) => {
    vault(b, { x: -3.6 })
    b.shot(-0.6, 1.6, 4.2).pan('«the beggar was among»-0.6', -0.8, 1.5, 3.4)
    b.mood({ dim: 0.3 })
    b.who('ruler', { x: 0.1, face: -1, z: -0.4, back: 0.2, go: [['«the beggar was among»-0.8', -0.6, 1.4]], do: [['«the beggar was among»+0.4', 'hold'], ['«was sloppy»', 'stand']] })
    ;[-1.25, -2.4, -3].forEach((x, i) => seen(b, `steward.${i}`, x, { face: 1, back: i ? 0.75 : 0.4, turns: i === 1 ? [['«and some did not»-1', -1]] : [], do: i ? [] : [['«the beggar was among»+0.6', 'fall', { speed: 0.5 }]] }))
  })
  // And where would your souls go then?
  beat('«So why not simply»', (b) => {
    vault(b, { x: -0.6, do: [[0.6, 'talk'], ['«every charge he»', 'stand']] })
    b.shot(0.6, 1.8, 4.4).pan('«where would your»-0.4', 0.2, 2.2, 5)
    const lost = b.ramp([['«where would your»', 1, 3], ['«no charge may»', 0, 3]])
    for (let n = 0; n < 7; n++) b.light((s, t) => { const a = (n / 7) * Math.PI * 2 + s * 0.2; const wide = 0.9 + 1.3 * lost(t) * (0.6 + 0.4 * Math.sin(n * 3)); return [0.4 + Math.cos(a) * wide * 1.5, 3 + Math.sin(a) * wide * 0.55] }, 0, 0.16, 0.7, 0.6 + n * 0.1)
  })
  // A king who hunted people instead of ruling them
  beat('«A king of»', (b) => {
    minarets(b, [[-4, 44, 72, 1], [-2.4, 36, 96, 2], [2.4, 42, 80, 4], [4, 38, 66, 5]])
    b.shot(0, 1.8, 4.8).pan('«A noose»-0.5', 0, 2.2, 4.6, 2).pan('«his city»', 0, 2.2, 5.6)
    b.mood({ dim: 0.26 })
    b.who('ruler', { x: 0, face: -1, z: 0, do: [[0.8, 'call'], ['«A noose»-1.8', 'stand']], to: '«A noose»-0.4', leave: 0.8 })
    b.crowd(['citizens.1', 'citizens.2', 'citizens.3'], [-2, -2.8, -3.6], { as: 'kneel', nod: 0.4, face: 1, to: '«his city»+0.2' })
    const sway = (n) => (s, t) => 0.04 * Math.sin(t * 0.8 + n)
    b.who('ruler#h', { x: 0, y: 2.15, z: 0, from: '«A noose»-0.3', as: 'hang', limp: 0.45, nod: 0.5, face: -1, tilt: sway(0), clean: false })
    ;[-3.2, -1.7, 1.8, 3.3].forEach((x, i) => { b.who(`citizens.${1 + (i % 3)}#h${i}`, { x, y: 1.3, z: -2, light: true, from: `«his city»+${(0.4 + i * 0.3).toFixed(1)}`, as: 'hang', limp: 0.4, nod: 0.5, back: 0.5, tilt: sway(i + 1), clean: false }) })
  })
  // Before the dinner in Zah'raan, so Odd still has both his hands
  beat('«and then a tomb»', (b) => {
    hollow(b, 12)
    kingsDoor(b, () => 0, () => 0)
    b.shot(0.4, 2.3, 5.4)
    b.party({ odd: -1, samuel: -1.9, marigold: -1.4, chamel: -2.6 }, { walk: 1, takes: 3, from: '«helpful people»-2.6' })
  })
})
