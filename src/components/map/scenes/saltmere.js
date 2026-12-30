import { BARON, BLIGHTED, BRECCA, CITIZENS, KIRA, MERRICK, ODD, SAILORS, SOLDIER, unarmed } from './cast'
import { GUARD, KNEEL, LIE, REACH, STAND, clamp, during, ease, lerp, span } from './motion'
import { quadruped } from './beasts'
import { DARK, glow, house, ship, waves } from './props'
import { bed, blanket, docks, fog, mill, rain, room, table } from './places'
import { SITTING, by, crowd, duel, mood, party, talking } from './stagecraft'
import { DUSK, NIGHT, running, still } from './theatre'

// Times are seconds into the recording 05-saltmere

export const saltmere = {
  length: 139,
  portraits: { 'Brecca “Stray Wolf” Nyvrlight': 63 },
  draw(s, t) {
    mood(s, [[0, NIGHT, 0.4], [24.6, DUSK, 0.62, 280], [36, NIGHT, 0.42], [47.6, DUSK, 0.6, 300], [69, DUSK, 0.46], [80, NIGHT, 0.7, 290], [89, DUSK, 0.52], [94.6, NIGHT, 0.5, 350], [126, NIGHT, 0.6, 360]])
    const sea = (from, to, depth = 0) => [-8, 14, 34, 54].forEach((z, i) => s.prop(0, z + depth, [from, to], (c) => waves(c, 280 - i * 12, t, i, 0.4 + 0.06 * i)))

    // Salt, fish, and a storm rolling in
    const street = [0.2, 24.4]
    for (const [i, [x, z, w, h]] of [[-140, -58, 56, 48], [-80, -76, 52, 52], [-20, -62, 56, 44], [40, -78, 52, 50]].entries()) s.prop(x, z, [0.2 + i * 0.12, 24.4], (c) => house(c, w, h, i + 2))
    s.prop(148, -20, street, (c) => docks(c, 130))
    s.prop(160, -34, street, (c) => ship(c, t, { furled: 1 }), { size: 0.7, y: Math.sin(t) * 2 })
    s.prop(168, -8, street, (c) => waves(c, 120, t, 2, 0.5))
    for (const wet of [[0.2, 24.2], [36.2, 47.4]]) s.prop(0, 20, wet, (c) => rain(c, 420, 210, t, 0.4), { over: 60 })
    // Nobody asked for them
    s.actor(BLIGHTED[0], [[0, -34, -4]], { from: 6, to: 24.2, face: 1, acts: [[0, 99, still(LIE)]] })
    s.actor(BLIGHTED[1], [[0, 26, 0]], { from: 6.4, to: 24.2, face: -1, acts: [[0, 99, still({ ...KNEEL, head: 34, lean: 24 })]] })
    s.actor(CITIZENS[1], [[6.6, 150, 22], [16.6, -230, 26]], { from: 6.4, to: 16 })
    s.actor(CITIZENS[2], [[8.4, -230, 36], [19, 220, 34]], { from: 8.4, to: 18.6 })
    party(s, [1.6, 24], {
      at: { odd: [-86, 20], samuel: [-134, 4], marigold: [-112, 34], chamel: [-160, 24] }, enter: -1, takes: 4, face: 1,
      moves: { odd: [[14.6, -86, 20], [17, -46, 12]] }, acts: { odd: [[17.4, 23.6, still(KNEEL)]] },
    })

    // A young man, pale as chalk
    const inn = [24.6, 36]
    s.prop(0, -46, inn, (c) => room(c, 220, 116, { shelves: false }))
    s.prop(30, 0, inn, (c) => bed(c), { size: 1.25 })
    s.prop(35, 1, inn, (c) => blanket(c), { size: 1.25, over: 4 })
    s.actor({ ...MERRICK, coat: 0, robe: 0.2, cape: 0 }, [[0, 43, 1]], {
      from: 24.8, to: 36, face: 1, y: 12, over: 2, shadow: 0,
      acts: [[0, 99, (now) => ({ ...LIE, head: Math.sin(now * 1.7) * 8, aF: -12 + Math.max(0, Math.sin(now * 2.2)) * 50 })]],
    })
    if (t > 33 && t < 36) s.add(48, 2, (c) => { for (let i = 0; i < 5; i++) glow(c, -44 + i * 13, -62 - i * 7 - (t - 33) * 5, 9, DARK, 0.5) }, { over: 20 })
    s.actor(CITIZENS[3], [[0, -52, 16]], { from: 24.8, to: 36, face: -1, acts: [[25, 36, talking(1)]] })
    party(s, [25, 36], { at: { odd: [-88, 14], samuel: [-116, 4], marigold: [-104, 36], chamel: [-146, 20] }, face: 1 })

    // One day he was simply gone
    const pier = [36.4, 47.6]
    s.prop(-20, -8, pier, (c) => docks(c, 260))
    sea(36.2, 47.6, 8)
    s.actor(SAILORS[1], [[0, -10, -9]], { from: 36.6, to: 47.4, face: 1, y: 11, acts: [[37, 47, still({ ...REACH, aF: 96, fF: 92 })]] })
    party(s, [36.6, 47.4], { at: { odd: [-60, -9], samuel: [-92, -11], marigold: [-78, -7], chamel: [-122, -9] }, face: 1, options: { odd: { y: 11 }, samuel: { y: 11 }, marigold: { y: 11 }, chamel: { y: 11 } }, cosmos: false })
    s.actor(MERRICK, [[0, 84, -12]], { from: 37.4, to: 46.6, face: 1, y: 11, alpha: 0.5 * (1 - by(t, 44, 46.4)) })

    // Loud stories attract interesting ears
    const tavern = [47.8, 69]
    s.prop(0, -52, tavern, (c) => room(c, 260, 118, { seed: 11 }))
    s.prop(0, 8, tavern, (c) => table(c, 74))
    s.actor({ ...KIRA, held: null }, [[0, 0, 7]], { from: 48.2, to: 69, face: t % 5 < 2.5 ? 1 : -1, y: 26, over: -2, acts: [[48, 69, talking(6)]] })
    party(s, [48, 69], { at: { odd: [-62, 16], samuel: [-92, 2], marigold: [-54, 36], chamel: [62, 22] }, face: { odd: 1, samuel: 1, marigold: 1, chamel: -1 }, acts: { chamel: [[52, 62, talking(3)]] } })
    crowd(s, [SAILORS[0], CITIZENS[2]], [[98, 0], [124, 26]], [48.4, 69], { face: -1 })
    s.actor(unarmed(BRECCA), [[61.6, 210, 36], [64.6, 34, 38]], { from: 61.4, to: 69, face: t > 64.6 ? -1 : 0, acts: [[65.4, 69, talking(2)]] })

    // Some debts are not paid in coin
    const burnock = [69.4, 95]
    s.prop(96, -56, burnock, (c) => mill(c, t), { size: 1.3 })
    s.actor(t < 80 ? unarmed(BRECCA) : BRECCA, [[70, -8, 14], [82.6, -8, 14], [84, -28, 14], [89, -28, 14]], { from: 74.6, to: 89.2, face: 1, acts: [[76, 79.4, talking(1, 0.7)], [80, 84.4, still({ ...STAND, lean: 34, head: 26, aF: 50, fF: 120, aB: 60, fB: 126 })]] })
    s.actor(t < 84 ? unarmed(BARON) : BARON, [[70, 26, 14], [83, 26, 14], [85, 52, 14]], { from: 71.4, to: 89.2, face: -1, acts: [[76, 79.4, talking(4, 0.7)], [83.2, 89, still(GUARD)]] })
    // The kind of affliction that howls
    const howl = during(t, 80, 88.6, 1.8, 1.4)
    if (howl > 0) s.add(-34, -30, (c) => { c.rotate(-0.42); quadruped(c, t, { size: 2.7, tone: '#2a1c12' }) }, { alpha: 0.9 * howl })
    duel(s, BRECCA, BARON, [6, 14], [90, 93.2], { lies: 95.2 })
    party(s, [70, 95], { at: { odd: [-86, 16], samuel: [-122, 2], marigold: [-104, 36], chamel: [-150, 20] }, face: 1 })

    // He had a ship waiting. Not his ship.
    const away = ease(span(t, 116.6, 126))
    s.prop(0, -36, [95.2, 116.8], (c) => docks(c, 420))
    sea(95, 141, -4)
    const sway = Math.sin(t * 1.2) * 2
    s.prop(lerp(64, 0, away), -14, [95.4, 141], (c) => { c.rotate(Math.sin(t * 0.9) * 0.02); ship(c, t, { furled: 1 - by(t, 114, 119) }) }, { size: lerp(1.05, 1.35, away), y: sway })
    // Hats pulled low. Must have been a long night.
    ;[-128, -92].forEach((x, i) => s.actor({ ...SOLDIER, hat: 'cap', held: null, seed: 60 + i }, [[0, x, -34]], { from: 99.6 + i * 0.3, to: 117, face: i ? -1 : 1, y: 11, acts: [[0, 200, still({ ...SITTING, lean: -10, head: 44, aF: 20, fF: 60, aB: 14, fB: 50 })]] }))
    crowd(s, [SOLDIER], [[-120, -30], [-150, -26], [-176, -34]], [106.6, 118.6], { enter: -1, takes: 5, y: 11, acts: [[106, 112, running], [112, 118.6, still({ ...REACH, w: 100 })]] })
    const deck = lerp(27, 34, away)
    const aboard = [[ODD, -30], [BRECCA, 58]]
    aboard.forEach(([look, x]) => s.actor(unarmed(look), [[0, x + lerp(64, 0, away), -14]], { from: 111 + x * 0.004, face: -1, y: deck + sway, size: 0.72, over: 3, shadow: 0 }))
    party(s, [96, 111.4], { at: { odd: [-24, -30], samuel: [-54, -32], marigold: [-40, -28], chamel: [-72, -30] }, enter: -1, face: 1, cosmos: false, options: { odd: { y: 11 }, samuel: { y: 11 }, marigold: { y: 11 }, chamel: { y: 11 } } })
    party(s, [111.4, 141], { at: { samuel: [-8, -14], marigold: [12, -14], chamel: [30, -14] }, without: ['odd'], face: -1, cosmos: false, options: Object.fromEntries(['samuel', 'marigold', 'chamel'].map((n) => [n, { y: deck + sway, size: 0.72, over: 3, shadow: 0 }])) })
    // One extra passenger, snoring among the ropes
    s.actor({ ...KIRA, held: null }, [[0, 44 + lerp(64, 0, away), -14]], { from: 117.6, face: 1, y: deck + sway, size: 0.72, over: 6, shadow: 0, acts: [[0, 200, still(LIE)]] })
    s.prop(0, 30, [125, 141], (c) => fog(c, 460, 130, t, clamp(by(t, 126, 133))), { over: 60 })
  },
}
