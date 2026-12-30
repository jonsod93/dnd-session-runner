import { camel } from '../scenes/beasts'
import { altar, crystal, rubble, sandstorm, wagon } from '../scenes/places'
import { crates, ship } from '../scenes/props'
import { cliffs, columns, hollow, minarets, sands, tents } from './sets'
import { follows } from './story'

export const build = follows('15-solans-caravan', ({ beat }) => {
  beat('«out into the dunes»-1', (b) => {
    sands(b, 3)
    b.shot(0, 1.8, 4.8).pan('«a sandstorm»', 0, 1.6, 4.2).pan('«a little something»-0.6', 0.6, 1.3, 3.6)
    b.mood({ warm: 0.5 }).mood({ dim: 0.4, back: 1.6 }, '«a sandstorm»-0.6', '«a little something»')
    b.wind(1, '«a sandstorm»-0.6', '«a little something»-0.4')
    const lean = { bow: [['«a sandstorm»', 0.45], ['«a little something»-0.6', 0]], nod: [['«a sandstorm»', 0.2], ['«a little something»-0.6', 0]] }
    b.party({ odd: { x: 0.2, ...lean }, samuel: { x: -0.8, ...lean, go: [['«a crate stamped»-1.6', 0.7, 1.6]], do: [['«a crate stamped»+0.4', 'tend'], ['«miners from home»+1', 'stand']] }, marigold: { x: -0.3, ...lean }, chamel: { x: -1.8, ...lean } }, { later: true, walk: 1, takes: 3.6 })
    b.set((c, t) => sandstorm(c, 340, 180, t, 1), 0, { w: 420, h: 220, size: 1.1, on: 'mid', z: -2, live: true, fps: 30, res: 1, glows: true, in: '«a sandstorm»-0.8', out: '«a little something»-1.4', takes: 1.4 })
    b.set((c) => { c.rotate(-0.12); crates(c, 2) }, 1.75, { w: 80, h: 70, size: 0.95, on: 'act', z: -0.3, in: '«a little something»-0.6' })
  })
  // Missing one son
  beat('«Then came the»', (b) => {
    sands(b, 6)
    tents(b, [[-3.6, 110, 78]])
    b.set((c) => wagon(c, 1), 3, { w: 140, h: 90, size: 1.35, on: 'act', z: -2, dark: 0.75 })
    b.set((c) => camel(c, 1, 0), 4.8, { w: 130, h: 90, size: 1.2, on: 'act', z: -2.4, dark: 0.7, flip: true })
    b.shot(0.2, 1.6, 4.4).pan('«missing one son»-0.6', 0.7, 1.5, 3.2)
    b.who('solan', { x: 1.2, face: -1, do: [[1.4, 'hold'], [5, 'stand'], ['«missing one son»', 'no'], ['«missing one son»+2.6', 'stand']], nod: [['«missing one son»+1.6', 0.35]] })
    b.party({ odd: -0.6, samuel: -1.5, marigold: -1.1, chamel: -2.3 }, { later: true })
  })
  beat('«The same storm»', (b) => {
    sands(b, 3)
    b.shot(-0.4, 1.6, 4.4).pan('«wandered into it»-1.4', 0.8, 1.4, 3.6)
    b.mood({ dim: 0.1 }).mood({ dim: 0.3 }, '«been invited»-0.6')
    cliffs(b, [[1.2, 210, 112, 5]], { size: 1.15 })
    b.set((c) => { c.fillStyle = '#110905'; c.beginPath(); c.moveTo(-25, 0); c.lineTo(-20, -58); c.lineTo(20, -58); c.lineTo(25, 0); c.fill() }, 1.2, { w: 60, h: 64, size: 1.1, on: 'act', z: -2.4, dark: 0.9 })
    b.light(1.2, 0.7, 0.5, 0.6, '«been invited»-0.6')
    b.who('boy', { x: -2.8, go: [['«young diego»-0.8', 0.3, 5], ['«wandered into it»-0.4', 1.2, 1.8]], turns: [], nod: [['«young diego»+3', -0.1]], back: [['«wandered into it»+0.4', 0.9]], to: '«wandered into it»+2', leave: 1 })
  })
  // So thoroughly forgotten
  const tomb = (b, stones = () => 1) => {
    hollow(b, 31, { w: 420, h: 190 })
    columns(b, [-4.2, -2.9, 4.4], { broken: [1] })
    b.set((c) => altar(c, 92), 1.2, { w: 130, h: 60, size: 1, on: 'act', z: -1, dark: 0.9 })
    ;[[-0.4, 46, 0], [0.5, 62, 1], [2, 64, 2], [2.9, 48, 3]].forEach(([x, h, n]) => { b.set((c) => crystal(c, h, 1, n, 0), x, { w: h * 1.2, h: h * 1.1, on: 'act', z: n % 2 ? -1.6 : 0.4, dark: 0.85, k: (s, t) => stones(t) }); b.light((s, t) => { const u = (s * 0.35 + n * 0.25) % 1; return [1.3 + (x - 1.3) * u, 1.2 + (h / 60 - 0.5) * u] }, 0, 0.13, 0.7 * stones(b.from + 3)) })
  }
  beat('«So down went»', (b) => {
    tomb(b)
    b.shot(-1, 1.7, 4.4).pan('«There lay the»-0.6', 1.2, 1.4, 3.2).pan('«waited»-1', 1.6, 1.8, 4.2)
    b.who('boy', { x: 1.6, y: 1, do: [[-9, 'lie']], face: 1, clean: false, z: -0.4 })
    b.who('forgotten_king', { x: 3.3, face: -1, from: '«waited»-1.2', enter: 2.4, raised: [['«someone elses body»-1', 0.7, 2]] })
    b.party({ odd: -0.9, samuel: -1.9, marigold: -1.4, chamel: -2.7 }, { later: true, walk: 1, takes: 5 })
  })
  beat('«They broke the»', (b) => {
    const whole = b.ramp([[0, 1, 0.01], ['«shattered the»', 0, 0.8]])
    tomb(b, whole)
    b.shot(0.9, 1.7, 4.4)
    b.party({ odd: { x: -0.6, go: [[0, 0.1, 0.8]], do: [['«shattered the»-0.8', 'strike'], ['«pulled diego»', 'hold']], strikes: [['«shattered the»-0.8', 1.6]], armed: [0, '«pulled diego»-0.2'] }, samuel: { x: -1.7, do: [['«shattered the»-0.4', 'shoot']] }, marigold: -1.2, chamel: -2.6 }, { later: true, as: 'guard' })
    b.who('boy', { x: 1.6, y: [[-1, 1, 0.01], ['«pulled diego»', 0, 1]], go: [['«pulled diego»', 0.6, 1.2]], do: [[-9, 'lie'], ['«pulled diego»-0.2', 'rise', { speed: 1.2 }]], face: 1, clean: false, z: -0.4 })
    b.who('forgotten_king', { x: 3.3, face: -1, to: '«pulled diego»+0.6', leave: 1.8, do: [['«shattered the»+0.2', 'blown']] })
    b.set((c, t) => rubble(c, 190, 90, t, 3, 0.7), 1.3, { w: 210, h: 100, on: 'act', z: 0.8, live: true, in: '«shattered the»', out: '«shattered the»+1.6', takes: 0.3 })
    b.hit('«shattered the»+0.1', 1, 1, 12)
  }, { forms: 0.7 })
  beat('«very grateful and»-0.8', (b) => {
    sands(b, 6)
    tents(b, [[-3.4, 110, 78]])
    b.shot(0.3, 1.6, 4.2).pan('«He paid in»-0.4', 0.6, 1.3, 3.2)
    b.mood({ warm: 0.4 })
    b.who('solan', { x: 1.6, face: -1, do: [[0.8, 'kneel'], ['«grateful princes»', 'stand'], ['«He paid in»', 'hold'], ['«lightbender fur»', 'stand']] })
    b.who('boy', { x: 1, face: 1, turns: [['«grateful princes»+1', -1]], z: 0.3 })
    b.party({ odd: -0.6, samuel: -1.5, marigold: { x: -0.1, gap: 0.8 }, chamel: -2.3 }, { later: true })
    b.set((c) => { c.fillStyle = '#110905'; c.fillRect(-20, -17, 40, 17); c.beginPath(); c.moveTo(-20, -19); c.lineTo(-23, -34); c.quadraticCurveTo(0, -44, 22, -36); c.lineTo(20, -19); c.fill() }, 0.55, { w: 60, h: 50, on: 'act', z: 0.7, in: '«He paid in»-0.4' })
    b.light(0.55, 0.62, 0.45, 0.8, '«He paid in»-0.2')
  })
  // For once, nothing went wrong
  beat('«And then for»', (b) => {
    b.set((c) => { c.fillStyle = '#5d482f'; for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(i * 210 - 640, 6); c.quadraticCurveTo(i * 210 - 500, -30, i * 210 - 440, -52); c.quadraticCurveTo(i * 210 - 400, -20, i * 210 - 300, 6); c.fill() } }, 0, { w: 1240, h: 60, size: 1.2, move: (s) => [6 - s * 0.22, 0] })
    b.shot(0, 2.2, 5.6).pan('«silk catching»', 0, 2.6, 6.2, 6).pan('«lay back as»', -0.4, 2, 4.2, 5)
    b.mood({ warm: 0.7, dim: -0.06 })
    b.light(-3.2, 5, 1.2, 0.5)
    b.wind(0.7)
    const rock = (s) => 0.016 * Math.sin(s * 0.8)
    b.set((c, t) => { ship(c, t * 0.5, { furled: 1 - Math.min(1, Math.max(0.1, (t - b.from) / 6)) }); c.fillStyle = '#110905'; c.beginPath(); c.moveTo(-86, 12); c.quadraticCurveTo(0, 22, 98, 10); c.quadraticCurveTo(0, 30, -86, 12); c.fill() }, 0.2, { size: 1.4, w: 260, h: 230, below: 40, on: 'act', z: -1.2, live: true, fps: 20, res: 2, y: 0.5, turn: rock })
    b.set((c) => ship(c, 1, {}), 4.2, { size: 0.55, w: 260, h: 230, below: 40, on: 'mid', y: 0.2, move: (s) => [-s * 0.05, 0], dark: 1.5 })
    const y = 1.58
    b.party({ odd: { x: -1.9, do: [['«lay back as»-1', 'sit']], face: 1 }, samuel: { x: -0.7, nod: [['«lay back as»', -0.15]] }, marigold: { x: -0.2 }, chamel: { x: 0.9, playing: [['«silk catching»']] } }, { later: true, y, z: -0.4, alone: true })
    b.who('solan', { x: 2.7, y, z: -0.4, face: 1, nod: -0.05 })
    b.set((c, t) => { c.fillStyle = '#110905'; c.beginPath(); c.moveTo(-330, 60); for (let i = 0; i <= 33; i++) c.lineTo(-330 + i * 20, 4 + 5 * Math.sin(i * 0.7 + t * 1.6)); c.lineTo(330, 60); c.fill() }, 0, { w: 680, h: 12, below: 50, on: 'act', z: 0.9, live: true, fps: 30, res: 1.6 })
    cliffs(b, [[5.4, 260, 190, 12]], { in: '«Ahead rose»-0.6', takes: 3, on: 'far' })
    minarets(b, [[5, 30, 60, 2]], { in: '«Ahead rose»', takes: 3, y: 2.6 })
  })
})
