import {
  BONESEEKER, BROTHER, FAMOUS_BROTHER, FLAY, GALEHART, KIRA, MARIGOLD, MERRICK, ODD, PIRATES, PIRATE_KING, SOLDIER,
} from './cast'
import { INK } from './figures'
import { CAST, FEAR, GUARD, KNEEL, LIE, REACH, STAND, clamp, during, ease, lerp, span } from './motion'
import { EMBER, GOLD, crates, flames, glow, house, ship, smoke, waves } from './props'
import { chair, fog, poster, rope, room, ruin, shipCity, skull, table, tree } from './places'
import { SITTING, by, crowd, mood, party, talking } from './stagecraft'
import { DAY, DUSK, NIGHT, falling, running, still } from './theatre'

// Times are seconds into the recording 06-leviathan

const SISTER = { ...MARIGOLD, height: 39, seed: 152, hat: 'long', hair: 20, apron: false, held: null }

// The right hand of the Admiral, and a voice in every head
function voice(ctx, t) {
  ctx.fillStyle = '#2a1c12'
  ctx.beginPath()
  ctx.ellipse(0, -118, 34, 40, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.beginPath()
  ctx.moveTo(-66, -142)
  ctx.quadraticCurveTo(0, -186, 66, -142)
  ctx.quadraticCurveTo(0, -156, -66, -142)
  ctx.fill()
  ctx.strokeStyle = '#2a1c12'
  ctx.lineCap = 'round'
  for (let i = 0; i < 9; i++) {
    let x = (i - 4) * 6.4
    let y = -92
    for (let k = 0; k < 8; k++) {
      const a = (i - 4) * 0.13 + Math.sin(t * 1.4 - k * 0.6 + i * 1.3) * 0.5
      ctx.lineWidth = 10 - k * 1.1
      ctx.beginPath()
      ctx.moveTo(x, y)
      x += Math.sin(a) * 13
      y += Math.cos(a) * 12
      ctx.lineTo(x, y)
      ctx.stroke()
    }
  }
  for (const x of [-13, 13]) {
    glow(ctx, x, -122, 15, '255, 240, 200', 0.8)
    glow(ctx, x, -122, 4, '255, 255, 240', 1)
  }
}

export const leviathan = {
  length: 331,
  portraits: {
    'Brecca “Stray Wolf” Nyvrlight': 2, 'Isolde Gleamreach': 20, 'Raviaan Lorvax': 25, 'Calitha Wavescribe': 30, 'Eryndor Galehart': 81,
    'Grist Harrow': 149, 'Admiral Harridan Flay': 199, 'Merrick Kael': 213, 'Kira Greenwood': 216,
  },
  draw(s, t) {
    mood(s, [
      [0, DAY, 0.36, 370], [19.6, DUSK, 0.46], [34, NIGHT, 0.6, 290], [43, DUSK, 0.54, 310], [55.6, NIGHT, 0.66, 280], [68.6, DUSK, 0.52, 310], [120, NIGHT, 0.68, 290],
      [135, DUSK, 0.54], [150, NIGHT, 0.76, 280], [160, DAY, 0.46], [199, DUSK, 0.52, 310], [213, NIGHT, 0.6], [259, NIGHT, 0.66], [275, DUSK, 0.66], [302, NIGHT, 0.6, 290], [311, DUSK, 0.5, 340], [323, NIGHT, 0.6, 350],
    ])
    const sea = (from, to, body = 0.44) => [-10, 14, 36, 56].forEach((z, i) => s.prop(0, z, [from, to], (c) => waves(c, 290 - i * 14, t, i, body + 0.05 * i)))

    // Ships lashed to ships, piled towards the sky
    s.prop(0, -56, [0.2, 19.6], (c) => shipCity(c, 330, 4, t, '#8f7a58'), { size: 1.25, y: 12 })
    s.prop(20, -30, [0.4, 19.6], (c) => shipCity(c, 270, 9, t), { size: 1.1, y: 4 })
    sea(0.2, 19.6)
    const caught = by(t, 9, 15)
    s.prop(lerp(-190, -84, by(t, 0.5, 8)), 20, [0.6, 19.6], (c) => { c.rotate(-0.12 * caught); ship(c, t, { furled: caught }) }, { size: 0.42, y: 20 * caught + Math.sin(t * 1.3) * 1.5 })
    // And a net for whatever floats too close
    const net = during(t, 7.6, 19.4, 1.2, 0.8)
    if (net > 0) {
      s.add(-84, 24, (c) => {
        c.strokeStyle = INK
        c.lineWidth = 0.9
        c.beginPath()
        for (let i = 0; i <= 8; i++) {
          const k = i / 8 - 0.5
          c.moveTo(k * 16 + 30, -150)
          c.quadraticCurveTo(k * 100, -90 + 20 * caught, k * 96, -20 * caught + 26 * Math.cos(k * 3))
        }
        for (let i = 1; i < 6; i++) {
          c.moveTo(-48, -14 * i + 6 - 20 * caught)
          c.quadraticCurveTo(0, -14 * i + 26 - 20 * caught, 48, -14 * i + 6 - 20 * caught)
        }
        c.stroke()
      }, { alpha: net, over: 10 })
    }

    // Nobody asks where you came from, only what you are good for
    s.prop(0, -52, [19.8, 43], (c) => shipCity(c, 330, 14, t), { size: 1.2 })
    crowd(s, PIRATES, [[58, 6], [92, 22], [126, 0]], [20, 43], { face: -1, acts: [[21, 28, talking(2)]] })
    s.prop(-92, 6, [28.6, 43], (c) => crates(c, 1), { size: 1.5, over: 12 })
    s.prop(-58, 0, [28.8, 43], (c) => crates(c, 2), { size: 1.4, over: 8 })
    party(s, [20, 43], {
      at: { odd: [-2, 14], samuel: [-24, 24], marigold: [6, 36], chamel: [-50, 40] }, face: 1,
      moves: { odd: [[31, -2, 14], [34.6, -76, -8]] }, acts: { odd: [[35, 43, still({ ...KNEEL, head: 20, lean: 24 })]] },
    })

    // Behind a ledger sat their brother
    const office = [43.4, 55.4]
    s.prop(0, -50, office, (c) => room(c, 260, 120, { seed: 21 }))
    s.prop(46, 4, office, (c) => table(c, 66))
    s.actor(BROTHER, [[0, 50, -4]], { from: 43.6, to: 55.4, face: -1, y: 6, acts: [[0, 52, (now) => ({ ...STAND, head: 24, lean: 12, aF: 70, fF: 86 + Math.sin(now * 5) * 5 })], [52, 56, still({ ...STAND, head: -6, aF: 40, fF: 100 })]] })
    party(s, [44, 55.4], { without: ['odd'], at: { samuel: [-76, 4], marigold: [-24, 22], chamel: [-108, 22] }, enter: -1, takes: 3, face: 1, acts: { marigold: [[51.4, 55.4, still({ ...REACH, aB: 80, fB: 100 })]] } })
    // They had left home to find her
    s.actor(BROTHER, [[55.6, -160, 10], [60, 6, 10], [61.4, 6, 10], [64, 200, 14]], { from: 55.6, to: 63.6 })
    s.actor(SISTER, [[55.6, -186, 16], [60, -20, 16]], { from: 55.7, to: 66.4, face: 1, acts: [[60.2, 61.6, still(KNEEL)], [61.6, 67, still(LIE)]] })
    ;[[-60, 1], [22, 4], [92, 0]].forEach(([x, seed], i) => {
      s.prop(x, -50, [57 + i * 0.2, 64.4], (c) => house(c, 50, 44, seed))
      s.prop(x, -50, [64 + i * 0.1, 68.4], (c) => { ruin(c, 56, 42, seed + 3); smoke(c, 0, -30, t, i, { alpha: 0.5 }) })
    })
    s.actor(BROTHER, [[64.6, 190, 16], [66.8, 66, 16]], { from: 64.6, to: 68.4, face: -1, acts: [[67, 69, still(KNEEL)]] })
    s.actor(BROTHER, [[0, 20, 12]], { from: 68.8, to: 78, face: -1, acts: [[70, 77, still({ ...REACH, aB: 70, fB: 86 })]] })
    s.actor({ ...MARIGOLD, held: null }, [[68.8, -60, 12], [71, -10, 12]], { from: 68.8, to: 78, face: 1, acts: [[71, 77, still({ ...REACH, aB: 70, fB: 86 })]] })

    // Happy to search, for a price
    const desk = [78.4, 120]
    s.prop(0, -52, desk, (c) => room(c, 280, 128, { seed: 25 }))
    s.prop(56, 4, desk, (c) => table(c, 78))
    s.actor(GALEHART, [[0, 62, -4]], { from: 78.8, to: 120, face: -1, acts: [[81, 100, talking(3)]] })
    s.actor(BONESEEKER, [[99.4, 200, 14], [101.6, 112, 14]], { from: 99.4, to: 120, face: t > 101.6 ? -1 : 0, acts: [[103, 119, talking(7)]] })
    party(s, [78.8, 119.8], { at: { odd: [-20, 16], samuel: [-62, 2], marigold: [-42, 34], chamel: [-92, 20] }, face: 1, looks: { odd: { ...ODD, hat: 'hood', cape: 44 } } })
    const wish = during(t, 91, 100)
    if (wish > 0) s.add(10, 4, (c) => { glow(c, 0, 0, 50, GOLD, 0.6); c.rotate(1.3); c.fillStyle = INK; c.beginPath(); c.moveTo(-3, 40); c.lineTo(-2.4, -34); c.lineTo(0, -44); c.lineTo(2.4, -34); c.lineTo(3, 40); c.fill(); c.fillRect(-13, 22, 26, 3.4) }, { y: 104, over: 40, alpha: wish })
    const other = during(t, 109.6, 119.6)
    if (other > 0) s.add(28, 6, (c) => { glow(c, 0, 0, 44, GOLD, 0.5); skull(c, 19) }, { y: 106 + Math.sin(t * 1.5) * 3, over: 40, alpha: other })

    // So charming a father
    s.prop(26, -20, [120.2, 134.6], (c) => chair(c, 1), { size: 1.4 })
    s.actor(PIRATE_KING, [[0, 26, -14]], { from: 120.4, to: 134.6, face: -1, acts: [[0, 123, still(SITTING)], [123, 135, still({ ...SITTING, lean: 26, head: 40, aF: 14, fF: 20 })]] })
    ;[[-30, 14], [-62, 0], [-88, 22], [84, 12]].forEach(([x, z], i) => s.actor({ ...PIRATES[i % 3], height: 34 + i * 4, beard: 0, child: true, held: null, seed: 170 + i }, [[0, x, z]], { from: 121.6 + i * 0.2, to: 134.6, face: x < 26 ? 1 : -1, acts: [[122.6, 126, still({ ...REACH, aF: 104, fF: 98 })]] }))
    const compass = during(t, 125.4, 134.6)
    if (compass > 0) {
      s.add(-8, 34, (c) => {
        c.fillStyle = '#dcc695'
        c.strokeStyle = INK
        c.lineWidth = 2
        c.beginPath()
        c.arc(0, 0, 24, 0, Math.PI * 2)
        c.fill()
        c.stroke()
        c.rotate(-0.35 + Math.sin(t * 3) * 0.12)
        c.lineCap = 'round'
        c.lineWidth = 4.4
        c.beginPath()
        c.moveTo(-10, 0)
        c.lineTo(1, -0.6)
        c.lineTo(14, 0.4)
        c.stroke()
      }, { y: 92, over: 60, alpha: compass })
    }

    // The woods play tricks on the mind
    for (const [i, [x, z, h]] of [[-168, -46, 130], [-112, -66, 160], [-46, -58, 140], [30, -72, 160], [96, -56, 140], [156, -48, 130]].entries()) {
      s.prop(x + Math.sin(t * 0.4 + i) * 7, z, [134.8 + i * 0.1, 160], (c) => tree(c, h, i + 51, { gnarl: 1.5, sway: Math.sin(t * 0.7 + i) * 0.03 }))
    }
    party(s, [135, 160], { at: { odd: [-8, 14], samuel: [-34, -2], marigold: [6, 34], chamel: [-30, 34] }, enter: -1, takes: 5, face: { odd: 1, samuel: -1, marigold: 1, chamel: -1 }, armed: [143, 200], acts: { all: [[150, 157, still({ ...FEAR, aF: 134, fF: 206, aB: 130, fB: 200, head: 20 })]] } })
    crowd(s, PIRATES, [[72, 6], [102, 24], [134, 2]], [141, 160], { enter: 1, takes: 2.4, face: t > 143.8 ? -1 : 0, acts: [[143.8, 150, still(GUARD)], [150, 157, still({ ...FEAR, aF: 134, fF: 206, head: 20 })]] })
    crowd(s, [SOLDIER, { ...PIRATES[1], hat: 'hood' }], [[-84, 4], [-112, 26], [-140, 0]], [141.2, 160], { enter: -1, takes: 2.4, face: t > 144 ? 1 : 0, acts: [[144, 150, still(GUARD)], [150, 157, still({ ...FEAR, aF: 134, fF: 206, head: 20 })]] })
    s.add(0, -60, (c) => voice(c, t), { alpha: during(t, 147.6, 160, 1.6, 1.4) * 0.95, size: 1.15, over: 1 })

    // Their faces, their names, and the word traitor
    s.prop(0, -56, [160.2, 199], (c) => shipCity(c, 330, 22, t, '#8f7a58'), { size: 1.2 })
    for (let i = 0; i < 4; i++) {
      const down = by(t, 161 + i * 0.7, 162.4 + i * 0.7)
      s.prop((i - 1.5) * 62, -16, [160.8 + i * 0.7, 199], (c) => { c.rotate(Math.sin(t * 1.1 + i) * 0.04 + (1 - down) * 0.8); poster(c, i) }, { size: 1.5, y: 66 + 90 * (1 - down), over: 1 })
    }
    if (t > 184) s.add(-31, -14, (c) => glow(c, 0, -26, 48, GOLD, 0.6), { y: 66, over: 1, alpha: during(t, 184, 198.6) })
    party(s, [160.6, 199], { at: { odd: [24, 20], samuel: [-26, 26], marigold: [0, 40], chamel: [66, 26] }, face: { odd: -1, samuel: 1, marigold: 1, chamel: -1 }, acts: { samuel: [[185, 198, still({ ...STAND, head: -20, aF: 96, fF: 150 })]] } })
    const theirs = during(t, 170.4, 184, 1, 1)
    if (theirs > 0) s.add(0, 0, (c) => ship(c, t, {}), { y: 158, size: 0.4, alpha: theirs, over: 60 })

    // Only that they were loud
    const cabin = [199.4, 213]
    s.prop(0, -52, cabin, (c) => room(c, 270, 124, { seed: 31 }))
    s.actor(FLAY, [[0, 40, 6]], { from: 199.6, to: 213, face: -1, acts: [[200.6, 212, talking(4)]], size: 1.08 })
    crowd(s, PIRATES, [[92, -8], [118, 20]], [199.8, 213], { face: -1 })
    party(s, [199.6, 213], { at: { odd: [-32, 16], samuel: [-70, 2], marigold: [-54, 36], chamel: [-104, 20] }, face: 1 })
    for (let i = 0; i < 4; i++) s.add(14 - i * 20, 20, (c) => { glow(c, 0, 0, 15, GOLD, 0.8); c.fillStyle = INK; c.beginPath(); c.arc(0, 0, 4, 0, 7); c.fill(); c.fillRect(-0.4, -15, 0.8, 12) }, { y: 70, over: 40, alpha: during(t, 206 + i * 0.3, 212.8) })

    // Their dear friend had not been idle
    const alley = [213.2, 275]
    s.prop(0, -54, alley, (c) => shipCity(c, 340, 33, t), { size: 1.25 })
    s.actor(KIRA, [[213, 64, 14], [230.4, 64, 14], [232, 34, 12], [246.6, 34, 12], [250.6, 210, 20]], {
      from: 214, to: 250.6, face: t < 246.6 ? -1 : 0,
      acts: [[222, 230, still({ ...STAND, head: 14, aF: 70, fF: 150 })], [232, 234.6, still({ ...REACH, w: 84 })], [246.8, 251, running]],
    })
    if (t > 223 && t < 230) s.add(56, 16, (c) => glow(c, 0, 0, 16, GOLD, 0.7 + 0.3 * Math.sin(t * 8)), { y: 52, over: 30, alpha: during(t, 223, 230) })
    s.actor(MERRICK, [[0, -8, 12]], { from: 224, to: 275, face: 1, acts: [[224, 232.6, still(STAND)], [232.6, 300, falling(FEAR, 232.8)]] })
    party(s, [235, 251], { at: { odd: [-56, 18], samuel: [-88, 2], marigold: [-74, 36], chamel: [-116, 22] }, enter: -1, takes: 2.4, face: 1, moves: Object.fromEntries([['odd', -56, 18], ['samuel', -88, 2], ['marigold', -74, 36], ['chamel', -116, 22]].map(([n, x, z]) => [n, [[247.4, x, z], [251, x + 230, z]]])) })
    // She would rather die than betray Valhedria
    const end = 261.6
    s.actor({ ...KIRA, held: null }, [[0, 44, 14]], { from: 251.2, to: 268, face: -1, acts: [[0, 257, still({ ...KNEEL, head: -4 })], [257, end, still({ ...KNEEL, head: -26, lean: -4 })], [end, 300, falling(KNEEL, end)]] })
    if (t > end - 0.1 && t < end + 2.6) {
      const k = span(t, end - 0.1, end + 2.6)
      s.add(42, 16, (c) => { glow(c, 0, 0, 24 + 60 * k, EMBER, 1 - k); glow(c, 0, 0, 18 + 20 * k, '255, 236, 190', 1 - k * 1.6); smoke(c, 0, 0, t, 5, { alpha: 0.8 * (1 - k), size: 18, rise: 60 }) }, { y: 38, over: 50 })
    }
    party(s, [251.4, 275], { at: { odd: [4, 20], samuel: [-44, 32], marigold: [-76, 28], chamel: [92, 26] }, face: { odd: 1, samuel: 1, marigold: 1, chamel: -1 }, acts: { all: [[end, end + 2.2, still(FEAR)]] } })
    // The dead can still be asked
    s.actor(BONESEEKER, [[266, -210, 6], [269.6, -34, 6]], { from: 266, to: 275, face: t > 269.6 ? 1 : 0, acts: [[270, 275, still(CAST)]] })
    if (t > 270) s.add(12, 12, (c) => { glow(c, 0, -8, 40, '255, 246, 220', 0.8); for (let i = 0; i < 5; i++) glow(c, Math.sin(t * 2 + i) * 10, -14 - ((t * 12 + i * 11) % 54), 7, '255, 246, 220', 0.7) }, { alpha: during(t, 270, 275), over: 20 })

    // It was not Mírgorûn that came
    for (const [i, [x, z, w, h]] of [[-140, -58, 54, 46], [-78, -76, 50, 52], [-14, -62, 56, 46], [52, -78, 54, 50], [118, -60, 52, 46]].entries()) {
      s.prop(x, z, [275.2 + i * 0.1, 302], (c) => { house(c, w, h, i, 1); flames(c, 0, -h - 6, w * 0.8, 100, t, i); smoke(c, 0, -h - 40, t, i, { alpha: 0.6, rise: 130, size: 24 }) })
    }
    if (t > 275 && t < 302) s.floor(EMBER, 280, 0.36 * during(t, 275, 302), 0, -30)
    const peel = by(t, 281.6, 285)
    ;[[-60, 8], [-20, 30], [24, 2], [66, 24], [104, 6]].forEach(([x, z], i) => {
      const own = clamp(peel * 1.6 - i * 0.12)
      s.actor({ ...SOLDIER, height: 68, build: 1.35, face: 'orc', eyes: '#c22417', cape: 50, seed: 180 + i }, [[0, x, z]], { from: 275.6, to: 286.6, face: -1, alpha: 1 - own })
      s.actor({ ...SOLDIER, seed: 180 + i }, [[0, x, z]], { from: 281, to: 297, face: -1, alpha: own, acts: [[288, 294, still({ ...REACH, w: 40 })]] })
    })
    // The same war that made a martyr of him
    s.actor(FAMOUS_BROTHER, [[0, 8, 8]], { from: 296.6, to: 303, face: 1, size: 1.12, acts: [[297, 303, still(CAST)]] })
    s.prop(8, -4, [297, 303], (c) => { glow(c, 0, -50, 80, EMBER, 0.7); flames(c, 0, -4, 60, 100, t, 12) })

    // Sit with that a moment
    party(s, [303, 323], {
      at: { odd: [24, 16], samuel: [-14, 4], marigold: [-34, 28], chamel: [60, 24] }, face: { odd: -1, samuel: 1, marigold: 1, chamel: -1 },
      acts: { samuel: [[303, 311, still({ ...KNEEL, head: 34, lean: 24 })]], all: [[303, 311, still({ ...STAND, head: 26 })]] },
    })
    // Nothing more. What could possibly go wrong?
    sea(319.6, 335, 0.5)
    s.prop(lerp(-140, 10, ease(span(t, 320, 334))), 4, [320, 335], (c) => { c.rotate(Math.sin(t) * 0.02); ship(c, t, { lit: 1 }) }, { size: 0.86, y: Math.sin(t * 1.2) * 2 })
    for (const [i, x] of [128, 158, 190].entries()) {
      s.prop(x, -46, [324 + i * 0.4, 335], (c) => { tree(c, 140, 61 + i, { gnarl: 1.2 }); c.translate(-26, -104); rope(c, 26, t, i) })
    }
    s.prop(60, 30, [323, 335], (c) => fog(c, 440, 120, t, 0.9), { over: 60 })
  },
}
