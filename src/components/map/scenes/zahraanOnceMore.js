import {
  ARCHMAGE, ATHENODORUS, AVALLA, BLIGHTED, BROTHER, CHAMEL, CHILDREN, CLOAK, ERASMUS, ODD_LATER, PRINCE, QAR, SAMUEL, WIDOW, unarmed,
} from './cast'
import { INK, ink } from './figures'
import { BOWED, CAST, FEAR, GUARD, KNEEL, REACH, STAND, blend, during, hash } from './motion'
import { quadruped, umbrial } from './beasts'
import { GOLD, glow, heavenly } from './props'
import { bookshelf, dunes, huntersMap, palm, pillar, table, tapestry } from './places'
import { skimmer } from '../ink/skimmers'
import { SITTING, by, crowd, duel, mood, party, revival, stones, talking } from './stagecraft'
import { DAY, DUSK, NIGHT, falling, still } from './theatre'
import { city } from './zahraan'

// Times are seconds into the recording 14-zahraan-once-more

const looks = { odd: ODD_LATER }
const at = { odd: [-24, 16], samuel: [-66, 2], marigold: [-46, 34], chamel: [-94, 22] }

function camp(s, [from, to]) {
  ;[-150, -92, 96, 154].forEach((x, i) => s.prop(x, -50, [from + i * 0.1, to], (c) => pillar(c, 116, { broken: i % 2 })))
}

export const zahraanOnceMore = {
  length: 227,
  portraits: { 'Prince Akram al-Nadir': 2, 'Archmage Aeron Thalor': 22, 'Lady Avalla Deseo': 114, 'Cloak': 117, 'Qar': 130, 'Athenodorus': 170 },
  draw(s, t) {
    mood(s, [[0, DUSK, 0.44, 340], [4.6, NIGHT, 0.68, 270], [18, DAY, 0.44, 330], [55, NIGHT, 0.66, 310], [73, DUSK, 0.5, 330], [83, DUSK, 0.6, 300], [99, NIGHT, 0.72, 280], [113, DUSK, 0.62, 300], [128, NIGHT, 0.72, 290], [155, NIGHT, 0.82, 220], [167, NIGHT, 0.7, 300], [176.6, DUSK, 0.66, 270], [192, NIGHT, 0.56, 370], [204, DUSK, 0.6, 290]])
    const palace = (from, to) => [-160, -100, 100, 160].forEach((x, i) => s.prop(x, -56, [from + i * 0.08, to], (c) => pillar(c, 130, { tone: '#8f7a58' })))

    // Lives on the table
    palace(0.2, 5)
    s.actor(unarmed(PRINCE), [[0, 54, 10]], { from: 0.2, to: 5, face: -1, acts: [[0, 5, talking(1, 0.6)]] })
    party(s, [0.2, 5], { at, looks, face: 1 })
    s.prop(18, 10, [5, 18.4], (c) => { table(c, 56); glow(c, 0, -62, 48, GOLD, 0.6); for (const [x, r] of [[-11, 0.2], [4, 0.6], [13, -0.3]]) { c.save(); c.translate(x, -30); c.rotate(r); c.fillStyle = '#efe0b8'; c.strokeStyle = INK; c.lineWidth = 0.7; c.fillRect(-3, -3, 6, 6); c.strokeRect(-3, -3, 6, 6); c.restore() } })
    s.actor({ ...BLIGHTED[1], hat: 'hood', cape: 40 }, [[0, 58, 8]], { from: 5.2, to: 18.4, face: -1, acts: [[0, 200, (now) => ({ ...SITTING, aF: 60 + Math.max(0, Math.sin(now * 1.8)) * 30, fF: 88 })]] })
    crowd(s, BLIGHTED, [[-20, 6], [8, 34], [92, 30]], [5.4, 18.4], { face: 1, acts: [[0, 200, still({ ...STAND, lean: 16, head: 24, aF: 30, fF: 120 })]] })
    s.actor(unarmed(ODD_LATER), [[5, -210, 20], [9, -72, 20]], { from: 5, to: 18.4, face: 1 })

    // A very polite picture of him
    palace(18.4, 73.6)
    s.actor(unarmed(PRINCE), [[0, -4, -12]], { from: 18.6, to: 73.6, face: 1, size: 1.05, acts: [[39, 45.6, talking(2, 0.7)]] })
    party(s, [18.6, 73.6], { at: { samuel: [-66, 2], marigold: [-44, 34], chamel: [-96, 22] }, without: ['odd'], face: 1, acts: { all: [[59, 70, still({ ...FEAR, aF: 70, fF: 140, head: -22 })]] } })
    const flicker = 0.78 + 0.1 * Math.sin(t * 11)
    s.actor(ARCHMAGE, [[0, 82, 16]], { from: 20.6, to: 74, face: -1, size: 1.3, alpha: flicker, acts: [[21, 28, still(STAND)], [36, 39, talking(5)], [46, 55, talking(5)], [55.4, 66, still({ ...CAST, w: 178 })]] })
    if (t > 20 && t < 74.4) s.add(82, 15, (c) => glow(c, 0, -36, 62, '255, 246, 220', 0.6), { alpha: during(t, 20.6, 74), over: -2 })
    ;[[122, 0], [148, 24], [112, 40]].forEach(([x, z], i) => s.prop(x, z, [26 + i * 0.7, 74], (c) => umbrial(c, t, i * 2), { size: 1.1 }))
    // The people they love, one by one
    const loved = [WIDOW, CHILDREN[0], CHILDREN[1], BROTHER, { ...SAMUEL, height: 53, coat: 0, sheath: null, robe: 1, hat: 'long' }]
    loved.forEach((look, i) => {
      const k = during(t, 58.6 + i * 1.7, 71.6, 1, 1)
      if (k <= 0) return
      const x = (i - 2) * 46
      s.add(x, -34, (c) => glow(c, 0, 0, 32, '255, 246, 220', 0.9), { y: 128 + Math.sin(t + i) * 3, alpha: k, over: 40 })
      s.actor({ ...look, held: null, cape: 0, robe: 1, seed: 270 + i }, [[0, x, -33]], { from: 58 + i * 1.7, to: 71.8, face: i % 2 ? 1 : -1, y: 128 - look.height * 0.34, size: 0.72, shadow: 0, over: 41 })
    })

    // So Chámel stormed off alone
    city(s, [73.8, 83.4])
    party(s, [73.8, 83.4], { at: { samuel: [-66, 2], marigold: [-44, 34], odd: [-20, 14] }, looks, without: ['chamel'], face: 1 })
    s.actor(unarmed(CHAMEL), [[74, -90, 22], [79, -10, 26], [83.4, 200, 20]], { from: 73.8, to: 83.2 })
    // Old thread knows the strangest things
    const school = [83.6, 104]
    s.prop(-150, -54, school, (c) => bookshelf(c, 84, 118, 4))
    s.prop(156, -54, school, (c) => bookshelf(c, 80, 118, 9))
    s.prop(20, -46, [84, 104], (c) => { c.translate(0, -26); tapestry(c, 150, 122) })
    s.actor(unarmed(CHAMEL), [[83.8, -200, 20], [87, -40, 16], [90, 6, 14]], { from: 83.8, to: 104, face: t > 90 ? 1 : 0, acts: [[90.4, 95, still({ ...REACH, aF: 104, fF: 110, head: -16 })], [101.6, 104, still(FEAR)]] })
    crowd(s, [CLOAK, { ...ERASMUS, hat: 'hood' }], [[-74, 24], [-112, 8]], [97.6, 104], { enter: -1, takes: 3, face: 1 })

    // Nothing that would ever come back to bite them
    const strands = during(t, 103.6, 113.4)
    if (strands > 0) {
      for (let i = 0; i < 4; i++) s.add((i - 1.5) * 46, 10, (c) => { glow(c, 0, 0, 24, GOLD, 0.45); c.strokeStyle = INK; c.lineWidth = 1.1; c.beginPath(); c.moveTo(-15, 0); c.bezierCurveTo(-5, -12 + Math.sin(t * 2 + i) * 6, 5, 12, 15, Math.sin(t * 3 + i) * 4); c.stroke() }, { y: 66 + Math.sin(t * 1.3 + i) * 5, alpha: strands, over: 20, size: 1.3 })
    }
    // Bounty hunters, with a map for each of them
    const pact = [113.4, 128.6]
    camp(s, pact)
    ;[[ATHENODORUS, -72, -8], [QAR, -14, -16], [ERASMUS, 46, -14], [AVALLA, 88, 0], [CLOAK, 126, -12]].forEach(([look, x, z], i) => s.actor(look, [[0, x, z]], { from: 113.6 + i * 0.35, to: 128.4, face: x < 0 ? 1 : -1 }))
    for (let i = 0; i < 4; i++) s.prop((i - 1.5) * 78, 34, [118.6 + i * 0.5, 128.4], (c) => huntersMap(c, t + i, -0.6 + i * 0.5 + Math.sin(t * 0.8 + i) * 0.7), { y: 30, over: 20, size: 0.78 })

    // The Pact had their Bard
    const lair = [128.4, 176.6]
    camp(s, lair)
    s.actor(QAR, [[128.8, 54, 8], [150, 54, 8], [151.6, 24, 12], [156, 24, 12], [160, 230, 0]], { from: 128.6, to: 160, face: t < 156 ? -1 : 0, acts: [[130, 134, talking(4, 0.7)], [145.4, 150, still({ ...REACH, w: 60 })], [151.4, 153.6, still({ ...REACH, lean: 22, w: 88 })]] })
    ;[[96, 28, 1.05], [126, -6, 0.95], [-34, -26, 0.9]].forEach(([x, z, size], i) => s.prop(x + 130 * by(t, 156.4, 160), z, [129.4 + i * 0.5, 160], (c) => quadruped(c, t + i, { gait: t > 156 ? t * 9 : 0, ghost: true, tone: '#2a1c12' }), { size, flip: t < 156 && i < 2, alpha: 0.85, shadow: 16 }))
    s.prop(0, 10, [134, 152.4], (c) => ink(c, (p) => { p.limb([0, 0], [0, -76], 2.2, 1.9); p.cut([[-2, -44], [2, -44]], 1.6, undefined, 0.8) }))
    s.actor({ ...unarmed(CHAMEL), coat: 0, robe: 0.1, pattern: false, sashes: false, violin: false }, [[0, 4, 12]], {
      from: 134, to: 166.6, face: 1,
      acts: [[0, 148.4, (now) => ({ ...BOWED, bound: true, head: 44 + Math.sin(now * 1.4) * 4 })], [148.4, 152.4, () => ({ ...BOWED, bound: true, head: -10, lean: 6 })], [152.4, 162, falling(BOWED, 152.6, 0.8)], [162, 170, (now) => blend({ ...STAND, fall: 1 }, STAND, by(now, 163, 165.4))]],
    })
    party(s, [142.4, 176.4], {
      at: { odd: [-44, 18], samuel: [-86, 4], marigold: [-66, 36] }, without: ['chamel'], looks, enter: -1, takes: 2.6, face: 1, armed: [145, 176],
      moves: { marigold: [[154.6, -66, 36], [156, -18, 24]] },
      acts: { odd: [[145.4, 151.6, still(GUARD)], [152.4, 155, still(FEAR)], [155.4, 162, still(KNEEL)]], samuel: [[145.4, 151.6, still(CAST)], [152.4, 155, still(FEAR)]], marigold: [[145.4, 151.6, still(CAST)], [156, 162, still(KNEEL)]] },
    })
    stones(s, [155.4, 167.4], { spent: 2, when: 159.6 })
    revival(s, [157.4, 165], 4, 14)
    s.actor(unarmed(CHAMEL), [[0, 4, 12]], { from: 166.2, to: 176.4, face: 1 })
    duel(s, null, ATHENODORUS, [40, 16], [168.4, 174], { lies: 176.8 })

    // A sword with a small voice inside it
    s.prop(0, 4, [176.8, 186.6], (c) => {
      glow(c, 0, -14, 70, GOLD, 0.5 + 0.1 * Math.sin(t * 3))
      ink(c, (p) => { p.poly([[-4, 34], [-3.4, -50], [0, -64], [3.4, -50], [4, 34]]); p.poly([[-19, 32], [-19, 37], [19, 37], [19, 32]]); p.limb([0, 37], [0, 54], 2.4, 2); p.cut([[0, 28], [0, -48]], 1.2, '#ffe3a0', 0.9) }, { gap: 0 })
    }, { y: 70 + Math.sin(t * 1.4) * 3 })
    s.actor({ ...CHILDREN[1], height: 40, child: false, tone: '#fbf0cf', robe: 1 }, [[0, 0, 6]], { from: 181, to: 186.6, face: 1, y: 62, size: 0.72, alpha: 0.75, shadow: 0, over: 4 })

    // A quiet walk into the desert
    palace(186.6, 192.4)
    s.actor(unarmed(PRINCE), [[0, 56, 10]], { from: 186.6, to: 192.4, face: -1, acts: [[187, 192, talking(2, 0.7)]] })
    party(s, [186.6, 192.4], { at, looks, face: 1 })
    const night = [192.6, 204.4]
    s.prop(0, -62, night, (c) => dunes(c, 480, 62, 8, t))
    s.prop(-96, -70, night, (c) => heavenly(c, 162, 'moon', t))
    s.prop(130, -44, night, (c) => palm(c, 104, 6, t))
    s.prop(150, -10, [198, 204.4], (c) => skimmer(c, t, { sail: 0 }), { size: 0.9, shadow: 30 })
    party(s, [192.6, 204.4], { at: { odd: [-104, 14], samuel: [-150, 2], marigold: [-128, 32], chamel: [-176, 20] }, looks, moves: Object.fromEntries([['odd', -104, 14], ['samuel', -150, 2], ['marigold', -128, 32], ['chamel', -176, 20]].map(([n, x, z]) => [n, [[192.8, x, z], [204, x + 170, z]]])) })
    // Seal unbroken
    palace(204.6, 231)
    s.actor(unarmed(PRINCE), [[0, 74, 10]], { from: 204.6, face: -1, acts: [[205.4, 214, still(REACH)], [220, 226, still({ ...STAND, aF: 40, fF: 110 })]] })
    party(s, [204.6, 231], { at: { odd: [-40, 16], samuel: [-72, 2], marigold: [-58, 36], chamel: [-104, 22] }, looks, face: 1 })
    s.prop(8, 20, [205.6, 231], (c) => {
      glow(c, 0, 0, 58, GOLD, 0.4)
      c.rotate(Math.sin(t * 0.8) * 0.05)
      c.fillStyle = '#ead9ae'
      c.strokeStyle = INK
      c.lineWidth = 1.4
      c.beginPath(); c.rect(-31, -20, 62, 40); c.fill(); c.stroke()
      c.beginPath(); c.moveTo(-31, -20); c.lineTo(0, 6); c.lineTo(31, -20); c.stroke()
      c.fillStyle = '#8e1c14'
      c.beginPath(); for (let i = 0; i < 14; i++) { const r = 7.4 + hash(i) * 1.8; c.lineTo(Math.cos(i * 0.449) * r, 4 + Math.sin(i * 0.449) * r) } c.fill()
    }, { y: 100 + Math.sin(t * 1.2) * 3, over: 40 })
  },
}
