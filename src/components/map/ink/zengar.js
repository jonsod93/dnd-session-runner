import { quadruped, serpent } from '../scenes/beasts'
import { altar, bridge, rubble } from '../scenes/places'
import { bones, cliffs, columns, greens, hollow } from './sets'
import { follows } from './story'

const falling = (b, begin, until) => b.set((c, t) => rubble(c, 330, 190, t * 0.8, 3, 0.8), 0, { w: 360, h: 200, size: 1.1, on: 'act', z: 0.8, live: true, in: begin, out: until, takes: 0.7 })

export const build = follows('09-the-ruins-of-zengar', ({ beat }) => {
  beat('«The jungle wasted»', (b) => {
    greens(b, 15)
    b.shot(0, 1.7, 4.4).pan('«the glaive»-1.4', -0.4, 1.8, 4.8, 2.4).pan('«holding them up»-0.6', 0.6, 1.4, 4, 1.4)
    const sink = (n) => [[`«holding them up»+${(0.3 + n * 0.1).toFixed(1)}`, -4.5, 1.5]]
    b.party({
      odd: { x: -0.2, go: [['«they fled»', 1.8, 1.8, 'run']], y: sink(0) }, samuel: { x: -1.1, go: [['«they fled»+0.1', 0.9, 1.8, 'run']], y: sink(1) },
      marigold: { x: -0.6, go: [['«they fled»+0.1', 1.4, 1.9, 'run']], y: sink(2), alone: true }, chamel: { x: -1.8, go: [['«they fled»+0.2', 0.2, 1.8, 'run']], y: sink(3) },
    }, { face: 1, foot: [0, 0.04] })
    b.who('corben', { x: 1.2, armed: true, face: -1, do: [[0.8, 'call'], [3, 'stand']], turns: [['«they fled»-0.4', 1]], go: [['«they fled»-0.2', 6, 2.2, 'run']] })
    b.set((c, t) => quadruped(c, t, { kind: 'glaive', gait: t * 7 }), -7, { w: 260, h: 120, size: 1.35, on: 'act', z: -0.6, live: true, in: '«it came»-1.6', move: (s, t) => [Math.min(4.9, Math.max(0, t - b.T('«it came»') + 1.2) * 2.1), 0] })
    b.set((c) => { c.fillStyle = '#110905'; c.beginPath(); c.ellipse(0, 6, 130, 13, 0, 0, 7); c.fill() }, 1, { w: 280, h: 20, below: 24, on: 'act', z: 0.9, in: '«holding them up»-0.3', takes: 0.5 })
  }, { melts: 0.7 })
  // A temple. Why not.
  const temple = (b, how = {}) => {
    hollow(b, 8, { w: 420, h: 200 })
    columns(b, [-3.7, -2.5, 2.6, 3.9], { snake: true, broken: [3] })
    if (how.altar !== false) b.set((c) => altar(c, 74), 0.2, { w: 110, h: 60, size: 1.2, on: 'act', z: -2, dark: 0.8 })
  }
  beat('«Down they went»', (b) => {
    temple(b)
    b.shot(-0.6, 1.4, 4).pan('«Snakes carved in»-0.4', -2.6, 1.9, 3.4).pan('«altars piled»-0.8', 0.2, 1.5, 3.2).pan('«and faithful»-0.4', 0.6, 1.8, 4.8)
    falling(b, 0, 3)
    ;[[-0.25, 1.32], [0.2, 1.32], [0.65, 1.32], [0, 1.78], [0.45, 1.78]].forEach(([x, y], i) => b.set((c) => bones(c, 6.4), x, { y, w: 20, h: 12, below: 12, on: 'act', z: -1.4, in: `«altars piled»+${(i * 0.3 - 0.4).toFixed(1).replace(/^(?=\d)/, '')}`.replace('+-', '-') }))
    const land = (n) => ({ y: [[0, 5, 0.01], [0.15 + n * 0.2, 0, 1]], do: [[-9, 'kneel'], [3.4 + n * 0.3, 'stand']] })
    b.party({ odd: { x: -1.2, ...land(0) }, samuel: { x: -2.2, ...land(1) }, marigold: { x: -1.7, ...land(2) }, chamel: { x: -2.9, ...land(3) } }, { enter: false, foot: undefined })
    b.crowd(['cultist'], [2, 3.2], { from: '«and faithful»-0.6', face: 1, each: (n) => ({ turns: n ? [] : [['«beloved spirit»', -1]] }) })
  }, { forms: 1 })
  // The spirit in the flesh
  beat('«wish to disturb anyone»-1.2', (b) => {
    temple(b, { altar: false })
    b.shot(-0.8, 1.6, 4.2).pan('«waited a great»-2', 0.8, 2.2, 5.2)
    b.party({ odd: { x: -0.6, go: [['«led deeper»', 0.2, 2]] }, samuel: { x: -1.7, go: [['«led deeper»+0.2', -0.9, 2]] }, marigold: { x: -1.2, go: [['«led deeper»+0.3', -0.4, 2]] }, chamel: { x: -2.5, go: [['«led deeper»+0.4', -1.8, 2]] } }, { walk: 1, takes: 3.2 })
    b.set((c, t) => serpent(c, t * 0.5, { hood: true, rise: 1, strike: 0 }), 2.7, { w: 200, h: 190, size: 1.25, on: 'act', z: -0.6, live: true, fps: 24, flip: true, in: '«waited a great»-0.8', takes: 2 })
  })
  beat('«So they killed it»', (b) => {
    temple(b, { altar: false })
    b.mood({ dim: 0.34 })
    b.shot(0.8, 2, 4.9).pan('«Spirits have a way»', 1.4, 2.2, 4.6)
    const dies = b.ramp([[1.2, 1, 1.8]])
    b.set((c, t) => { c.rotate(0.25 * dies(t)); serpent(c, t * 0.6, { hood: true, rise: 1 - 0.8 * dies(t), strike: Math.max(0, Math.sin(Math.min(1, (t - b.from) / 1) * Math.PI)) * (1 - dies(t)) }) }, 2.7, { w: 220, h: 190, size: 1.25, on: 'act', z: -0.6, live: true, flip: true, out: '«Spirits have a way»', takes: 2.4 })
    b.party({ odd: { x: 0.4, go: [[0.2, 1.3, 0.8]], do: [[0.8, 'strike'], [3, 'stand']], strikes: [[0.8, 1.8]] }, samuel: { x: -0.7, do: [[0.4, 'shoot'], [2.6, 'stand']] }, marigold: -0.2, chamel: { x: -1.6, do: [[2.6, 'stand']] } }, { as: 'guard', armed: [0, 3.4] })
    b.hit(1.9, 2.2, 1.6, 12)
    b.smoke(2.6, 0.3, { size: 1.5, begin: '«Spirits have a way»-0.6', k: 0.9 })
  }, { forms: 0.7 })
  // Just lying there
  beat('«There was also»', (b) => {
    temple(b)
    b.shot(0, 1.6, 4.2).pan('«one might ask»-1', 0.1, 1.35, 3).pan('«came down around»-0.8', 0, 1.9, 4.8, 1.4)
    const mine = b.ramp([['«He took it»+0.2', 1, 1.4]])
    b.light((s, t) => [0.2 - 0.25 * mine(t), 1.35 + 0.35 * mine(t)], 0, 0.34, 0.85, 0.5)
    b.set((c) => { c.fillStyle = '#110905'; c.beginPath(); c.moveTo(-8, 0); c.lineTo(-11, -9); c.lineTo(0, -18); c.lineTo(11, -9); c.lineTo(8, 0); c.fill() }, 0.2, { y: 1.18, w: 30, h: 22, size: 0.45, on: 'act', z: -1, move: (s, t) => [-0.25 * mine(t), 0.35 * mine(t)] })
    b.party({ odd: -1.6, samuel: { x: -2.2, go: [['«one might ask»-2', -0.45, 2.6]], do: [['«He took it»-0.4', 'hold'], ['«came down around»+0.4', 'stand']] }, marigold: { x: -1.1, nod: [['«Samuel did not»', 0.1]] }, chamel: -3 })
    falling(b, '«came down around»-0.2')
    b.hit('«came down around»', 0, 2, 12)
  })
  // No final song
  beat('«Somewhere in all»', (b) => {
    b.shot(0.3, 1, 3).pan('«carry those little»-0.6', 0.4, 1.7, 4).pan('«came back»-1.6', 0.4, 1, 2.8)
    b.mood({ dim: 0.24 })
    b.dark('«Chamel died»+0.2', '«came back»-1.4', 0.4, 0.8)
    b.who('chamel', { x: 0.3, do: [[-9, 'stand'], ['«Chamel died»-0.5', 'fall', { speed: 0.55 }], ['«came back»-0.4', 'rise'], ['«came back»+3.4', 'sit']], face: -1, clean: false, to: '«a bridge»-0.6' })
    b.party({ odd: { x: 1.9, face: -1, do: [['«Just gone»-0.4', 'kneel']], nod: [['«Just gone»', 0.45]] }, samuel: { x: -1.3, nod: [['«Just gone»+0.6', 0.4]] }, marigold: { x: -0.7, do: [['«Just gone»+0.4', 'kneel']], nod: [['«Just gone»+0.8', 0.3]] } }, { alone: true, to: '«a bridge»-0.6' })
    b.stones(1, 0.4, { in: '«carry those little»-0.4', when: '«Now came the second»', out: '«a bridge»-1' })
  })
  // What he saw
  beat('«a bridge»-0.4', (b) => {
    b.shot(0, 2.1, 5.2)
    b.mood({ dim: -0.12 })
    b.set((c) => bridge(c, 280), 0, { w: 320, h: 120, size: 1.15, on: 'mid', dark: 1.4 })
    b.light(3.2, 2, 2.4, 0.7, 0.2)
    const over = (s) => { const k = Math.min(1, s / 6); const u = -0.4 + 0.46 * k; return 1.97 * (1 - (u * 2) ** 2) - 0.25 }
    b.who('chamel', { x: -3.4, go: [[0.2, 0.3, 6]], y: over, back: 0.3, z: -1 })
  })
  beat('«Out of the temple»', (b) => {
    greens(b, 18)
    cliffs(b, [[-3.6, 130, 60, 6]], { on: 'act', z: -1, dark: 0.8 })
    b.shot(-0.6, 1.6, 4.4).pan('«there stood corben»-0.6', 0.6, 1.5, 3.8)
    b.who('corben', { x: 1.9, face: -1, from: '«a happy ending»-6', do: [['«terribly pleased»-0.6', 'talk'], ['«a happy ending»', 'stand']] })
    b.party({ odd: { x: -0.2, nod: [[0, 0.2], [4, 0]] }, samuel: -1.3, marigold: -0.8, chamel: -2 }, { walk: 1, takes: 4.4 })
  })
  // A tail, straight through
  beat('«went straight through»-1', (b) => {
    greens(b, 18)
    b.shot(0.8, 1.6, 4, 2)
    b.mood({ dim: 0.3 })
    const hit = b.ramp([[0.9, 1, 0.22], [2.9, 0, 0.5]])
    b.who('corben', { x: 1.6, face: -1, do: [[0.95, 'hit'], [2.9, 'fall']], bow: [[1, -0.25, 0.3]] })
    b.set((c, t) => { const k = hit(t); if (k < 0.02) return; const tip = 120 - 160 * k; c.fillStyle = '#110905'; c.beginPath(); c.moveTo(126, -56); c.quadraticCurveTo((126 + tip) / 2, -66, tip, -38); c.quadraticCurveTo((126 + tip) / 2, -54, 126, -44); c.fill(); for (let i = 1; i < 6; i++) { const u = i / 6; const x = 120 + (tip - 120) * u; c.beginPath(); c.moveTo(x - 3, -54 + u * u * 18); c.lineTo(x + 4, -68 + u * u * 20); c.lineTo(x + 6, -54 + u * u * 18); c.fill() } }, 1.6, { w: 270, h: 90, on: 'act', z: 0.6, live: true })
    b.set((c, t) => quadruped(c, t * 0.4, { kind: 'glaive', gait: 0 }), 5.6, { w: 260, h: 120, size: 1.35, on: 'act', z: -0.3, live: true, fps: 30, flip: true, in: 0.4, takes: 0.5 })
    b.party({ odd: { x: -0.3, do: [[1.2, 'crouch']] }, samuel: -1.3, marigold: -0.8, chamel: { x: -2, do: [[1.3, 'crouch']] } }, { alone: true })
    b.hit(1, 1.5, 1.3, 13)
  }, { forms: 0.5 })
  beat('«They ran and»', (b) => {
    greens(b, 24)
    b.mood({ dim: 0.24, night: 0.25, back: 1.4 })
    b.shot(0, 1.5, 4.4).pan('«somewhere behind them»', 0.2, 1.2, 3.4)
    const hide = (n) => ({ do: [[3.4 + n * 0.2, 'crouch']], nod: [['«not to get attached»', 0.35]] })
    b.party({ odd: { x: -6, go: [[0, 1.2, 3.2, 'run']], ...hide(0) }, samuel: { x: -7, go: [[0, 0.1, 3.4, 'run']], ...hide(1) }, marigold: { x: -6.4, go: [[0, 0.7, 3.4, 'run']] }, chamel: { x: -7.6, go: [[0, -0.8, 3.6, 'run']], ...hide(2) } }, { enter: false, turns: [[4.4, -1]] })
    ;[[-2.8, 1.5], [3.2, 1.9]].forEach(([x, y]) => { for (const e of [-0.09, 0.09]) b.light(x + e, y, 0.06, 0.9, '«somewhere behind them»', undefined, 0.6) })
    b.grass(6, 0.42)
  })
})
