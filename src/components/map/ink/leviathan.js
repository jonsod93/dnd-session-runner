import { chair, poster, shipCity } from '../scenes/places'
import { crates, ship } from '../scenes/props'
import { sword } from './props'
import { bones, cliffs, chamber, homes, sea, stands, vessel, woods } from './sets'
import { follows } from './story'

const decks = (b, seed, { x = 0, size = 1.15, ...how } = {}) => b.set((c) => shipCity(c, 330, seed, 1), x, { w: 400, h: 220, size, ...how })
const net = (c) => {
  c.strokeStyle = '#110905'
  c.lineWidth = 1.2
  c.beginPath()
  for (let i = 0; i <= 8; i++) { const k = i / 8 - 0.5; c.moveTo(k * 16 + 30, -190); c.quadraticCurveTo(k * 100, -110, k * 100, -14 + 26 * Math.cos(k * 3)) }
  for (let i = 1; i < 7; i++) { c.moveTo(-50, -15 * i + 6); c.quadraticCurveTo(0, -15 * i + 28, 50, -15 * i + 6) }
  c.stroke()
}

export const build = follows('06-leviathan', ({ beat }) => {
  // Ships lashed to ships
  beat('«Leviathan»', (b) => {
    b.shot(0, 2.6, 6.4).pan('«a net that scoops»-0.4', -0.8, 2.2, 5.2).pan('«Welcome to the city»', 0, 3, 7, 5)
    decks(b, 4, { size: 1.5, on: 'far', y: 0.5 })
    decks(b, 9, { x: 0.8, size: 1.3 })
    const lift = b.ramp([['«a net that scoops»+0.6', 1.1, 4.5]])
    vessel(b, -3, { size: 0.55, y: 0, move: (s, t) => [Math.min(1.4, s * 0.16), lift(t)] })
    b.set(net, -1.6, { w: 130, h: 200, size: 1.15, on: 'act', z: 0.2, in: '«a net that scoops»-0.4', move: (s, t) => [0, lift(t) * 0.9] })
    sea(b, { y: 0.1 })
  })
  // Only what you are good for
  beat('«Here nobody asks»', (b) => {
    b.shot(0.2, 1.7, 4.3).pan('«A single case of»-0.5', -0.4, 1.5, 3.8).pan('«odd had to be»-1', -1.4, 1.3, 3)
    decks(b, 14)
    b.crowd(['pirates.0', 'pirates.1', 'pirates.2'], [1.8, 2.7, 3.6], { face: -1, armed: true })
    b.set((c) => crates(c, 1), -2.2, { w: 80, h: 60, size: 1.6, on: 'act', z: 0.8 })
    b.party({ odd: { x: 0.2, go: [['«odd had to be»-1.4', -2.3, 2.6]], do: [['«odd had to be»+1.4', 'crouch']], nod: [['«odd had to be»+1.6', 0.4]] }, samuel: { x: -0.5, turns: [['«odd had to be»-0.6', -1]] }, marigold: { x: 0.7 }, chamel: { x: -1.1, face: 1 } })
  })
  // Behind a ledger sat their brother
  beat('«And then marigold»', (b) => {
    chamber(b, 21)
    b.shot(0, 1.4, 3.9).pan('«sat their brother»-0.6', 0.8, 1.15, 2.7)
    stands(b, 1.6, { w: 56 })
    b.who('brother', { x: 2.35, y: 0.18, face: -1, z: 0.2, nod: [[0, 0.4], ['«sat their brother»+1.4', -0.1, 1.4]], bow: [[0, 0.2], ['«sat their brother»+1.4', 0]] })
    b.party({ samuel: -2.4, marigold: { x: 0.1, nod: [['«sat their brother»', -0.1]] }, chamel: -3 }, { walk: 1, takes: 3.2 })
  })
  // Decades of searching
  beat('«They had left home»', (b) => {
    b.shot(-0.4, 1.4, 4.1).pan('«rose fell ill»-0.4', -0.6, 1, 2.8).pan('«Fendric went to»', 0.4, 1.4, 3.8, 2).pan('«He came back to»', 0.6, 1.3, 3.4)
    b.mood({ dim: 0.16 }).mood({ warm: 0.5, dim: 0.3 }, '«He came back to»-1')
    homes(b, [[-2.8, 1], [0.8, 4], [3.6, 2]], { out: '«He came back to»-1.4' })
    cliffs(b, [[-2.6, 90, 50, 3], [2.6, 110, 40, 8]], { in: '«He came back to»-1.2', size: 1.2 })
    b.smoke(-2.4, 1.2, { begin: '«He came back to»-1' }).smoke(2.8, 1, { begin: '«He came back to»-0.6' })
    b.who('brother', { x: -3.6, enter: false, go: [[0.2, -0.4, 4], ['«Fendric went to»-0.2', 5, 3, 'jog'], ['«He came back to»-0.6', 1.2, 2.2, 'jog']], do: [['«rose fell ill»+0.2', 'kneel'], ['«He came back to»+1.8', 'kneel']], nod: [['«He came back to»+2', 0.5]] })
    b.who('sister', { x: -4.2, enter: false, go: [[0.2, -1.1, 4.2]], do: [['«rose fell ill»-0.4', 'kneel'], ['«rose fell ill»+1.6', 'lie']], to: '«He came back to»-1' })
  })
  beat('«He found marigold»', (b) => {
    chamber(b, 21)
    b.shot(0, 1.1, 2.9)
    b.who('brother', { x: 0.55, face: -1, go: [[1, 0.35, 1]], do: [[2, 'hold']] })
    b.party({ marigold: { x: -1.2, go: [[0.4, -0.4, 1.8]], do: [[2.4, 'hold']] } }, { alone: true })
    b.light(0, 1.1, 1.4, 0.3, 1)
  })
  // Happy to search, for a price
  beat('«At the head of the»', (b) => {
    chamber(b, 25)
    b.shot(0.4, 1.6, 4).pan('«For a price»', 0.8, 1.85, 4).pan('«at his side stood»-0.4', 1.5, 1.6, 3.6)
    stands(b, 1.4, { w: 74 })
    b.who('galehart', { x: 2.1, face: -1, z: 0.2, do: [['«He was happy»', 'talk'], ['«For a price»', 'stand']] })
    b.who('boneseeker', { x: 5, enter: false, from: '«at his side stood»-1.4', go: [['«at his side stood»-1.2', 3.1, 2.4]], turns: [], do: [['«small request»', 'talk'], ['«While they were there»+4', 'stand']] })
    b.party({ odd: -0.4, samuel: -1.3, marigold: -0.9, chamel: -2.2 })
    // What each of them wants
    const blade = sword(1.5)
    b.thing(blade, (s, it) => { it.position.set(0.9, 2.5, 0.4); it.rotation.z = -1.3 }, { in: '«The price was»', out: '«at his side stood»' })
    b.light(1.4, 2.7, 0.9, 0.4, '«The price was»', '«at his side stood»')
    b.set((c) => bones(c, 15), 1.6, { y: 2.6, w: 60, h: 50, below: 50, on: 'act', z: 0.4, in: '«bring back the»-0.4' })
    b.light(1.6, 2.65, 0.9, 0.4, '«bring back the»-0.4')
  })
  // So charming a father
  beat('«the Ruthless»-0.8', (b) => {
    b.shot(0.5, 1.6, 4.2).pan('«his children cursed»', 0.6, 1.4, 3.5)
    b.mood({ night: 0.35, dim: 0.2 })
    b.set((c) => chair(c, 1), 1.2, { w: 70, h: 120, size: 1.3, on: 'act', z: -0.6, flip: true })
    b.who('pirate_king', { x: 1.05, as: 'sit', face: -1, limp: [['«as he died»-0.4', 0.7, 1.6]] })
    ;[[-0.4, 0, 1], [-1.2, 1, 1], [-1.9, 2, 1], [2.6, 3, -1]].forEach(([x, n, face]) => b.who(`children.${n % 2}#${n}`, { x, face, light: true, z: -0.3 * (n % 2), do: [['«his children cursed»-0.4', 'call'], ['«as he died»+1', 'stand']] }))
  })
  beat('«they carried a compass»', (b) => {
    b.shot(0, 1.6, 3)
    b.mood({ dim: 0.2 })
    b.set((c, t) => { c.fillStyle = 'rgba(17,9,5,.16)'; c.strokeStyle = '#110905'; c.lineWidth = 2.4; c.beginPath(); c.arc(0, 0, 25, 0, 7); c.fill(); c.stroke(); c.lineWidth = 1; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; c.beginPath(); c.moveTo(Math.cos(a) * 21, Math.sin(a) * 21); c.lineTo(Math.cos(a) * 24, Math.sin(a) * 24); c.stroke() } const s = t - b.from; c.rotate(-0.35 + 2.4 * Math.exp(-s * 0.7) * Math.cos(s * 3)); c.lineCap = 'round'; c.lineWidth = 5; c.beginPath(); c.moveTo(-9, 0); c.lineTo(1, -0.6); c.lineTo(15, 0.6); c.stroke(); c.lineWidth = 6; c.beginPath(); c.moveTo(1, -0.4); c.lineTo(2, -0.4); c.stroke() }, 0, { y: 1.6, w: 70, h: 35, below: 35, size: 1.5, on: 'act', live: true, fps: 30, z: 0.3 })
    b.light(0, 1.6, 1.2, 0.3)
  }, { forms: 0.8 })
  // The woods play tricks
  beat('«The woods play»', (b) => {
    b.shot(-0.6, 1.9, 4.8).pan('«two factions waiting»-0.6', 0, 2, 5.4).pan('«a voice»-0.2', 0, 2.6, 6, 2.6)
    b.mood({ night: 0.35, dim: 0.16 }).grass(6)
    woods(b, [[-4.6, 51, 180, 1.5], [-2.8, 52, 200, 1.5], [-1, 53, 170, 1.4], [1.2, 54, 210, 1.5], [3, 55, 180, 1.5], [4.9, 56, 190, 1.5]])
    const cower = { do: [['«Knives were close»-0.4', 'guard'], ['«rummaged through»', 'crouch'], ['«everyone behave»+1.6', 'stand']], nod: [['«rummaged through»', 0.4], ['«everyone behave»+1.6', 0]] }
    b.party({ odd: { x: 0.3, ...cower }, samuel: { x: -0.5, ...cower }, marigold: { x: 0.8, nod: cower.nod }, chamel: { x: -1.2, ...cower } }, { walk: 1, takes: 4.4, armed: ['«Knives were close»-0.4', '«rummaged through»+0.4'] })
    b.crowd(['pirates.0', 'pirates.1', 'pirates.2'], [2.4, 3.2, 4], { face: -1, from: '«two factions waiting»-0.8', armed: ['«Knives were close»-0.4', '«rummaged through»+0.4'], ...cower })
    b.crowd(['soldier', 'pirates.1'], [-2.6, -3.4, -4.2], { face: 1, from: '«two factions waiting»-0.4', armed: ['«Knives were close»-0.4', '«rummaged through»+0.4'], ...cower })
    // The right hand of the Admiral, in every head
    b.set((c, t) => {
      c.fillStyle = c.strokeStyle = '#110905'; c.lineCap = 'round'
      c.beginPath(); c.ellipse(0, -118, 34, 40, 0, 0, 7); c.fill()
      c.beginPath(); c.moveTo(-66, -142); c.quadraticCurveTo(0, -186, 66, -142); c.quadraticCurveTo(0, -156, -66, -142); c.fill()
      for (let i = 0; i < 9; i++) { let [x, y] = [(i - 4) * 6.4, -92]; for (let k = 0; k < 8; k++) { const a = (i - 4) * 0.13 + Math.sin(t * 0.9 - k * 0.6 + i * 1.3) * 0.42; c.lineWidth = 10 - k * 1.1; c.beginPath(); c.moveTo(x, y); x += Math.sin(a) * 13; y += Math.cos(a) * 12; c.lineTo(x, y); c.stroke() } }
    }, 0, { y: 1.5, w: 170, h: 195, size: 1.15, on: 'act', z: -5, dark: 0.7, live: true, fps: 24, in: '«a voice»', takes: 1.8 })
    for (const x of [-0.5, 0.5]) b.light(x, 1.5 + 5.25 * 0.985 / 1.15, 0.24, 0.9, '«a voice»+0.6')
  })
  // Their faces, their names
  beat('«Then came the posters»', (b) => {
    b.shot(0, 1.9, 4.6).pan('«A curious detail»', 0.2, 2, 4).pan('«name fontaine»-1', -0.4, 1.8, 3)
    decks(b, 22)
    for (let i = 0; i < 4; i++) b.set((c) => poster(c, i), (i - 1.5) * 1.7, { y: 2.05, w: 60, h: 76, below: 10, size: 1.05, on: 'act', z: -0.8, dark: 1.2, in: `«Then came the posters»+${(0.5 + i * 0.6).toFixed(1)}`, takes: 0.6 })
    b.party({ odd: { x: 1.4, nod: -0.2 }, samuel: { x: -0.75, do: [['«name fontaine»', 'hold']], nod: [[0, -0.2]] }, marigold: { x: 0.3, nod: -0.3 }, chamel: { x: 2.3, face: -1 } })
    // Not a word about the ship
    b.set((c) => ship(c, 1, {}), 0.6, { y: 2.9, w: 230, h: 180, below: 30, size: 0.42, on: 'mid', z: -4, in: '«A curious detail»+1', out: '«name fontaine»-1.4', dark: 1.6 })
    b.light(-0.85, 2.5, 0.8, 0.4, '«name fontaine»')
  })
  beat('«admiral flay»', (b) => {
    chamber(b, 31)
    b.shot(0.5, 1.55, 3.8)
    b.who('flay', { x: 1.4, face: -1, do: [[0.8, 'talk'], ['«She offered amulets»', 'hold'], ['«little errand»', 'stand']] })
    b.crowd(['pirates.0', 'pirates.2'], [2.8, 3.5], { face: -1 })
    b.party({ odd: -0.4, samuel: -1.3, marigold: -0.9, chamel: -2.2 })
    ;[0, 1, 2, 3].forEach((i) => b.light(0.9 - i * 0.55, 1.95 + 0.06 * (i % 2), 0.16, 0.8, `«She offered amulets»+${(0.3 + i * 0.25).toFixed(2)}`))
  })
  // She had not been idle
  beat('«But first merrick»', (b) => {
    decks(b, 33, { size: 1.3 })
    b.shot(0.6, 1.5, 3.8).pan('«a sending stone»-1', 1.1, 1.3, 2.8).pan('«she had gotten there»-0.4', 0.6, 1.4, 3.3).pan('«they gave chase»-0.4', 1.2, 1.7, 4.4, 2)
    b.mood({ night: 0.35, dim: 0.12 }).mood({ dim: 0.3 }, '«she had gotten there»')
    b.light(1.62, 1.25, 0.22, 0.8, '«a sending stone»-0.4', '«she had gotten there»-1.6')
    b.who('kira', { x: 1.4, face: 1, do: [['«a sending stone»-0.6', 'hold'], ['«a sending stone»+2.6', 'stand'], ['«she had gotten there»+0.2', 'slash']], turns: [['«the group reached»', -1], ['«our four reached»', -1]], go: [['«they gave chase»-0.8', 6, 2.4, 'run']], armed: ['«she had gotten there»-0.6'], nod: [['«a sending stone»-0.2', 0.3], ['«a sending stone»+2.6', 0]] })
    b.who('merrick', { x: 0.4, face: 1, from: '«she had gotten there»-3', do: [['«she had gotten there»+0.8', 'fall']] })
    b.party({ odd: { x: -1.3, go: [['«they gave chase»-0.2', 5, 2.8, 'run']] }, samuel: { x: -2.2, go: [['«they gave chase»', 4.4, 3, 'run']] }, marigold: { x: -1.8, go: [['«they gave chase»+0.1', 4, 3.2, 'run']] }, chamel: { x: -2.9, go: [['«they gave chase»+0.2', 3.4, 3.2, 'run']] } }, { from: '«tying up loose ends»-1', armed: true })
  })
  beat('«They even caught her»', (b) => {
    decks(b, 33, { size: 1.3, x: -1 })
    b.shot(0.2, 1.4, 3.6).pan('«So she did»', 0.5, 1, 2.6, 2.4)
    b.mood({ night: 0.35, dim: 0.18 })
    b.who('kira', { x: 0.6, face: -1, as: 'kneel', do: [['«One bite»+0.7', 'dead', { blend: 0.6 }]], nod: [['«Kira would rather»', -0.35], ['«One bite»+0.6', 0]], leave: 'ink' })
    b.party({ odd: { x: -0.4, do: [['«One bite»+0.7', 'blown']] }, samuel: -1.4, marigold: -0.9, chamel: { x: 1.9, face: -1, do: [['«One bite»+0.7', 'blown']] } })
    b.fire(0.5, 0.6, 0.5, 0.9, { in: '«One bite»+0.6', out: '«One bite»+2.4', tongues: 4, strength: 1.6 })
    b.light(0.5, 0.8, 1.6, 0.9, '«One bite»+0.6', '«One bite»+2.2', 0.2).hit('«One bite»+0.65', 0.5, 0.8, 14)
  })
  // The dead can still be asked
  beat('«Merrick however»', (b) => {
    decks(b, 33, { size: 1.3 })
    b.shot(0.2, 1.25, 3.2)
    b.mood({ night: 0.4, dim: 0.24 })
    b.who('merrick', { x: 1.1, do: [[-9, 'dead']], face: -1, clean: false })
    b.who('boneseeker', { x: -0.4, face: 1, z: 0.2, raised: [['«still be asked»', 0.8]], nod: 0.2 })
    b.party({ samuel: -1.5, odd: -2.2 })
    b.light(0.7, 0.35, 0.9, 0.55, '«still be asked»-0.4')
  })
  // It was not the enemy who came
  beat('«The night graymire burned»', (b) => {
    b.shot(0, 1.9, 4.8).pan('«It was mercenaries»-0.4', 0, 1.5, 3.8).pan('«A whole war»', 0, 1.9, 4.6)
    b.mood({ warm: 0.7, dim: 0.16 }).grass(4)
    homes(b, [[-3.9, 0, 1.35], [-2.2, 4], [-0.5, 2, 1.35], [1.2, 3], [2.9, 1], [4.5, 5]])
    ;[-3.8, -2.1, -0.4, 1.3, 3, 4.4].forEach((x, i) => b.fire(x, 1.9 + 0.3 * (i % 2), 0.55, 1.2, { tongues: 2 }))
    // What they looked like, and who they were
    ;[-1.8, -0.5, 0.8, 2.1].forEach((x, i) => {
      b.who(`raider#${i}`, { x, light: true, face: -1, armed: true, to: `«It was mercenaries»+${(0.9 + i * 0.25).toFixed(2)}`, leave: 1 })
      b.who(`soldier#${i}`, { x, light: true, face: -1, armed: true, from: `«It was mercenaries»+${(0.4 + i * 0.25).toFixed(2)}`, enter: 1 })
    })
  })
  beat('«The same war that»', (b) => {
    b.shot(0, 1.6, 3.4)
    b.mood({ warm: 0.6, dim: 0.2 })
    b.who('famous_brother', { x: 0, face: 1, do: [[0.6, 'cast']], nod: -0.15 })
    b.fire(0, 0, 1.6, 2.4, { tongues: 5, in: 0.6 }).light(0, 1.2, 1.8, 0.4, 0.8)
  })
  beat('«Sit with that a»', (b) => {
    b.shot(0, 1.4, 3.6).pan('«ask themselves why»', -0.4, 1.2, 2.9)
    b.mood({ dim: 0.2 })
    b.party({ odd: { x: 1.1, face: -1 }, samuel: { x: -0.4, as: 'kneel', nod: 0.5 }, marigold: { x: -1.1, nod: 0.25 }, chamel: { x: 1.9, face: -1, nod: 0.2 } })
  })
  beat('«the job and set sail»', (b) => {
    b.shot(0, 2.6, 6.4)
    b.mood({ night: 0.35 }).mood({ dim: 0.24, back: 1.5 }, '«Nothing more»')
    vessel(b, -3.4, { size: 1, y: -0.1, lit: 1, move: (s) => [s * 0.36, 0] })
    woods(b, [[4, 61, 170, 1.2], [5.6, 62, 190, 1.2]])
    sea(b, { y: 0.1 })
  })
})
