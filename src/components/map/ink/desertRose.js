import { bed, blanket } from '../scenes/places'
import { DECK, ash, sea, spires, vessel } from './sets'
import { follows } from './story'
import { thing } from './things'

const Y = DECK
const coop = (c) => { c.fillStyle = '#110905'; c.fillRect(-26, -4, 52, 4); c.fillRect(-25, -28, 50, 2); c.beginPath(); c.moveTo(-28, -46); c.lineTo(-21, -57); c.lineTo(21, -57); c.lineTo(28, -46); c.fill(); for (let i = 0; i < 7; i++) c.fillRect(-24 + i * 7.7, -47, 1.8, 45) }
const shroud = (c) => { c.fillStyle = '#5d482f'; c.beginPath(); c.moveTo(-28, 0); c.quadraticCurveTo(-32, -12, -18, -13); c.quadraticCurveTo(0, -9, 20, -11); c.quadraticCurveTo(32, -8, 28, 0); c.fill(); c.strokeStyle = '#110905'; c.lineWidth = 1.4; for (const x of [-14, 0, 13]) { c.beginPath(); c.moveTo(x, -11); c.lineTo(x + 1, 0); c.stroke() } }
const hunter = (c, t) => { c.fillStyle = '#110905'; c.beginPath(); c.moveTo(-24, 0); c.bezierCurveTo(-22, -34, -20, -58, -9, -66); c.bezierCurveTo(-10, -84, 10, -84, 9, -66); c.bezierCurveTo(20, -58, 22, -34, 24 + Math.sin(t * 0.8) * 2, 0); c.fill() }

export const build = follows('17-the-desert-rose', ({ beat }) => {
  // The ship is always there, and everything happens on board
  const aboard = (b, { sail = 1, lit = 0 } = {}) => {
    sea(b, { y: 0 })
    vessel(b, 0, { sail, aboard: true })
    // The closer, the less there is to see of the hull
    const { shot, pan } = b
    const up = (y, span) => y + (span < 5.2 ? 0.34 : 0.1)
    b.shot = (x, y, span) => shot(x, up(y, span), span) && b
    b.pan = (when, x, y, span, takes) => pan(when, x, up(y, span), span, takes) && b
  }
  beat('«A ship open»', (b) => {
    aboard(b)
    b.shot(0, 2.8, 7).pan('«The chickens were»-3', 1.9, 1.85, 2.5, 2.8)
    b.party({ odd: { x: 0.3 }, samuel: { x: -1.6 }, marigold: { x: -0.7 }, chamel: { x: -2.6, playing: [[0, '«The chickens were»-1']] } }, { later: true, y: Y, z: -0.5, alone: true })
    b.set(coop, 1.9, { y: Y, w: 70, h: 64, size: 0.8, on: 'act', z: -0.2 })
    // One in the coop, some around it, and the rooster on its roof. One after the other they fall over
    ;[[1, 0, 2, 17], [3.05, 0, 1, 19], [1.9, 0.1, 3, 13], [3.5, 0, 4, 7], [1.95, 1.46, 0, 25]].forEach(([x, up, kind, high], i) => {
      const falls = b.ramp([[`«The chickens were»+${(i * 0.22).toFixed(2)}`, 1, 0.35]])
      b.set((c, t) => {
        const k = falls(t)
        // Onto their backs, whichever way they look
        const way = kind ? -1 : 1
        c.translate(way * high * 0.42 * k, -high * 0.3 * k)
        c.rotate(-1.5 * way * k + (1 - k) * 0.05 * Math.sin(t * 2.3 + i * 2) * Math.sin(t * 0.9 + i))
        thing(c, `chicken.${kind}`, high, { flip: kind === 1 })
      }, x, { y: Y + up, w: 60, h: 32, below: 8, hand: 0, res: 12, on: 'act', z: 0.1, live: true })
    })
  })
  // One word, going round
  beat('«Then the people»', (b) => {
    aboard(b)
    b.shot(-0.4, 1.9, 3.6).pan('«helped the healer»-0.8', 0.2, 1.8, 3).pan('«whispering one word»-0.6', -0.4, 2, 4)
    b.mood({ dim: 0.16 }).mood({ dim: 0.34 }, '«whispering one word»+0.6')
    const abed = (x, who, begin) => { b.set((c) => bed(c), x, { y: Y, w: 70, h: 30, size: 0.95, on: 'act', z: -0.6, in: begin }); b.who(who, { x: x + 0.3, y: Y + 0.3, z: -0.2, do: [[-9, 'lie']], face: 1, size: 1, from: begin, clean: false }); b.set((c) => blanket(c), x + 0.05, { y: Y, w: 80, h: 30, size: 0.95, on: 'act', z: 0.4, dark: 1.7, in: begin }) }
    abed(0.7, 'deckhand', 0.8)
    abed(-1.2, 'noble', '«lord edric»-0.8')
    b.party({ marigold: { x: -0.4, go: [['«helped the healer»-0.8', 0.1, 0.9]], do: [['«helped the healer»+0.3', 'tend'], ['«whispering one word»', 'stand']] }, odd: { x: 2.2, face: -1 }, samuel: -2.6 }, { later: true, y: Y, alone: true })
    for (const x of [-1, 0.9]) b.smoke(x, Y + 0.4, { size: 0.8, begin: '«whispering one word»+0.6', k: 0.9 })
  })
  // It looked perfectly innocent
  beat('«is not one to»-0.7', (b) => {
    aboard(b)
    b.shot(-0.5, 1.9, 3.4).pan('«captain sorn locked»-1', 0.6, 1.9, 3.8).pan('«He would not»-0.4', 1.4, 1.75, 2.8).pan('«He woke without»-0.6', 1.7, 1.6, 2.2)
    b.set(coop, 1.9, { y: Y, w: 70, h: 64, size: 1.05, on: 'act', z: 0.5 })
    b.who('samuel', { x: -1.9, y: Y, z: 0, go: [[0.4, -0.4, 2.2], ['«captain sorn locked»-0.2', 1.85, 2.2]], do: [['«whispered spells»-0.6', 'cast'], ['«captains wishes»', 'stand'], ['«captain sorn locked»+2.2', 'crouch'], ['«not gently»', 'hit'], ['«not gently»+1', 'dead', { blend: 1 }], ['«He woke without»+0.4', 'crouch']], turns: [['«captains wishes»+0.4', -1]], nod: [['«He woke without»+0.8', 0.5]] })
    b.light(-0.1, Y + 1.1, 0.34, 0.6, '«whispered spells»-0.4', '«captains wishes»')
    b.who('captain', { x: -4.6, y: Y, enter: false, from: '«captains wishes»-1.6', go: [['«captains wishes»-1.4', -1.6, 2.2], ['«captain sorn locked»', -0.35, 2.2]], do: [['«captains wishes»+0.8', 'call'], ['«captain sorn locked»+2.4', 'fold']] })
    b.crowd(['sailors.0', 'sailors.1'], [-3.4, -4], { y: Y, enter: false, from: '«captain sorn locked»-1', each: (n, x) => ({ go: [['«captain sorn locked»-0.8', -1.1 - n * 0.7, 2.6], ['«two of her crew»-0.6', 1.1 - n * 0.7, 1.6]], do: [['«not gently»-0.4', 'reach']] }), z: 0.8 })
  })
  beat('«Strangers are so»', (b) => {
    aboard(b, { lit: 1 })
    b.shot(0, 2.4, 5.6)
    b.mood({ night: 0.4 }).moon(-3.2, 4.4, 0.4)
    b.crowd(['sailors.0', 'sailors.1', 'servant'], [1.4, 2.2, 3], { y: Y, z: -0.4, face: -1 })
    b.party({ odd: -0.6, samuel: { x: -1.6, nod: 0.25 }, marigold: -1.1, chamel: -2.5 }, { later: true, y: Y, alone: true })
  })
  // The night he came back
  beat('«Then came the night»', (b) => {
    aboard(b, { lit: 1 })
    b.shot(0.6, 2.1, 4.6).pan('«He killed one»-0.6', 0.9, 1.9, 3.6, 1.6).pan('«Monster found»-0.4', 0.4, 2.1, 4.6)
    b.mood({ night: 0.45, dim: 0.04 }).moon(-3.2, 4.4, 0.4)
    b.who('sailors.0', { x: 0.6, y: Y, face: 1, do: [['«He killed one»+0.2', 'fall']] })
    b.who('feral', { x: 4.4, y: Y, enter: false, from: '«faster stronger»-0.8', go: [['«faster stronger»-0.6', 2.4, 1.6], ['«He killed one»-0.3', 1.1, 0.5, 'run']], face: -1, turns: [], do: [['«He killed one»+0.1', 'claw'], ['«put him down»+0.3', 'fall']], bow: [['«faster stronger»', 0.3]] })
    b.party({ odd: { x: -1.2, go: [['«put him down»-0.8', 0, 0.9]], do: [['«put him down»', 'slash'], ['«Monster found»', 'stand']] }, samuel: { x: -2, do: [['«Monster found»', 'stand']] }, marigold: { x: -1.6 }, chamel: { x: -2.7 } }, { later: true, y: Y, alone: true, as: 'stand', armed: ['«He killed one»', '«Monster found»'] })
    b.hit('«put him down»+0.3', 1, Y + 1, 9)
  })
  // In the morning, and the morning after
  beat('«In the morning»', (b) => {
    aboard(b)
    b.shot(0, 1.9, 4).pan('«so was tilo»', 0.3, 1.8, 3.2)
    b.mood({ dim: 0.22 })
    b.set(shroud, -0.8, { y: Y, w: 70, h: 16, size: 1.05, on: 'act', z: 0.3, in: '«lord edric was»-0.4' })
    b.set(shroud, 0.9, { y: Y, w: 70, h: 16, size: 1.05, on: 'act', z: 0.3, in: '«so was tilo»-0.4' })
    b.party({ odd: { x: 2, face: -1 }, samuel: { x: -2.6 }, marigold: { x: -1.7, nod: [[0.4, 0.4]] }, chamel: { x: 2.7, face: -1, nod: 0.3 } }, { later: true, y: Y, alone: true })
  })
  // What the hunter left out for them to find
  beat('«was not the hunter»-0.6', (b) => {
    aboard(b, { lit: 1 })
    b.shot(0.6, 1.8, 3.2).pan('«Someone on that»', -0.6, 2.2, 4.8)
    b.mood({ night: 0.4, dim: 0.12 })
    b.who('feral', { x: 1, y: Y, do: [[-9, 'dead']], face: -1, clean: false, to: '«Someone on that»+0.4' })
    b.set(hunter, -2.5, { y: Y + 0.9, w: 60, h: 90, size: 0.95, on: 'act', z: -0.4, live: true, in: '«Someone on that»', takes: 2.6 })
    b.crowd(['sailors.0', 'sailors.1'], [1.2, 2], { y: Y, z: -0.4, face: 1, from: '«Someone on that»' })
  })
  // You set the table
  beat('«So what do»', (b) => {
    aboard(b, { lit: 1 })
    b.shot(0.2, 2, 4.4).pan('«You set the»-0.4', 0.3, 1.8, 2.9).pan('«And it agreed»-0.8', 0, 1.8, 3.2)
    b.mood({ night: 0.4, dim: 0.08, red: 1 })
    b.set((c) => { c.fillStyle = '#110905'; c.fillRect(-22, -23, 44, 3); c.fillRect(-19, -21, 2.4, 21); c.fillRect(16.6, -21, 2.4, 21); c.beginPath(); c.moveTo(-6, -37); c.lineTo(6, -37); c.lineTo(1.4, -28); c.lineTo(1.4, -24); c.lineTo(4, -23); c.lineTo(-4, -23); c.lineTo(-1.4, -24); c.lineTo(-1.4, -28); c.fill() }, 0.3, { y: Y, w: 60, h: 44, size: 1, on: 'act', z: 0.2, in: '«You set the»-0.6' })
    const left = b.ramp([['«You set the»+0.6', 1, 1], ['«And it agreed»', 0.02, 1.8]])
    b.set((c, t) => { const k = left(t); c.fillStyle = '#000'; c.beginPath(); c.moveTo(-5 * k, -36.4 + 6 * (1 - k)); c.lineTo(5 * k, -36.4 + 6 * (1 - k)); c.lineTo(0.9, -28.6); c.lineTo(-0.9, -28.6); c.fill() }, 0.3, { y: Y, w: 20, h: 44, size: 1, on: 'blaze', z: 0.4, live: true, in: '«You set the»' })
    b.party({ odd: 2, samuel: 1.4, marigold: { x: 1.1 }, chamel: 2.7 }, { later: true, y: Y, face: -1, alone: true })
    b.set(hunter, -2.6, { y: Y, w: 60, h: 90, size: 0.95, on: 'act', z: -0.1, live: true, in: '«if it would only»-1', takes: 2.4, move: (s, t) => [2 * Math.min(1, Math.max(0, (t - b.T('«And it agreed»') + 2) / 2)), 0], out: '«And it agreed»+2.2' })
  })
  beat('«Think about that»', (b) => {
    aboard(b)
    b.shot(0.2, 2.4, 5.4).pan('«the things you let in»-0.4', -1, 2, 3.8)
    b.mood({ dim: 0.14 }).mood({ dim: 0.36 }, '«the things you let in»-0.4')
    b.party({ odd: 0.6, samuel: -0.4, marigold: 0.1, chamel: 1.6 }, { later: true, y: Y, alone: true })
    b.set(hunter, -2.5, { y: Y + 0.9, w: 60, h: 90, size: 0.95, on: 'act', z: -0.4, live: true, in: '«the things you let in»-0.2', takes: 2 })
  })
  beat('«And so the desert»', (b) => {
    spires(b, 3, { xs: [1.6, 2.7, 3.8, 5, 6.2], size: 1.2 })
    b.shot(0, 2.8, 7)
    b.mood({ dim: 0.2, back: 1.3 })
    sea(b, { y: 0 })
    vessel(b, -3.4, { size: 1.1, sail: (t) => Math.max(0.2, 1 - (t - b.from) / 7), move: (s) => [s * 0.2, 0] })
    ash(b)
  })
})
