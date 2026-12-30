import { quadruped } from '../scenes/beasts'
import { bookshelf, dragonThrone, huntersMap, tapestry, wagon } from '../scenes/places'
import { sword } from './props'
import { columns, minarets, palms, sands, stands, stool, umbral } from './sets'
import { follows } from './story'

const jackals = (b, list, how = {}) => list.forEach(([x, n, flip = true]) => b.set((c, t) => quadruped(c, t * 0.3 + n, { ghost: true, gait: 0 }), x, { w: 130, h: 80, size: 1.05, on: 'act', z: -0.8 - n * 0.2, dark: 0.7, live: true, fps: 20, flip, ...how }))

export const build = follows('14-zahraan-once-more', ({ beat }) => {
  const palace = (b) => columns(b, [-4.4, -2.9, 2.9, 4.4])
  beat('«Back from the»', (b) => {
    palace(b)
    b.shot(0.2, 1.7, 4.4)
    b.who('prince', { x: 1.6, face: -1, do: [[1.6, 'talk'], ['«seen quite enough»-0.8', 'stand']] })
    b.party({ odd: { x: -0.4, go: [['«Odd went his»-0.3', -6, 5.4]] }, samuel: { x: -1.2, do: [[1, 'talk'], [2.6, 'stand']] }, marigold: -0.8, chamel: -2 }, { later: true })
  })
  // Lives on the table
  beat('«one of his own»-0.6', (b) => {
    b.shot(0.4, 1.4, 3.8)
    b.mood({ night: 0.25, dim: 0.24 })
    minarets(b, [[-4, 44, 60, 1], [4.2, 40, 70, 4]])
    stands(b, 0.6, { w: 56 })
    b.set((c) => { c.fillStyle = '#110905'; for (const [x, r] of [[-11, 0.2], [2, 0.6], [12, -0.3]]) { c.save(); c.translate(x, -3.4); c.rotate(r); c.fillRect(-3.4, -3.4, 6.8, 6.8); c.restore() } }, 0.6, { y: 0.84, w: 50, h: 12, on: 'act', z: 0.6 })
    b.light(0.6, 1.4, 0.9, 0.4)
    b.who('cloak', { x: 1.7, face: -1, as: 'sit', do: [[2.4, 'sittalk']] })
    b.set(stool, 1.85, { w: 40, h: 24, on: 'act', z: -0.4 })
    b.crowd(['blighted.0', 'blighted.1', 'blighted.2'], [-0.3, 0.3, 2.7], { nod: 0.4, bow: 0.15, centre: 0.6 })
    b.who('odd_later', { x: -4.4, enter: false, go: [[0, -1.5, 3.4]] })
  })
  // A very polite picture of him
  beat('«had a visitor»-1.4', (b) => {
    palace(b)
    b.shot(0.2, 1.7, 4.4).pan('«new friends»', 1.2, 1.8, 4.6).pan('«The prince said»-0.4', 0.4, 1.6, 3.6).pan('«offered them a»-0.8', 0.6, 1.5, 3.8).pan('«And if not»-0.4', 0, 2.2, 4.8)
    b.mood({ dim: 0.2 }, '«Confess»-0.6')
    b.who('prince', { x: -0.1, face: 1, do: [['«The prince said»', 'no'], ['«honored guests»+1', 'stand'], ['«honoured guests»+1', 'stand']] })
    b.party({ samuel: { x: -1.3, nod: [['«The people they»', -0.35]] }, marigold: { x: -0.8, nod: [['«The people they»', -0.4]] }, chamel: { x: -2.1, nod: [['«The people they»', -0.35]] } })
    b.who('archmage', { x: 1.9, face: -1, size: 1.25, back: 0.3, from: '«had a visitor»+1', enter: 2, do: [['«He asked for»', 'talk'], ['«The prince said»-0.6', 'stand'], ['«offered them a»', 'talk'], ['«And if not»', 'stand']], raised: [['«And if not»', 0.7]] })
    b.light(1.9, 1.1, 1.1, 0.35, '«had a visitor»+1')
    ;[[2.9, 0], [3.6, 1], [4.2, 2]].forEach(([x, n]) => b.set((c, t) => umbral(c, t * 0.6, n * 2), x, { y: 0.1, w: 90, h: 124, below: 26, size: 0.95, on: 'act', z: -1, live: true, dark: 0.62, in: `«new friends»+${(n * 0.4).toFixed(1)}`, takes: 1.6 }))
    // Shining in the air, one by one
    ;['widow', 'children.0', 'children.1', 'brother', 'odds_mother'].forEach((name, n) => {
      const x = -2.9 + n * 1.35
      const at = `«The people they»+${(0.2 + n * 1.1).toFixed(1)}`
      b.light(x, 3.35, 0.62, 0.75, at)
      b.who(`${name}#seen`, { x, y: 2.35 + (name.startsWith('ch') ? 0.35 : name === 'brother' ? 0.3 : 0), z: 0.4, size: 0.8, light: true, foot: [2.95, 0.3], face: n % 2 ? -1 : 1, from: at, clean: false })
    })
  })
  beat('«They declined»', (b) => {
    minarets(b, [[-4.4, 44, 76, 1], [-2.9, 38, 100, 2], [2.4, 46, 86, 7], [4, 40, 108, 8]])
    b.shot(0, 1.6, 4.2)
    b.party({ odd: -0.9, samuel: -1.8, marigold: -1.3, chamel: { x: -0.1, go: [['«So chamel»-0.3', 5.4, 5]] } }, { later: true })
  })
  // Old thread knows the strangest things
  beat('«He wandered the»', (b) => old(b))
  beat('«At its school»', (b) => old(b))
  function old(b) {
    b.mood({ back: 1.5, dim: 0.16 }).mood({ dim: 0.36 }, '«someone found him»-0.6')
    ;[-3.8, 4].forEach((x, i) => b.set((c) => bookshelf(c, 84, 124, 4 + i * 5), x, { w: 100, h: 136, size: 1.15 }))
    b.shot(0, 1.8, 4.4).pan('«Kneeling»-0.8', 0.9, 1.9, 3.2).pan('«someone found him»-0.6', -0.4, 1.7, 4.4, 1.6)
    b.set((c) => tapestry(c, 150, 122), 1, { y: 0.8, w: 170, h: 136, on: 'act', z: -2, dark: 0.75 })
    b.set((c) => dragonThrone(c), 1.4, { y: 1.1, w: 250, h: 190, size: 0.42, on: 'act', z: -1.6, dark: 1.2, in: '«the skeletal jaws»-0.6' })
    b.who('chamel', { x: -4.6, enter: false, go: [[0, -0.6, 3.4]], nod: [['«woven into»', -0.25], ['«someone found him»', 0]], do: [['«Old thread»-0.4', 'hold'], ['«someone found him»-0.2', 'stand']], turns: [['«someone found him»+0.5', -1]] })
    b.who('cloak', { x: -4.4, enter: false, from: '«someone found him»-1.4', go: [['«someone found him»-1.2', -2, 2.4]] })
    b.who('erasmus', { x: -5.4, enter: false, from: '«someone found him»-1.2', go: [['«someone found him»-0.9', -2.9, 2.6]] })
  }
  // Nothing that would ever come back to bite them
  beat('«You remember bramlow»', (b) => {
    b.shot(0, 1.6, 3.6)
    b.mood({ dim: 0.2 })
    for (let i = 0; i < 4; i++) b.set((c) => { c.strokeStyle = '#110905'; c.lineCap = 'round'; for (let k = 0; k < 4; k++) { c.lineWidth = 1; c.beginPath(); c.moveTo(-17, k - 2); c.bezierCurveTo(-6, -14 - k * 2 + i, 6, 14 - k, 17, -k + i); c.stroke() } }, (i - 1.5) * 1.25, { y: 1.6 + 0.1 * (i % 2), w: 50, h: 24, below: 24, size: 1, on: 'act', in: `«those strands of»+${(i * 0.3).toFixed(1)}`, move: (s) => [0, 0.03 * Math.sin(s * 0.9 + i)] })
    for (let i = 0; i < 4; i++) b.light((i - 1.5) * 1.25, 1.62, 0.4, 0.35, `«those strands of»+${(i * 0.3).toFixed(1)}`)
  })
  // Bounty hunters
  beat('«Well the black»', (b) => {
    b.shot(0.4, 1.7, 4.8).pan('«they carried maps»-0.4', 0, 2, 4.2)
    b.mood({ night: 0.25, dim: 0.24 })
    columns(b, [-4.2, 4.6], { broken: [0, 1] })
    ;[['anthracia', -2.4], ['athenodorus', -1.4], ['qar', -0.3], ['erasmus', 0.8], ['avalla', 1.8], ['cloak', 2.8]].forEach(([name, x], n) => b.who(name, { x, face: 1, from: 0.3 + n * 0.25, z: -0.3 * (n % 2), armed: true }))
    for (let i = 0; i < 4; i++) b.set((c, t) => huntersMap(c, 1, -0.6 + 2.2 * Math.exp(-Math.max(0, t - b.T('«they carried maps»')) * 0.5) * Math.cos(t * 2 + i)), (i - 1.5) * 1.55, { y: 2.75, w: 90, h: 50, below: 50, size: 0.62, on: 'act', z: 0.4, live: true, in: `«they carried maps»+${(i * 0.25).toFixed(2)}` })
  })
  // The Pact had their bard
  beat('«A message came»', (b) => {
    b.shot(0.8, 1.6, 4.4).pan('«So they went»-0.6', 0, 1.6, 4.6).pan('«already had his»-0.4', 1, 1.5, 3.4).pan('«killed him»-1', 0.9, 1.5, 3.2, 1.4)
    b.mood({ night: 0.2, dim: 0.28 }).mood({ dim: 0.44 }, '«killed him»-0.4')
    columns(b, [-3.8, 3.8], { broken: [0] })
    b.set((c) => { c.fillStyle = '#110905'; c.fillRect(-2.4, -86, 4.8, 88) }, 1.35, { w: 20, h: 90, on: 'act', z: -0.4 })
    b.who('chamel', { x: 1.2, face: -1, z: 0, as: 'slump', limp: [[-1, 0.5], ['«tried to free»', 0.1]], nod: [['«tried to free»', -0.2]], do: [['«killed him»+0.4', 'fall']], gap: 0 })
    b.who('qar', { x: 2.7, face: -1, go: [['«killed him»-0.5', 1.9, 0.8]], do: [['«killed him»+0.2', 'slash'], ['«killed him»+1.6', 'stand']], armed: ['«already had his»-0.4'] })
    jackals(b, [[3.7, 0], [4.3, 1], [0.2, 2, true]])
    b.party({ odd: { x: -1.2, do: [['«killed him»+0.7', 'hit']] }, samuel: -2, marigold: -1.6 }, { later: true, walk: 1, takes: 2.6, from: '«So they went»-0.2', armed: true, alone: true })
  })
  beat('«So another stone»', (b) => {
    b.shot(0.2, 1.7, 4.2).pan('«Two left»', 0.3, 1.5, 3.6)
    b.mood({ dim: 0.22 })
    b.dark(0, '«two of them for»', 0.4, 0.8, 0.4)
    b.who('chamel', { x: 0.3, face: -1, clean: false, do: [[-9, 'dead'], ['«two of them for»+1', 'rise'], ['«two of them for»+4.6', 'stand']] })
    b.party({ odd: { x: 1.6, face: -1, nod: 0.35 }, samuel: { x: -1.3, nod: 0.3 }, marigold: { x: -0.6, do: [[0.8, 'kneel'], ['«Two left»', 'stand']], nod: 0.3 } }, { later: true, alone: true })
    b.stones(2, 0.4, { in: 0.2, when: '«That makes three»' })
  }, { forms: 0.8 })
  beat('«the pact did not»', (b) => {
    b.shot(0.3, 1.6, 4)
    b.mood({ dim: 0.2 })
    columns(b, [-3.8, 3.8], { broken: [0] })
    b.who('athenodorus', { x: 1.1, face: -1, armed: true, as: 'guard', do: [['«ended up quite»-0.6', 'fall']] })
    b.party({ samuel: { x: -0.2, do: [['«ended up quite»-1.6', 'dash'], ['«And samuel took»-0.6', 'tend']], go: [['«And samuel took»-1', 0.9, 1.2]], armed: [0, '«And samuel took»-1'] }, odd: -1.2, chamel: -2.1 }, { as: 'stand', later: true })
  })
  // A sword with a small voice inside it
  beat('«A sword with»', (b) => {
    b.shot(0, 1.6, 3.4)
    b.mood({ dim: 0.22 })
    const blade = sword(1.7)
    b.thing(blade, (s, o) => { o.position.set(0, 2.5 + 0.02 * Math.sin(s * 1.1), 0.4); o.rotation.z = Math.PI })
    b.light(0, 1.7, 1.2, 0.4)
    b.who('children.1#voice', { x: 0.62, y: 0.55, back: 0.75, face: -1, light: true, from: '«Not all of her»-1.6', enter: 2, size: 0.9 })
  })
  // Rather small
  beat('«So the prince»', (b) => {
    palace(b)
    b.shot(0.2, 1.6, 4.2)
    b.who('prince', { x: 1.6, face: -1, do: [[0.6, 'talk']] })
    b.party({ odd: -0.4, samuel: -1.2, marigold: -0.8, chamel: -2 }, { later: true })
  })
  beat('«A quiet walk»', (b) => {
    sands(b, 8)
    palms(b, [[4, 108, 6]])
    b.shot(0, 1.9, 5)
    b.mood({ night: 0.7 }).moon(-2.6, 3.6, 0.42)
    b.set((c) => wagon(c, 1), 3.4, { w: 140, h: 100, size: 1.25, on: 'act', z: -1, in: '«a caravan waiting»-1', dark: 0.8 })
    const on = (x) => ({ x, go: [[0, x + 3.4, 6.6]] })
    b.party({ odd: on(-1.6), samuel: on(-2.5), marigold: on(-2), chamel: on(-3.2) }, { later: true })
  })
  // Seal unbroken
  beat('«a letter for»-1.2', (b) => {
    palace(b)
    b.shot(0.4, 1.7, 3.8).pan('«Delivered to the»', 0.4, 2, 3.2).pan('«Im sure it says»', 1, 1.6, 2.8)
    b.mood({ dim: 0.2 }, '«Might»')
    b.who('prince', { x: 1.7, face: -1, do: [[0.8, 'hold'], ['«Delivered to the»', 'stand']], nod: [['«Im sure it says»', 0.12]] })
    b.party({ odd: { x: -1.8 }, samuel: { x: -0.3, do: [['«Delivered to the»-0.6', 'hold'], ['«Might»+0.6', 'stand']] }, marigold: -1, chamel: -2.5 }, { later: true })
    b.set((c) => { c.fillStyle = '#110905'; c.fillRect(-32, -21, 64, 42); c.globalCompositeOperation = 'destination-out'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(-32, -21); c.lineTo(0, 5); c.lineTo(32, -21); c.stroke(); c.globalCompositeOperation = 'source-over'; c.beginPath(); for (let i = 0; i < 14; i++) { const r = 7.4 + (i * 37 % 10) * 0.16; c.lineTo(Math.cos(i * 0.449) * r, 4 + Math.sin(i * 0.449) * r) } c.fill() }, 0.7, { y: 2.5, w: 80, h: 30, below: 30, size: 0.62, on: 'act', z: 0.5, in: '«Delivered to the»-0.6', dark: 0.85 })
    b.light(0.7, 2.5, 0.8, 0.4, '«Delivered to the»-0.4')
  })
})
