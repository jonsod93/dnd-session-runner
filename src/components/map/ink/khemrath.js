import { spiritDragon } from '../scenes/beasts'
import { chain, holdfast, huntersMap } from '../scenes/places'
import { blossom, tree } from './art'
import { jackal } from './beasts'
import { hash } from './hash'
import { cliffs, columns, shelves, spires, stands, woods } from './sets'
import { follows } from './story'

const giants = (b, y = 0) => {
  b.set((c) => holdfast(c, 230), -3.2, { y, w: 300, h: 250, below: 2, size: 1, dark: 1.3 })
  b.set((c) => holdfast(c, 230), 3.4, { y, w: 300, h: 250, below: 2, size: 1, dark: 1.3, flip: true })
}
// Vines, on the ordinary page, and what grows on them, in red
const gardens = (b, open) => {
  b.set((c) => { c.fillStyle = '#5d482f'; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(-150 + i * 28, -i * 46); c.lineTo(-146 + i * 28, -44 - i * 46); c.lineTo(146 - i * 28, -44 - i * 46); c.lineTo(150 - i * 28, -i * 46); c.fill() } }, 0.6, { w: 320, h: 200, size: 1.05 })
  const each = (draw) => { for (let i = 0; i < 15; i++) { const x = -130 + i * 18.6; const top = -Math.min(178, 178 - (Math.abs(x) / 150) * 150); draw(i, x, top, 40 + 60 * hash(i)) } }
  b.set((c) => { c.strokeStyle = '#110905'; each((i, x, top, l) => { c.lineWidth = 2; c.beginPath(); c.moveTo(x, top); c.bezierCurveTo(x + 9, top + l * 0.3, x - 11, top + l * 0.7, x, top + l); c.stroke() }) }, 0.6, { w: 320, h: 200, size: 1.05, on: 'act', z: -5, dark: 0.75 })
  b.set((c, t) => { const k = open(t); each((i, x, top, l) => { for (let n = 0; n < 3; n++) { const u = (n + 0.6) / 3; c.save(); c.translate(x + Math.sin(u * 5) * 6, top + l * u); blossom(c, 7 + 5 * hash(i * 3 + n), Math.max(0, Math.min(1, k * 2.2 - hash(i + n * 7) * 1.1)), 1, i + n); c.restore() } }) }, 0.6, { w: 320, h: 200, size: 1.05, on: 'blaze', z: -4, live: true, fps: 20, dark: 1.2 })
}

export const build = follows('20-khemrath', ({ beat }) => {
  // Two halves, held together by giants
  beat('«A city split»', (b) => {
    cliffs(b, [[-5.6, 200, 250, 5], [5.8, 200, 260, 9]], { on: 'far' })
    giants(b)
    b.set((c) => { c.translate(0, 0); chain(c, [-90, -170], [96, -172], 20, 1) }, 0, { w: 260, h: 200, size: 1, dark: 1.6 })
    b.shot(0, 3.6, 8.4).pan('«They walked out»-0.6', 0, 4.4, 6.6, 6).pan('«the oldest temple»-1', 0.2, 5, 4.6, 5)
    b.set((c) => { c.fillStyle = '#110905'; for (const x of [-26, -9, 9, 26]) c.fillRect(x - 3, -40, 6, 40); c.beginPath(); c.moveTo(-38, -40); c.lineTo(0, -62); c.lineTo(38, -40); c.fill(); c.fillRect(-36, -3, 72, 3) }, 0.5, { y: 4.62, w: 90, h: 70, size: 0.8, on: 'act', z: -1, dark: 0.8, in: '«the oldest temple»-1.4', takes: 2 })
    b.party({ odd: { x: -2.6, go: [['«They walked out»-0.4', -0.9, 6, 'walk']] }, samuel: { x: -3.2, go: [['«They walked out»-0.2', -1.5, 6, 'walk']] }, marigold: { x: -2.9, go: [['«They walked out»-0.1', -1.2, 6, 'walk']] }, chamel: { x: -3.6, go: [['«They walked out»', -1.9, 6, 'walk']] } }, { later: true, y: 4.6, alone: true })
  })
  // A charming old man
  const temple = (b) => {
    columns(b, [-4.2, -2.9, 3.1, 4.4])
    b.set((c) => { c.fillStyle = '#110905'; c.beginPath(); c.moveTo(-22, 0); c.lineTo(-15, -20); c.lineTo(-24, -28); c.lineTo(24, -28); c.lineTo(15, -20); c.lineTo(22, 0); c.fill() }, 0.4, { w: 60, h: 34, size: 1.1, on: 'act', z: -1.6 })
    b.fire(0.4, 0.95, 0.5, 0.9).light(0.4, 1.4, 1.3, 0.3)
  }
  beat('«charming old man»-1.6', (b) => {
    temple(b)
    b.shot(0.6, 1.5, 4).pan('«Wise distinguished»', 1.4, 1.5, 2.6).pan('«I suggested they»', 0.8, 1.6, 4.4).pan('«the storyteller»-0.6', -0.2, 2.2, 5).pan('«his skill with»', 0.8, 1.6, 3.8)
    b.mood({ dim: 0.14 }).mood({ dim: 0.3 }, '«the storyteller»-0.4', '«his skill with»')
    b.who('idris', { x: 1.6, face: -1, hands: () => ({}), nod: [['«Wise distinguished»', -0.12]], do: [[1.6, 'talk', { speed: 0.5 }], ['«Wise distinguished»', 'stand'], ['«I suggested they»', 'talk', { speed: 0.5 }], ['«about the temples»', 'stand']], turns: [['«I suggested they»+1', 1], ['«his skill with»', -1]] })
    b.who('keeper', { x: 3.2, face: -1, from: '«I suggested they»-1', do: [['«about the temples»', 'talk'], ['«his skill with»-0.6', 'stand']] })
    b.party({ odd: -1, samuel: -1.9, marigold: { x: -0.5, gap: 0.8 }, chamel: -2.6 }, { later: true })
    // The one it was first raised for
    b.who('quenlin', { x: -0.4, face: -1, size: 2.1, z: -3.2, back: 0.6, clean: false, from: '«the storyteller»-0.4', enter: 2.4, to: '«his skill with»', leave: 1.8, playing: [['«the storyteller»']] })
  })
  // The Blooming
  beat('«brought the blooming»-1.4', (b) => {
    const open = b.ramp([['«famous blood»-0.6', 1, 6]])
    b.mood({ red: 1 }, 0, undefined, 0.1)
    gardens(b, open)
    b.shot(0, 1.9, 4.6).pan('«growing from the»', 0.4, 2.8, 6, 5).pan('«the bodies of»-0.8', 0.6, 1.1, 3).pan('«okay with it»-0.4', 0, 1.7, 4.4)
    b.party({ odd: { x: -1.3, nod: [['«growing from the»', -0.3], ['«the bodies of»', 0.1]] }, samuel: { x: -2.2, nod: [['«growing from the»', -0.3], ['«the bodies of»', 0.1]] }, marigold: { x: -1.7, nod: [['«growing from the»', -0.35], ['«the bodies of»', 0]] }, chamel: { x: -2.9, nod: [['«growing from the»', -0.3], ['«the bodies of»', 0.1]] } }, { later: true, walk: 1, takes: 3 })
    ;[0.1, 1.5].forEach((x, n) => { b.who(`citizens.${n + 1}#bed${n}`, { x: x + 0.4, do: [[-9, 'dead']], light: true, from: '«the bodies of»-1', clean: false, face: n ? 1 : -1 }); b.set((c, t) => { for (let i = 0; i < 4; i++) { c.save(); c.translate(-18 + i * 12, -8 - (i % 2) * 7); blossom(c, 7, Math.min(1, Math.max(0, (t - b.T('«the bodies of»') - i * 0.3) / 1.6)), 1, i); c.restore() } }, x + 0.4, { w: 70, h: 34, size: 1, on: 'blaze', z: 0.6, live: true, fps: 20, in: '«the bodies of»-0.4', dark: 1.2 }) })
  })
  // A key without a door
  beat('«Then came the dig»', (b) => {
    cliffs(b, [[2.2, 270, 180, 27]], { size: 1.1 })
    b.set((c) => { c.fillStyle = '#110905'; c.beginPath(); c.moveTo(-31, 0); c.lineTo(-31, -64); c.quadraticCurveTo(0, -94, 31, -64); c.lineTo(31, 0); c.fill() }, 1.9, { w: 80, h: 90, size: 1.1, on: 'act', z: -2, dark: 0.9 })
    b.shot(0.2, 1.5, 4).pan('«began to lift»-0.4', 0, 1.35, 2.6).pan('«found its door»-1.6', 0.9, 1.5, 3.8)
    b.mood({ dim: 0.18 })
    const fly = b.ramp([['«found its door»-1', 1, 2.6]])
    b.who('samuel', { x: -0.3, face: 1, nod: [['«began to lift»', 0.35], ['«found its door»-0.8', 0]], bow: [['«hovering»', 0.12]], go: [['«found its door»+0.2', 0.5, 1.6]] })
    b.party({ odd: -1.7, marigold: -1.1, chamel: -2.4 }, { later: true })
    b.who('researcher', { x: 3.4, face: -1 })
    b.set((c) => { c.strokeStyle = '#110905'; c.lineWidth = 2.2; c.beginPath(); c.arc(-8, 0, 4.4, 0, 7); c.moveTo(-3.6, 0); c.lineTo(11, 0); c.moveTo(7, 0); c.lineTo(7, 4.6); c.moveTo(10.4, 0); c.lineTo(10.4, 5.6); c.stroke() }, 0.05, { y: 1.42, w: 34, h: 12, below: 12, size: 0.55, on: 'act', z: 0.8, in: '«began to lift»-0.4', out: '«found its door»+2', move: (s, t) => [1.8 * fly(t), 0.12 * Math.min(1, s / 6) - 0.2 * fly(t) + 0.02 * Math.sin(s * 2)] })
    b.light((s, t) => [0.05 + 1.8 * fly(t), 1.5 - 0.15 * fly(t)], 0, 0.3, 0.7, '«began to lift»-0.2')
    b.light(1.9, 1.2, 0.8, 0.8, '«found its door»+1.6')
  })
  // His final confession
  beat('«Behind it lay»', (b) => {
    shelves(b, [-4.2, -2.4, 2.6, 4.4])
    b.mood({ back: 1.5, dim: 0.12 }).mood({ dim: 0.36 }, '«Every spell every»', undefined, 14)
    stands(b, 0.9, { w: 76 })
    b.shot(0, 1.6, 4.4).pan('«final confession»-1', 0.3, 1.45, 3).pan('«takes the lives»-0.6', 0, 1.7, 4.4).pan('«Every spell every»', 0, 2, 5).pan('«Go on count»', -0.2, 1.4, 3)
    b.set((c) => { c.fillStyle = '#110905'; c.fillRect(-9, -13, 18, 24) }, 0.35, { y: 1.42, w: 30, h: 16, below: 14, size: 0.62, on: 'act', z: 0.7, in: '«final confession»-0.4', turn: () => -0.2, dark: 0.7 })
    b.light(0.4, 1.5, 0.7, 0.4, '«final confession»-0.4', '«Every spell every»')
    b.party({ samuel: { x: -0.2, do: [['«final confession»-0.4', 'hold'], ['«Every spell every»+2', 'stand']], nod: [['«final confession»', 0.25], ['«Go on count»', 0.45]] }, odd: { x: 2.2, face: -1, nod: [['«that something is»', 0.4]] }, marigold: { x: -1.1, nod: [['«that something is»+0.6', 0.3]] }, chamel: { x: -2, nod: [['«that something is»+0.9', 0.35]] } }, { later: true })
    // Every little light to read by, and what each of them costs
    for (let i = 0; i < 6; i++) { b.light(-3.4 + i * 1.35, 3 + 0.35 * (i % 2), 0.2, 0.75, `«Every act of»+${(i * 0.2).toFixed(1)}`, `«little light to»+${(i * 1.7).toFixed(1)}`) }
    ;[-3.1, -1.5, 1.4, 3].forEach((x, i) => b.who(`blighted.${i % 3}#cost${i}`, { x, z: -1.2, back: 0.7, light: true, face: i % 2 ? 1 : -1, from: '«takes the lives»-1', do: [[`«takes the lives»+${(1 + i * 1.8).toFixed(1)}`, 'fall', { speed: 0.5 }]], to: '«Every spell every»+3', leave: 1.6, clean: false }))
  })
  // Back into a memory
  beat('«This truth dragged»', (b) => {
    b.shot(0, 1.3, 3.2).pan('«stormed out of»-0.6', 0.6, 1.5, 4)
    b.mood({ dim: 0.34 })
    b.who('little_odd', { x: -0.9, face: 1, back: 0.5, do: [['«back into a»+0.6', 'call']], to: '«stormed out of»-1.6', leave: 1.2 })
    b.who('odds_mother', { x: 0.8, face: -1, back: 0.5, do: [['«back into a»-0.4', 'hold'], ['«back into a»+0.9', 'fall', { speed: 0.6 }]], to: '«stormed out of»-1.6', leave: 1.2 })
    b.who('odd_later', { x: 0, face: 1, z: 0.6, from: '«stormed out of»-2', bow: [[-1, 0.5, 0.01], ['«stormed out of»-0.8', 0]], nod: [[-1, 0.4, 0.01], ['«stormed out of»-0.8', 0]], go: [['«stormed out of»-0.5', 5.4, 3.4]] })
  })
  beat('«Outside the»', (b) => {
    cliffs(b, [[-4.6, 230, 200, 15], [4.4, 240, 190, 23]], { on: 'far' })
    giants(b, -3)
    b.shot(0.2, 1.4, 4).pan('«Then a great»-0.6', 0, 1.4, 3.2, 1.4).pan('«You remember the»', 0.8, 1.7, 4.4)
    b.mood({ dim: 0.26 })
    ;[[2.2, 1], [-2.2, -1]].forEach(([x, face], n) => { b.who(`guard_look#d${n}`, { x, face, do: [[-9, 'dead']], light: true, clean: false }); b.smoke(x + 0.2, 0.2, { size: 0.7, k: 0.8 }) })
    const thorn = b.ramp([['«Then a great»+1.2', 1, 0.3]])
    b.who('odd_later', { x: -4.6, enter: false, go: [[0, -0.3, 3], ['«Then a great»+1.4', -0.9, 0.6, 'walk']], face: 1, turns: [['«Then a great»+1.4', 1]], do: [[3.2, 'kneel'], ['«Then a great»-0.4', 'stand'], ['«Then a great»+1.35', 'blown'], ['«Then a great»+2.4', 'kneel']], bow: [['«Then a great»+1.4', -0.2, 0.3], ['«Then a great»+2.4', 0.2]] })
    b.set((c) => { c.fillStyle = '#110905'; c.beginPath(); c.moveTo(-40, 1); c.quadraticCurveTo(10, -5, 40, -9); c.lineTo(45, -18); c.lineTo(49, -9.6); c.quadraticCurveTo(66, -11, 100, -8); c.lineTo(100, -3); c.quadraticCurveTo(70, -3, 60, -1.6); c.lineTo(54, 6); c.lineTo(51, -1); c.quadraticCurveTo(16, 3, -40, 1); c.fill() }, 6, { y: 1.15, w: 210, h: 24, below: 12, size: 0.9, on: 'act', z: 0.7, in: '«Then a great»+1.1', takes: 0.1, move: (s, t) => [-6.6 * thorn(t), 0], out: '«You remember the»+2' })
    b.hit('«Then a great»+1.5', -0.5, 1.2, 13)
    b.who('anthracia', { x: 5, enter: false, from: '«You remember the»-0.6', go: [['«You remember the»-0.4', 2.1, 2.8]], face: -1, turns: [] })
  })
  // The rest of the Pact
  const ledge = (b) => { cliffs(b, [[-4.8, 230, 200, 15], [4.8, 240, 190, 23]], { on: 'far' }); b.mood({ dim: 0.24 }) }
  const PACT = { anthracia: 1.6, erasmus: 2.4, qar: 3.1, avalla: 3.8, cloak: 1 }
  const pact = (b, own = {}, all = {}) => Object.entries(PACT).forEach(([name, x], n) => b.who(name, { x, face: -1, z: -0.25 * (n % 3), armed: true, ...all, ...own[name] }))
  beat('«Anthracia had found»', (b) => {
    ledge(b)
    b.shot(0.8, 1.7, 4.8).pan('«two maps»-1', 1.2, 2.2, 4.4).pan('«carried maps»-1', 1.2, 2.2, 4.4).pan('«Things looked»', 0.2, 1.8, 5)
    pact(b)
    ;[0, 1].forEach((i) => b.set((c) => huntersMap(c, 1, Math.PI + 0.2 * i), 0.8 + i * 1.8, { y: 3.1, w: 90, h: 50, below: 50, size: 0.66, on: 'act', z: 0.4, in: '«exactly how her»+2.4', out: '«Things looked»' }))
    b.party({ odd: { x: -0.8, as: 'kneel', do: [['«Things looked»', 'guard']] }, samuel: -1.7, marigold: -1.3, chamel: -2.5 }, { later: true, armed: ['«Things looked»'] })
  })
  beat('«stole the voices»-1.4', (b) => {
    ledge(b)
    b.shot(-0.4, 1.7, 4.8).pan('«made every spell»-1', 0.4, 1.8, 5).pan('«drank deep from»-0.8', 1.2, 1.6, 3.6).pan('«poured out poison»', 0, 1.7, 5).pan('«it was not enough»-0.4', 0, 1.6, 3.8)
    b.mood({ dim: 0.4 }, '«poured out poison»')
    const run = b.ramp([[0.2, 1, 2]])
    ;[[-1.6, 0], [-3.1, 1]].forEach(([x, n]) => b.set((c, t) => jackal(c, t * 0.4, { gait: run(t) > 0.02 && run(t) < 0.98 ? t * 9 : 0 }), x, { w: 130, h: 90, size: 0.9, on: 'act', z: -0.7 - n * 0.2, dark: 0.7, live: true, flip: true, move: (s, t) => [(1 - run(t)) * 6, 0] }))
    pact(b, {
      avalla: { do: [['«made every spell»-0.6', 'cast']] }, erasmus: { go: [['«went after»-0.4', 0.4, 1.6]], do: [['«went after»+1.2', 'heavy'], ['«drank deep from»', 'guard']] }, cloak: { go: [['«went after»-0.6', -0.1, 1]], do: [['«went after»+0.6', 'slash'], ['«drank deep from»', 'guard']] },
      anthracia: { do: [['«drank deep from»-0.4', 'drink'], ['«poured out poison»-0.4', 'cast']], nod: [['«drank deep from»', -0.3], ['«poured out poison»-0.4', 0]] },
    })
    b.party({
      odd: { x: -0.7, do: [['«went after»+0.8', 'block'], ['«drank deep from»', 'guard'], ['«it was not enough»-0.6', 'cast']], to: '«a tree of»+0.4', leave: 1.2 }, samuel: { x: -2.3, do: [['«made every spell»', 'cast'], ['«poured out poison»+1', 'crouch']] },
      marigold: { x: -1.5, nod: [['«stole the voices»', -0.25], ['«poured out poison»', 0.4]] }, chamel: { x: -3, nod: [['«stole the voices»', -0.25]], do: [['«stole the voices»+0.4', 'stand'], ['«poured out poison»+1.2', 'kneel']] },
    }, { later: true, armed: true, as: 'guard', alone: true })
    ;[-1.4, -2.9].forEach((x) => b.light((s, t) => { const u = Math.min(1, Math.max(0, (t - b.T('«stole the voices»') + 0.4) / 2.4)); return [x + 0.2 - 0.3 * u, 1.45 + 0.5 * Math.sin(u * 3)] }, 0, 0.16, 0.8, '«stole the voices»-0.4', '«stole the voices»+2'))
    b.smoke(0.6, 0.2, { size: 1.6, begin: '«poured out poison»', k: 1 }).smoke(-1, 0.2, { size: 1.6, begin: '«poured out poison»+0.8', k: 1 })
    b.set((c) => tree(c, 96, 77, { gnarl: 1 }), -0.7, { w: 170, h: 126, hand: 0, on: 'act', z: 0, dark: 0.9, in: '«a tree of»-0.6', takes: 1.8 })
  }, { forms: 0.8 })
  // This is where the story ends, some might think
  const stone = (b, how = {}) => b.set((c) => tree(c, 96, 77, { gnarl: 1 }), -0.7, { w: 170, h: 126, hand: 0, on: 'act', z: 0, dark: 0.9, ...how })
  beat('«This is where»', (b) => {
    ledge(b)
    b.shot(-0.6, 1.6, 3.8).pan('«Such a pity»', -1, 1.2, 2.9)
    b.mood({ dim: 0.42 })
    stone(b)
    b.party({ marigold: { x: -1.7, nod: 0.45, do: [['«swallowed»-0.6', 'drink']] }, samuel: { x: -2.5, as: 'crouch', nod: 0.4 }, chamel: { x: -3.2, as: 'kneel', nod: 0.5 } }, { later: true, alone: true })
  }, { forms: 0.8 })
  // It answered to her
  beat('«came a dragon»-0.6', (b) => {
    ledge(b)
    b.shot(-0.4, 2.1, 5.2).pan('«it answered»', -0.2, 2.2, 5.6).pan('«It killed»-0.4', 1.2, 2, 5, 1.6)
    b.dark(0, '«pact running»', -1.6, 1.4, 1.2)
    const strike = b.ramp([['«It killed»', 1, 1.2], ['«It killed»+2.4', 0, 1.8]])
    b.set((c, t) => spiritDragon(c, t * 0.7), -0.9, { y: 1.9, w: 330, h: 200, below: 60, size: 0.95, on: 'act', z: -0.6, live: true, solid: true, dark: 0.95, in: 0.2, takes: 2.2, move: (s, t) => [2.2 * strike(t), -0.9 * strike(t) + 0.1 * Math.sin(s * 1.1)] })
    stone(b)
    b.party({ marigold: { x: -1.7, do: [[1, 'cast']], nod: -0.2 }, samuel: { x: -2.6, nod: -0.2 }, chamel: { x: -3.3, nod: -0.2 } }, { later: true, alone: true })
    const flee = (n) => ({ do: [[1 + n * 0.1, 'crouch'], ['«rest of the»-0.6', 'stand']], go: [[`«rest of the»+${(n * 0.15).toFixed(2)}`, 7, 2.4, 'run']] })
    pact(b, Object.fromEntries(Object.keys(PACT).map((name, n) => [name, name === 'qar' ? { do: [['«It killed»+1', 'fall']] } : flee(n)])))
  }, { forms: 0.7 })
  // The same power for the poison and the cure
  beat('«came to their aid»-1.4', (b) => {
    ledge(b)
    b.shot(-0.4, 1.6, 4).pan('«Samuel examined»-0.6', 2, 1.4, 3.6).pan('«They leapt across»', 2, 1.5, 3)
    b.mood({ red: 1 }, 0, undefined, 0.1)
    stone(b, { out: '«back from stone»-0.4', takes: 1.8 })
    b.who('qar', { x: 3.1, do: [[-9, 'dead']], face: -1, clean: false })
    b.who('keeper', { x: 4.6, enter: false, go: [[0, 0.4, 3]], face: -1, turns: [], do: [['«the power of»', 'cast'], ['«Samuel examined»', 'stand']] })
    b.set((c, t) => { const k = Math.min(1, Math.max(0, (t - b.T('«the power of»')) / 2)); for (let i = 0; i < 9; i++) { const a = i * 0.7 + t * 0.3; c.save(); c.translate(Math.cos(a) * 32, -40 + 26 * Math.sin(a * 1.4)); blossom(c, 8, k, 1, i); c.restore() } }, -0.7, { w: 110, h: 90, on: 'blaze', z: 0.5, live: true, fps: 30, in: '«the power of»', out: '«Samuel examined»-1', dark: 1.2 })
    b.who('odd_later', { x: -0.7, face: 1, from: '«back from stone»-0.6', enter: 1.8, nod: [[-1, 0.4, 0.01], ['«back from stone»+1.6', 0]] })
    b.party({ marigold: { x: -1.6, gap: 0.8 }, chamel: -3.1, samuel: { x: -2.4, go: [['«Samuel examined»-2', 2.2, 4]], do: [['«Samuel examined»+1', 'tend'], ['«They leapt across»', 'blown'], ['«They leapt across»+1.4', 'stand']], nod: [['«little something to»', 0.35]] } }, { later: true })
    ;[0, 1].forEach((n) => { const jump = b.ramp([[`«They leapt across»+${(n * 0.5 - 0.1).toFixed(1)}`.replace('+-', '-'), 1, 0.9]]); b.set((c, t) => jackal(c, t * 0.4, { leap: Math.sin(Math.PI * jump(t)) }), 4 + n * 0.7, { w: 130, h: 90, size: 0.85, on: 'act', z: -0.5, dark: 0.7, live: true, flip: true, in: '«did not care»-0.8', out: `«They leapt across»+${(0.6 + n * 0.5).toFixed(1)}`, takes: 0.4, move: (s, t) => [(-1.8 - n * 0.7) * jump(t), 0.9 * Math.sin(Math.PI * Math.min(1, jump(t))) + 0.6 * jump(t), 1 - 0.75 * jump(t)] }) })
  })
  // Much to discuss
  beat('«rested a few»-0.8', (b) => {
    woods(b, [[-4.2, 66, 170, 0.9], [4.4, 69, 180, 0.9]])
    b.shot(0, 1.4, 4).pan('«wants the archspire»-0.6', 0.6, 1.5, 3.4).pan('«Marigold does not»-0.4', -0.5, 1.3, 3).pan('«The others»', 0, 1.5, 4.2).pan('«I wont tell»-0.4', 0, 1.8, 4.8)
    b.mood({ night: 0.55, dim: 0.1 }).moon(3.2, 3.5, 0.34)
    b.fire(0, 0.05, 0.6, 0.9).light(0, 0.6, 1.4, 0.34)
    spires(b, 2, { xs: [0.4], size: 1.4, in: '«wants the archspire»-0.8', out: '«The others»' })
    b.party({ odd: { x: 1.4, face: -1, do: [['«wants the archspire»-0.6', 'talk', { speed: 0.9 }], ['«Marigold does not»-0.4', 'fold']] }, samuel: { x: -2.1, as: 'kneel', nod: 0.3 }, marigold: { x: -1.2, do: [['«Marigold does not»-0.2', 'no']], gap: 0.7 }, chamel: { x: 2.4, face: -1, nod: 0.15 } }, { later: true })
  })
  // Such a small sound
  beat('«wanting different things»-1.6', (b) => {
    b.shot(0, 1.6, 4.2).pan('«such a small»-0.6', 0, 0.8, 2.6).pan('«with that between»-0.6', 0, 1.8, 5)
    b.mood({ dim: 0.26 })
    const wide = b.ramp([['«such a small»', 0.35, 2], ['«when a crack»', 1, 3], ['«when the cracks»', 1, 3]])
    b.set((c, t) => { const k = wide(t); if (k <= 0) return; c.fillStyle = '#110905'; c.beginPath(); const p = Array.from({ length: 15 }, (_, i) => [(hash(i) - 0.5) * 9, -78 + i * 6.4]); const n = Math.ceil(15 * Math.min(1, k * 1.8)); for (let i = 15 - n; i < 15; i++) c.lineTo(p[i][0] - (0.5 + 5 * k * (i / 15)), p[i][1]); for (let i = 14; i >= 15 - n; i--) c.lineTo(p[i][0] + (0.5 + 5 * k * (i / 15)), p[i][1]); c.fill() }, 0, { y: 0, w: 60, h: 90, below: 16, on: 'act', z: 0.9, live: true, size: 1 })
    const away = (x) => ({ go: [['«with that between»', x, 4]] })
    b.party({ odd: { x: 1.1, face: 1, ...away(2.4) }, samuel: { x: -1.6, face: -1, turns: [['«with that between»-0.4', 1]] }, marigold: { x: -0.9, face: -1, turns: [['«with that between»-0.4', 1]] }, chamel: { x: 2.1, face: 1, ...away(3.3) } }, { later: true, nod: 0.12 })
  })
})
