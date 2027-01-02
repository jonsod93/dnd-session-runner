import { guardOfZengar, priestessOfZengar } from './creatures'
import { altar, rubble } from '../scenes/places'
import { swordBridge } from './beasts'
import { thing } from './things'
import { cliffs, columns, greens, hollow, place } from './sets'
import { follows } from './story'
import { glaiveBeast, glaiveEye, glaiveTail, zengar } from './traced'

const ALTAR = 1.03 // how high it is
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
    b.who('corben', { x: 1.2, face: -1, do: [[0.8, 'call'], [3, 'stand']], turns: [['«they fled»-0.4', 1]], go: [['«they fled»-0.2', 6, 2.2, 'run']] })
    // Slowly at first, and after them as soon as they run
    const comes = (t) => { const s = Math.max(0, t - b.T('«it came»') + 1.4); return Math.min(3.9, 0.85 * Math.min(s, 2.5) + 1.7 * Math.max(0, s - 2.5)) }
    b.eye((s, t) => { const [x, y] = glaiveEye(t, { gait: t * 6.4, size: 1.15 }); return [-7.4 + comes(t) + x, y] }, 0.12, 0.7, '«it came»-1')
    b.set((c, t) => glaiveBeast(c, t, { gait: t * 6.4 }), -7.4, { w: 200, h: 134, below: 16, size: 1.15, on: 'act', z: -0.6, live: true, hand: 0, glows: true, res: 3, in: '«it came»-1.6', move: (s, t) => [comes(t), 0] })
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
    ;[[-0.4, 0, 1, 12.5], [0, 0, 5, 11.5], [0.39, 0, 0, 13], [0.79, 0, 11, 11.5], [1.17, 0, 9, 12.5], [-0.2, 0.33, 2, 12.5], [0.2, 0.34, 14, 13], [0.6, 0.35, 3, 13], [0.99, 0.33, 12, 12.5], [0.01, 0.69, 8, 11.5], [0.41, 0.7, 7, 13], [0.82, 0.69, 10, 13]].forEach(([x, up, kind, high], i) => place(b, `skull.${kind}`, x, high, { y: ALTAR + up, res: 14, on: 'act', z: -1.4 + 0.02 * i, in: `«altars piled»+${(i * 0.17 - 0.5).toFixed(1).replace(/^(?=\d)/, '')}`.replace('+-', '-') }))
    const land = (n) => ({ y: [[0, 5, 0.01], [0.15 + n * 0.2, 0, 1]], do: [[-9, 'float'], [0.55 + n * 0.2, 'kneel', { blend: 0.35 }], [3.4 + n * 0.3, 'stand']] })
    b.party({ odd: { x: -1.2, ...land(0) }, samuel: { x: -2.2, ...land(1) }, marigold: { x: -1.7, ...land(2) }, chamel: { x: -2.9, ...land(3) } }, { enter: false, foot: undefined })
    // She turns to the altar, and the other one keeps an eye on everything else
    const prays = b.ramp([['«beloved spirit»-0.6', 1, 1.8]])
    b.set((c, t) => priestessOfZengar(c, t, { lifts: prays(t) }), 2.35, { w: 56, h: 64, below: 3, hand: 0, res: 9, on: 'act', z: -0.3, live: true, fps: 30, flip: true, in: '«and faithful»-0.6', takes: 1.2 })
    b.set((c, t) => guardOfZengar(c, t), 3.75, { w: 62, h: 74, below: 3, hand: 0, res: 8, on: 'act', z: -0.5, live: true, fps: 30, in: '«and faithful»+2.1', takes: 1.2 })
  }, { forms: 1 })
  // The spirit in the flesh
  beat('«wish to disturb anyone»-1.2', (b) => {
    temple(b, { altar: false })
    b.shot(-0.8, 1.6, 4.2).pan('«waited a great»-2', 1.1, 2.2, 5.2)
    b.party({ odd: { x: -0.6, go: [['«led deeper»', 0.2, 2]] }, samuel: { x: -1.7, go: [['«led deeper»+0.2', -0.9, 2]] }, marigold: { x: -1.2, go: [['«led deeper»+0.3', -0.4, 2]] }, chamel: { x: -2.5, go: [['«led deeper»+0.4', -1.8, 2]] } }, { walk: 1, takes: 3.2 })
    const rears = b.ramp([['«waited a great»-0.4', 1, 3]])
    b.set((c, t) => zengar(c, t, { rise: rears(t) }), 3.4, { w: 210, h: 140, size: 1.02, on: 'act', z: -0.6, live: true, fps: 40, hand: 0, glows: true, res: 4, in: '«waited a great»-0.9', takes: 1.4 })
  })
  beat('«So they killed it»', (b) => {
    temple(b, { altar: false })
    b.mood({ dim: 0.34 })
    b.shot(1.1, 2.1, 5).pan('«Spirits have a way»', 1.4, 2.2, 4.6)
    const dies = b.ramp([[1.2, 1, 1.8]])
    b.set((c, t) => zengar(c, t, { rise: 1 - 0.85 * dies(t), strike: Math.max(0, Math.sin(Math.min(1, (t - b.from) / 1.1) * Math.PI)) * (1 - dies(t)) }), 3.4, { w: 250, h: 142, size: 1.02, on: 'act', z: -0.6, live: true, hand: 0, glows: true, res: 4, out: '«Spirits have a way»', takes: 2.4 })
    b.party({ odd: { x: 0.4, go: [[0.2, 1.3, 0.8]], do: [[0.8, 'strike'], [3, 'stand']], strikes: [[0.8, 1.8]] }, samuel: { x: -0.7, do: [[0.4, 'shoot'], [2.6, 'stand']] }, marigold: -0.2, chamel: { x: -1.6, do: [[2.6, 'stand']] } }, { as: 'guard', armed: [0, 3.4] })
    b.hit(1.9, 2.2, 1.6, 12)
    b.smoke(2.6, 0.3, { size: 1.5, begin: '«Spirits have a way»-0.6', k: 0.9 })
  }, { forms: 0.7 })
  // Just lying there
  beat('«There was also»', (b) => {
    temple(b)
    b.shot(0, 1.6, 4.2).pan('«one might ask»-1', 0.1, 1.35, 3).pan('«came down around»-0.8', 0, 1.9, 4.8, 1.4)
    const mine = b.ramp([['«He took it»+0.2', 1, 1.4]])
    b.light((s, t) => [0.2 - 0.25 * mine(t), 1.42 + 0.35 * mine(t)], 0, 0.42, 0.85, 0.5)
    b.set((c) => thing(c, 'helm', 50), 0.2, { y: 1.13, w: 48, h: 54, size: 0.4, on: 'act', z: -1, hand: 0, res: 6, move: (s, t) => [-0.25 * mine(t), 0.35 * mine(t)] })
    b.party({ odd: -1.8, samuel: { x: -1.2, go: [['«one might ask»-2', -0.45, 2.6]], do: [['«He took it»-0.4', 'hold'], ['«came down around»+0.4', 'stand']] }, marigold: { x: -2.4, nod: [['«Samuel did not»', 0.1]] }, chamel: -3 })
    falling(b, '«came down around»-0.2')
    b.hit('«came down around»', 0, 2, 12)
  })
  // No final song
  beat('«Somewhere in all»', (b) => {
    b.shot(0.3, 1, 3).pan('«carry those little»-0.6', 0.4, 1.7, 4).pan('«Now came the second»+0.4', 0.25, 0.98, 2.35, 3).pan('«came back»+0.6', 0.4, 1.62, 4, 2.6)
    b.mood({ dim: 0.24 }, 0, '«came back»-0.6')
    // Daylight spreads from the stone, just as it did over the girl
    b.dark('«Chamel died»+0.2', '«came back»-0.8', 0.4, 0.9)
    b.light(0.4, 0.95, 1.3, 0.3, '«came back»-0.9', '«came back»+3.4', 1)
    b.grass(5, 0.32)
    b.who('chamel', { x: 0.3, do: [[-9, 'stand'], ['«Chamel died»-0.5', 'fall', { speed: 0.55 }], ['«came back»-0.5', 'rise', { speed: 0.4 }]], face: -1, clean: false, to: '«a bridge»-0.6' })
    b.party({ odd: { x: 2.1, face: -1, nod: [['«Just gone»', 0.4]], back: [['«Now came the second»', 0.75, 1.6], ['«came back»+1', 0, 1.8]] }, samuel: { x: -1.5, nod: [['«Just gone»+0.6', 0.3]], go: [['«carry those little»+1', -0.85, 1.6]], do: [['«carry those little»+2.8', 'tend', { speed: 0.1 }], ['«came back»+4.4', 'stand']] }, marigold: { x: -2.1, nod: [['«Just gone»+0.8', 0.3]], back: [['«Now came the second»', 0.75, 1.6], ['«came back»+1', 0, 1.8]] } }, { alone: true, to: '«a bridge»-0.6' })
    b.stones(1, 0.4, { in: '«carry those little»-0.4', when: '«Now came the second»', wakes: '«came back»', out: '«a bridge»-1' })
  })
  // What he saw
  beat('«a bridge»-0.4', (b) => {
    b.shot(-1.2, 1.5, 4.4).pan(0.2, 1, 1.75, 5, 5)
    b.mood({ dim: -0.12 })
    // Everything that the dead once carried
    b.set((c) => swordBridge(c, 290), 0, { y: 0.1, w: 400, h: 70, below: 40, size: 1.1, on: 'act', z: -2, hand: 0, res: 4 })
    b.light(3.2, 2, 2.4, 0.7, 0.2)
  })
  beat('«Out of the temple»', (b) => {
    greens(b, 18)
    cliffs(b, [[-3.1, 9, 128]], { dark: 0.95 })
    b.shot(-0.6, 1.6, 4.4).pan('«there stood corben»-0.6', 0.6, 1.5, 3.8)
    b.who('corben', { x: 1.9, face: -1, from: '«a happy ending»-6', do: [['«terribly pleased»-0.6', 'talk'], ['«a happy ending»', 'stand']] })
    b.party({ odd: { x: -0.2, nod: [[0, 0.2], [4, 0]] }, samuel: -1.3, marigold: -0.8, chamel: -2 }, { walk: 1, takes: 4.4 })
  })
  // A tail, straight through
  beat('«went straight through»-1', (b) => {
    greens(b, 18)
    b.shot(0.9, 1.6, 4.1).pan(2.9, 1.7, 1.6, 4.1, 2)
    b.mood({ dim: 0.3 })
    const hit = b.ramp([[0.9, 1, 0.22], [2.7, 0, 2.6]])
    // Stuck on it, and gone the way it came
    const pulled = (t) => (t - b.from < 2.7 ? 0 : 1 - hit(t))
    b.who('corben', { x: 1.6, face: -1, do: [[0.95, 'hit']], tilt: (t) => -0.5 * Math.min(1, 5 * pulled(t)), bow: [[1, -0.25, 0.3], [2.7, 0.3, 0.5]], limp: [[1.4, 0.7, 0.8]], shift: (t) => (148 / 31) * pulled(t), y: (s) => 0.22 * Math.sin(Math.PI * Math.min(1, pulled(s + b.from) * 1.6) * 0.5), to: 4.9, leave: 0.4 })
    b.set((c, t) => { const k = hit(t); if (k > 0.02) glaiveTail(c, k) }, 1.6, { w: 360, h: 124, below: 30, on: 'act', z: 0.6, live: true, hand: 0, glows: true, res: 3 })
    b.eye((s, t) => { const [x, y] = glaiveEye(t * 0.6, { size: 1.15, flip: true }); return [6.1 + x, y] }, 0.12, 0.7, 0.6)
    b.set((c, t) => glaiveBeast(c, t * 0.6, { tail: hit(t) }), 6.1, { w: 200, h: 134, below: 16, size: 1.15, on: 'act', z: -0.3, live: true, fps: 30, flip: true, hand: 0, glows: true, res: 3, in: 0.3, takes: 0.5 })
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
