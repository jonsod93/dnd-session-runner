import { altar, rubble, sandstorm } from '../scenes/places'
import { stones } from './art'
import { orumai } from './creatures'
import { cliffs, columns, dunefarer, hollow, minarets, place, sands, tents } from './sets'
import { PLATFORM } from './skimmers'
import { follows } from './story'

export const build = follows('15-solans-caravan', ({ beat }) => {
  beat('«out into the dunes»-1', (b) => {
    sands(b, 3)
    b.shot(0, 1.8, 4.8).pan('«a sandstorm»', 0, 1.6, 4.2).pan('«a little something»-0.6', 0.6, 1.3, 3.6)
    b.mood({ warm: 0.5 }).mood({ dim: 0.4, back: 1.6 }, '«a sandstorm»-0.6', '«a little something»')
    b.wind(1, '«a sandstorm»-0.6', '«a little something»-0.4')
    const lean = { bow: [['«a sandstorm»', 0.45], ['«a little something»-0.6', 0]], nod: [['«a sandstorm»', 0.2], ['«a little something»-0.6', 0]] }
    b.party({ odd: { x: -0.4, ...lean }, samuel: { x: 0.2, ...lean, go: [['«a crate stamped»-1.6', 0.7, 1.6]], do: [['«a crate stamped»+0.4', 'tend'], ['«miners from home»+1', 'stand']] }, marigold: { x: -1, ...lean }, chamel: { x: -1.8, ...lean } }, { later: true, walk: 1, takes: 3.6 })
    b.set((c, t) => sandstorm(c, 340, 180, t, 1), 0, { w: 420, h: 220, size: 1.1, on: 'mid', z: -2, live: true, fps: 30, res: 1, glows: true, in: '«a sandstorm»-0.8', out: '«a little something»-1.4', takes: 1.4 })
    place(b, 'crates', 1.75, 36, { on: 'act', z: -0.3, res: 6, in: '«a little something»-0.6' })
  })
  // Missing one son
  beat('«Then came the»', (b) => {
    sands(b, 6)
    tents(b, [[-3.6, 110, 78]])
    dunefarer(b, 5, { sail: 0, goes: false, lizards: [[3.35, 0.6]], z: -2.2, dark: 0.6 })
    b.shot(0.2, 1.6, 4.4).pan('«missing one son»-0.6', 0.7, 1.5, 3.2)
    b.who('solan', { x: 1.2, face: -1, do: [[1.4, 'hold'], [5, 'stand'], ['«missing one son»', 'no'], ['«missing one son»+2.6', 'stand']], nod: [['«missing one son»+1.6', 0.35]] })
    b.party({ odd: -0.6, samuel: -1.5, marigold: -1.1, chamel: -2.3 }, { later: true })
  })
  beat('«The same storm»', (b) => {
    sands(b, 3)
    b.shot(-0.4, 1.6, 4.4).pan('«wandered into it»-1.4', 0.8, 1.4, 3.6)
    b.mood({ dim: 0.1 }).mood({ dim: 0.3 }, '«been invited»-0.6')
    cliffs(b, [[1.2, 210, 112, 5]], { size: 1.15 })
    b.set((c) => stones(c, [[-25, 1], [-20, -58], [20, -58], [25, 1]], { row: 7, seed: 3 }), 1.2, { hand: 0, w: 60, h: 64, size: 1.1, on: 'act', z: -2.4, dark: 0.9 })
    b.light(1.2, 0.7, 0.5, 0.6, '«been invited»-0.6')
    b.who('boy', { x: -2.8, go: [['«young diego»-0.8', 0.3, 5], ['«wandered into it»-0.4', 1.2, 1.8]], turns: [], nod: [['«young diego»+3', -0.1]], back: [['«wandered into it»+0.4', 0.9]], to: '«wandered into it»+2', leave: 1 })
  })
  // So thoroughly forgotten
  const tomb = (b, stones = () => 1, over = 2) => {
    hollow(b, 31, { w: 420, h: 190 })
    columns(b, [-4.2, -2.9, 4.4], { kind: 1, broken: [1] })
    b.set((c) => altar(c, 92), 1.2, { w: 130, h: 60, size: 1, on: 'act', z: -1, dark: 0.9 })
    for (const [x, high] of [[-1.9, 66], [5.2, 84]]) place(b, 'crystal.1', x, high, { z: -5, dark: 0.85 })
    // They hover around him, one of them right above, and drink: [x, y, how high, which]
    ;[[1.42, 1.72, 40, over], [0.12, 1.06, 32, 10], [2.2, 2.02, 27, 6]].forEach(([x, y, high, kind], n) => {
      place(b, `crystal.${kind}`, x, high, { y, on: 'act', z: -1.2, res: 9, k: (s, t) => stones(t), move: (s) => [0, 0.045 * Math.sin(s * 1.1 + n * 2)] })
      b.light((s) => { const u = (s * 0.35 + n * 0.3) % 1; return [1.5 + (x - 1.5) * u, 1.25 + (y + high / 62 - 1.25) * u] }, 0, 0.13, 0.7 * stones(b.from + 3))
    })
  }
  // Orumai, who has waited long enough
  const king = (b, reach, how) => b.set((c, t) => orumai(c, t, { reach: reach(t) }), 3.35, { w: 72, h: 90, below: 8, hand: 0, res: 8, on: 'act', z: -0.7, live: true, fps: 30, ...how })
  beat('«So down went»', (b) => {
    tomb(b)
    b.shot(-1, 1.7, 4.4).pan('«There lay the»-0.6', 1.2, 1.4, 3.2).pan('«waited»-1', 1.6, 1.8, 4.2)
    b.who('boy', { x: 1.6, y: 1, do: [[-9, 'lie']], face: 1, clean: false, z: -0.4 })
    const wants = b.ramp([['«someone elses body»-1', 1, 2]])
    king(b, (t) => wants(t), { in: '«waited»-1.2', takes: 2.4 })
    b.party({ odd: -0.9, samuel: -1.9, marigold: -1.4, chamel: -2.7 }, { later: true, walk: 1, takes: 5 })
  })
  beat('«They broke the»', (b) => {
    const whole = b.ramp([[0, 1, 0.01], ['«shattered the»', 0, 0.8]])
    tomb(b, whole, 8)
    b.shot(0.9, 1.7, 4.4)
    b.party({ odd: { x: -0.6, go: [[0, 0.1, 0.8]], do: [['«shattered the»-0.8', 'strike'], ['«pulled diego»', 'hold']], strikes: [['«shattered the»-0.8', 1.6]], armed: [0, '«pulled diego»-0.2'] }, samuel: { x: -1.7, do: [['«shattered the»-0.4', 'shoot']] }, marigold: -1.2, chamel: -2.6 }, { later: true, as: 'guard' })
    b.who('boy', { x: 1.6, y: [[-1, 1, 0.01], ['«pulled diego»', 0, 1]], go: [['«pulled diego»', 0.6, 1.2]], do: [[-9, 'lie'], ['«pulled diego»-0.2', 'rise', { speed: 1.2 }]], face: 1, clean: false, z: -0.4 })
    const falls = b.ramp([['«shattered the»+0.1', 1, 1.4]])
    king(b, () => 1, { out: '«shattered the»+0.9', takes: 1.8, move: (s, t) => [0.7 * falls(t), 0], turn: (s, t) => -0.3 * falls(t) })
    b.set((c, t) => rubble(c, 190, 90, t, 3, 0.7), 1.3, { w: 210, h: 100, on: 'act', z: 0.8, live: true, in: '«shattered the»', out: '«shattered the»+1.6', takes: 0.3 })
    b.hit('«shattered the»+0.1', 1, 1, 12)
  }, { forms: 0.7 })
  beat('«very grateful and»-0.8', (b) => {
    sands(b, 6)
    tents(b, [[-3.4, 110, 78]])
    b.shot(0.3, 1.6, 4.2).pan('«He paid in»-0.4', 0.6, 1.3, 3.2)
    b.mood({ warm: 0.4 })
    b.who('solan', { x: 1.6, face: -1, do: [[0.8, 'kneel'], ['«grateful princes»', 'stand'], ['«He paid in»', 'hold'], ['«lightbender fur»', 'stand']] })
    b.who('boy', { x: 2.5, face: -1, z: 0.3 })
    b.party({ odd: -0.6, samuel: -1.5, marigold: { x: -0.1, gap: 0.8 }, chamel: -2.3 }, { later: true })
    place(b, 'chest', 0.55, 25, { on: 'act', z: 0.7, res: 10, in: '«He paid in»-0.4' })
    b.light(0.55, 0.62, 0.45, 0.8, '«He paid in»-0.2')
  })
  // For once, nothing went wrong
  beat('«And then for»', (b) => {
    b.set((c) => { c.fillStyle = '#5d482f'; for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(i * 210 - 640, 6); c.quadraticCurveTo(i * 210 - 500, -30, i * 210 - 440, -52); c.quadraticCurveTo(i * 210 - 400, -20, i * 210 - 300, 6); c.fill() } }, 0, { w: 1240, h: 60, size: 1.2, move: (s) => [6 - s * 0.22, 0] })
    b.shot(0.7, 2.7, 7.2).pan('«silk catching»', 0.6, 2.9, 7.4, 6).pan('«lay back as»', -1.9, 2, 4.4, 5)
    b.mood({ warm: 0.7, dim: -0.06 })
    b.light(-3.2, 5, 1.2, 0.5)
    b.wind(0.7)
    const rock = (s) => 0.012 * Math.sin(s * 0.8)
    const set = (t) => Math.min(1, Math.max(0.04, (t - b.from) / 6))
    // The rest of them, further off
    dunefarer(b, 3.4, { size: 0.4, sail: 1, lizards: [[5.35]], y: 1.15, on: 'mid', z: -8, dark: 1.1, seed: 5, move: (s) => [s * 0.05, 0.02 * Math.sin(s * 0.9)] })
    dunefarer(b, -4.6, { size: 0.33, sail: 1, lizards: [[-3]], y: 1.3, on: 'mid', z: -9, dark: 0.9, seed: 9, move: (s) => [s * 0.04, 0.02 * Math.sin(s * 0.7 + 2)] })
    dunefarer(b, -1.5, { sail: set, lizards: [[4.7], [5.5, 1]], turn: rock, dark: 0.6 })
    const y = PLATFORM
    b.party({ odd: { x: -4.05, do: [['«lay back as»-1', 'sit']], face: 1 }, samuel: { x: -3, nod: [['«lay back as»', -0.15]] }, marigold: { x: -1.65 }, chamel: { x: -0.85, playing: [['«silk catching»']] } }, { later: true, y, z: -0.4, alone: true })
    b.who('solan', { x: 0.95, y, z: -0.4, face: 1, nod: -0.05 })
    b.set((c, t) => { c.fillStyle = '#110905'; c.beginPath(); c.moveTo(-330, 60); for (let i = 0; i <= 33; i++) c.lineTo(-330 + i * 20, 4 + 5 * Math.sin(i * 0.7 + t * 1.6)); c.lineTo(330, 60); c.fill() }, 0, { w: 680, h: 12, below: 50, on: 'act', z: 0.9, live: true, fps: 30, res: 1.6 })
    cliffs(b, [[5.4, 260, 190, 12]], { in: '«Ahead rose»-0.6', takes: 3, on: 'far' })
    minarets(b, [[5, 30, 60, 2]], { in: '«Ahead rose»', takes: 3, y: 2.6 })
  })
})
