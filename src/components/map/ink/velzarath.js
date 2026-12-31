import { warehouse } from '../scenes/props'
import { ash, columns, moths, place, sea, velzarath, vessel } from './sets'
import { follows } from './story'

const sign = (c) => { c.fillStyle = c.strokeStyle = '#110905'; c.fillRect(-21, -76, 3.4, 76); c.fillRect(-24, -72, 36, 3); c.fillRect(-13, -64, 27, 26); c.globalCompositeOperation = 'destination-out'; c.lineWidth = 1.9; c.beginPath(); c.moveTo(-5, -60); c.lineTo(-5, -43); c.moveTo(-9, -56); c.lineTo(-1, -56); c.moveTo(-11, -48); c.quadraticCurveTo(-5, -40, 1, -48); c.stroke(); c.beginPath(); c.moveTo(8, -57); c.quadraticCurveTo(4, -49, 8, -47); c.quadraticCurveTo(12, -49, 8, -57); c.fill(); c.globalCompositeOperation = 'source-over' }

export const build = follows('18-velzarath', ({ beat }) => {
  beat('«The land of»-0.6', (b) => {
    velzarath(b, 0)
    b.shot(0, 2.6, 6.4).pan('«and instead the»-0.4', 0, 1.9, 4.8)
    b.mood({ dim: 0.18, back: 1.2 })
    ash(b)
    b.party({ odd: 0.5, samuel: -0.5, marigold: 0, chamel: -1.4 }, { later: true, walk: 1, takes: 5.4 })
  })
  // The savages had paperwork
  beat('«At the anchor»', (b) => {
    velzarath(b, 1.6, { size: 1.25, y: -0.6, dark: 0.55 })
    b.set(sign, 3.45, { w: 60, h: 80, size: 1.35, on: 'act', z: -1.4 })
    b.shot(0.6, 1.6, 4.2).pan('«a letter waiting»-0.6', 0.8, 1.3, 2.9).pan('«Cargo for her»', 0.7, 1.6, 4)
    b.mood({ dim: 0.14 })
    ash(b, 0.35)
    b.who('shipper', { x: 1.7, face: -1, armed: [0, '«a letter waiting»+2'], do: [['«a letter waiting»-0.4', 'hold'], ['«a short lesson»-0.4', 'talk'], ['«Cargo for her»+3', 'stand']] })
    b.party({ odd: -0.5, samuel: -1.4, marigold: { x: -0.9, go: [['«a letter waiting»-1', 0.6, 1.8]], do: [['«a letter waiting»+1', 'hold'], ['«a short lesson»', 'stand']] }, chamel: -2.2 }, { later: true })
    // The one who was sent before them
    b.who('scout', { x: 2.4, face: 1, back: 0.6, z: -1, from: '«sent someone to»', to: '«had not come»+1', go: [['«sent someone to»+0.6', 5.4, 5]], leave: 1.6 })
  })
  // Everything goes in, and nothing comes out
  beat('«The trail led»', (b) => {
    b.set((c) => warehouse(c, 190, 86), 2.2, { w: 230, h: 150, size: 1.15, dark: 1.3 })
    velzarath(b, -3.4, { on: 'far', size: 0.9 })
    b.shot(0, 1.9, 4.8).pan('«The foreman»-0.4', 0.4, 1.5, 3.4)
    b.mood({ dim: 0.16 })
    ash(b, 0.35)
    ;[0, 1, 2].forEach((n) => b.who(`worker#${n}`, { x: -4.6 - n * 1.5, enter: false, face: 1, light: true, nod: 0.35, gait: 'carry', go: [[0.4, 2.3, 7.4 + n * 1.6, 'carry']], back: [[-1, 0.55, 0.01], [5.8 + n * 1.6, 1, 1.4]], to: `«The foreman»+${n}`, leave: 0.8 }))
    b.who('foreman', { x: 1.5, face: -1, from: '«The foreman»-1.4', do: [['«The foreman»', 'talk'], ['«Some of our»-0.4', 'stand']] })
    b.party({ odd: { x: -0.6, do: [['«Some of our»', 'fold']] }, samuel: { x: -1.5, do: [['«Some of our»+0.6', 'nod']] }, marigold: -1.1, chamel: -2.4 }, { later: true, from: '«everything went in»-2' })
  })
  beat('«By day they»', (b) => {
    columns(b, [0.6, 1.6, 2.6, 3.6])
    b.set((c) => { c.fillStyle = '#5d482f'; c.beginPath(); c.moveTo(-70, 0); c.lineTo(0, -44); c.lineTo(70, 0); c.lineTo(66, 7); c.lineTo(-66, 7); c.fill() }, 2.1, { y: 5, w: 160, h: 60, size: 1 })
    velzarath(b, -3.4, { on: 'far', size: 0.9 })
    b.shot(0, 2, 5).pan('«Every child is»', 0.8, 1.4, 3.6)
    b.mood({ warm: 0.3 })
    b.party({ odd: -0.4, samuel: -1.4, marigold: -0.9, chamel: -2.2 }, { later: true, walk: 1, takes: 4 })
    b.who('keeper', { x: 2, face: -1, do: [['«Every child is»-0.4', 'talk']] })
    b.crowd(['children.0', 'children.1'], [1.1, 0.6], { face: 1, from: '«Every child is»-1' })
  })
  // Waiting in the dark
  const inside = (b) => {
    b.set((c) => warehouse(c, 340, 170), 0, { w: 400, h: 240, size: 1.15, dark: 1.2 })
    ;[[-4.4, 'crates', 58], [-2.9, 'barrels', 38], [3.1, 'crates', 48], [4.6, 'barrels', 44]].forEach(([x, name, high], i) => place(b, name, x, high, { on: 'act', z: -1.4, dark: 0.8, res: 6, flip: i > 1 }))
    b.mood({ night: 0.35, dim: 0.26, back: 1.6 })
  }
  beat('«When night fell»-0.4', (b) => {
    inside(b)
    b.shot(-0.4, 1.7, 4.4).pan('«vampires waiting»-0.4', 0, 1.8, 4.6).pan('«in walked»-0.6', 1.2, 1.8, 4.2)
    b.light(0, 3.2, 1.2, 0.4)
    b.who('scout', { x: 1.6, face: -1, as: 'slump', limp: 0.4, z: -0.6, from: '«they found saela»-0.6' })
    b.who('vampires.0', { x: 1, face: -1, from: '«vampires waiting»-0.2', enter: 0.5, do: [['«Steel and spell»-0.6', 'claw'], ['«in walked»-0.4', 'stand']] })
    b.who('vampires.1', { x: -2.9, face: 1, from: '«vampires waiting»+0.3', enter: 0.5, do: [['«Steel and spell»', 'claw'], ['«in walked»-0.4', 'stand']] })
    b.party({ odd: { x: -0.2, do: [['«vampires waiting»+0.2', 'guard'], ['«Steel and spell»', 'strike'], ['«in walked»-0.4', 'guard']], strikes: [['«Steel and spell»', 1.8]] }, samuel: { x: -1.7, do: [['«vampires waiting»+0.4', 'guard'], ['«Steel and spell»+0.4', 'dash'], ['«in walked»-0.4', 'guard']], turns: [['«vampires waiting»+0.6', -1], ['«in walked»', 1]] }, marigold: { x: -0.7 }, chamel: { x: -1.2, do: [['«vampires waiting»+0.5', 'guard']] } }, { later: true, walk: 1, takes: 3, armed: ['«vampires waiting»+0.2'], alone: true })
    b.who('morines', { x: 5.6, enter: false, from: '«in walked»-1', go: [['«in walked»-0.8', 2.4, 3.4, 'formal']], face: -1, turns: [] })
    b.who('lover', { x: 6.2, enter: false, from: '«in walked»-1', go: [['«in walked»-0.2', 3.3, 3.4, 'formal']], face: -1, turns: [] })
  })
  // The Wraith in Red
  beat('«Then came the red»-0.6', (b) => {
    inside(b)
    b.mood({ red: 1 }, 0, undefined, 0.1)
    b.shot(0.4, 1.9, 4.8).pan('«a little girl»-1', 0.4, 1.2, 2.9).pan('«black eyes»', 0.4, 1, 1.9)
    b.party({ odd: { x: -1.5, do: [[0.6, 'crouch'], ['«a little girl»', 'stand']] }, samuel: -2.4, marigold: -1.9, chamel: -3.1 }, { later: true, alone: true })
    b.who('morines', { x: 2.4, face: -1 })
    b.who('lover', { x: 3.3, face: -1 })
    const k = b.ramp([['«gathered and»', 1, 2.8]])
    moths(b, 0.4, 1.5, { count: 90, wide: 130, size: 5, gather: k, in: 0, out: '«black eyes»', takes: 1.4, move: (s, t) => [0, -0.75 * k(t)] })
    moths(b, 0.4, 1.4, { count: 6, wide: 34, size: 3.4, seed: 5, in: '«black eyes»-0.6' })
    b.who('kestrell', { x: 0.4, face: -1, sheet: 'blaze', from: '«a little girl»-0.8', enter: 1.8, z: 0.4 })
  })
  // Too quick to see
  beat('«She tore the»', (b) => {
    inside(b)
    b.mood({ red: 1 }, 0, undefined, 0.1)
    b.shot(1.2, 1.5, 4, 2).pan('«She wished to»-0.6', 1.4, 1.2, 3.2).pan('«choose ones friends»-0.6', 0.8, 1.3, 3.2)
    moths(b, 0.9, 1.4, { count: 7, wide: 40, size: 3.4, seed: 5 })
    b.who('kestrell', { x: 0.4, face: 1, sheet: 'blaze', go: [[0.2, 1.7, 0.35, 'run']], z: 0.4, do: [['«She wished to»', 'hold'], ['«choose ones friends»-0.4', 'talk'], ['«someone coming to»', 'stand']], turns: [['«choose ones friends»-0.8', -1]] })
    b.who('morines', { x: 2.4, face: -1, do: [[0.5, 'fall', { speed: 1.3 }]], to: '«Then she killed»+2.4', leave: 2 })
    b.who('lover', { x: 3.3, face: -1, do: [[0.9, 'fall', { speed: 1.3 }], ['«Then she killed»', 'crouch', { blend: 1.6 }]], nod: [['«Then she killed»+0.4', -0.2], ['«She wished to»', 0.3]] })
    b.hit(0.5, 2.3, 0.7, 12).hit(0.95, 3.2, 0.7, 12)
    b.set((c, t) => { const s = t - b.from; for (const [at, y] of [[0.45, 0], [0.9, -6]]) { const k = (s - at) / 0.5; if (k > 0 && k < 1) { c.lineWidth = 9 * (1 - k); c.lineCap = 'round'; c.strokeStyle = '#000'; c.beginPath(); c.moveTo(-60, -20 + y); c.quadraticCurveTo(-60 + 60 * Math.min(1, k * 4), 6 + y, -60 + 120 * Math.min(1, k * 4), -14 + y); c.stroke() } } }, 2.7, { w: 150, h: 60, on: 'blaze', z: 0.6, live: true, out: 1.8 })
    b.party({ odd: -1.6, samuel: -2.5, marigold: -2, chamel: -3.2 }, { later: true, alone: true })
  }, { forms: 0.5 })
  beat('«No one dared»', (b) => {
    inside(b)
    b.mood({ red: 1 }, 0, undefined, 0.1)
    b.shot(-0.2, 1.4, 3.8).pan('«and was gone»-0.8', 0.4, 1.8, 4.8, 2)
    b.party({ odd: -1.3, samuel: -2.2, marigold: { x: -1.7 }, chamel: -2.9 }, { later: true, alone: true })
    b.who('kestrell', { x: 0.6, face: -1, sheet: 'blaze', z: 0.4, bow: [['«She welcomed them»+0.2', 0.45], ['«She welcomed them»+2', 0]], to: '«and was gone»-0.8', leave: 0.7 })
    const off = b.ramp([['«and was gone»-0.9', 1, 0.01], ['«and was gone»-0.6', 0, 1.8]])
    moths(b, 0.6, 0.9, { count: 110, wide: 170, size: 5, gather: off, in: '«and was gone»-1.1', out: '«and was gone»+0.8', takes: 0.9 })
    b.who('lover', { x: 3.3, face: -1, as: 'crouch', nod: 0.3 })
  }, { forms: 0.8 })
  // When it gets bored
  beat('«paying attention»-1.4', (b) => {
    b.shot(0, 1.5, 3)
    b.mood({ red: 1, dim: 0.3 }, 0, undefined, 0.1)
    moths(b, 0, 1.5, { count: 1, wide: 14, size: 15, seed: 2 })
  })
  beat('«was delivered»-1', (b) => {
    velzarath(b, -1.2, { size: 0.9, y: -0.15 })
    b.shot(0, 2.5, 6.2).pan('«to darkhaven»-0.6', 0.8, 2.6, 6.6, 5)
    b.mood({ dim: 0.18, back: 1.2 })
    ash(b)
    vessel(b, 3.4, { y: -0.2, dark: 0.6, sail: (t) => Math.min(1, Math.max(0, (t - b.from - 3) / 5)) })
    sea(b, { y: -0.15, x: 4.6, half: 110 })
    b.party({ odd: -0.6, samuel: -1.5, marigold: -1, chamel: -2.3 }, { later: true })
  })
})
