import { BONESEEKER, CHAMEL, CITIZENS, HANGED_KING, ODD_LATER, unarmed } from './cast'
import { ink } from './figures'
import { BOWED, FEAR, KNEEL, REACH, STAND, during, hash, lerp } from './motion'
import { GOLD, glow } from './props'
import { altar, cave, domes, ironDoor, rocks, rope, skull, skullWall } from './places'
import { HANGING, by, crowd, mood, party, talking } from './stagecraft'
import { DAY, DUSK, NIGHT, falling, still } from './theatre'

// Times are seconds into the recording 13-shavezkora

const looks = { odd: ODD_LATER }
const STEWARD = { height: 66, build: 0.86, hat: 'hood', robe: 1, sleeves: true }
const RULER = { ...HANGED_KING, crown: (p, q) => p.poly([[6, -7], [9, -15], [4, -11], [1, -18], [-3, -11.4], [-9, -15], [-8, -6]].map(q)) }

export const shavezkora = {
  length: 170,
  draw(s, t) {
    mood(s, [[0, DAY, 0.44, 350], [8, DUSK, 0.56, 330], [31.6, DUSK, 0.62, 300], [45, NIGHT, 0.76, 250], [58, NIGHT, 0.8, 280], [76, '244, 232, 202', 0.66, 320], [101.6, NIGHT, 0.74, 290], [131, NIGHT, 0.76, 280], [152, DUSK, 0.62, 330], [165.6, NIGHT, 0.7, 300]])

    // High in the eastern cliffs
    s.prop(-150, -50, [0.2, 8.6], (c) => rocks(c, 190, 190, 3, '#8f7a58', 0.5))
    s.prop(140, -46, [0.3, 8.6], (c) => rocks(c, 230, 220, 8, '#5d482f', 0.5))
    s.prop(96, -30, [1, 8.6], (c) => { ink(c, (p) => { p.poly([[-22, 0], [-22, -52], [0, -72], [22, -52], [22, 0]]) }); glow(c, 0, -26, 40, GOLD, 0.5) })
    // Shelf upon shelf of people who thought they had finished talking
    const hall = [8, 45.4]
    ;[-134, 0, 134].forEach((x, i) => s.prop(x, -58 + (i % 2) * -10, [8 + i * 0.3, 45.4], (c) => skullWall(c, 124, 150, i + 1, t, by(t, 13, 17) * (1 - by(t, 25, 28)))))
    party(s, [1, 45.2], {
      at: { odd: [-40, 18], samuel: [-84, 4], marigold: [-62, 36], chamel: [-14, 32] }, looks, enter: -1, takes: 5, face: 1,
      moves: { chamel: [[33, -14, 32], [36, 58, 10], [38.4, 92, -20]] }, acts: { samuel: [[34, 36, still({ ...REACH })], [36.4, 45, still({ ...STAND, head: 26 })]] },
      options: { chamel: { alpha: 1 - by(t, 37.4, 38.6) } },
    })
    s.actor(BONESEEKER, [[17.6, 200, 14], [20.4, 44, 14], [32, 44, 14], [33.4, 62, 26]], { from: 17.6, to: 45.2, face: t > 20.4 ? -1 : 0, acts: [[21, 30, talking(4)], [36.4, 40, still({ ...STAND, aF: 96, fF: 170, w: 178 })]] })
    s.prop(96, -34, [25.6, 45.4], (c) => { ink(c, (p) => { p.poly([[-30, 0], [-30, -74], [0, -98], [30, -74], [30, 0]]) }); c.fillStyle = '#8e1c14'; c.beginPath(); const drop = 0.4 + 0.6 * by(t, 28, 31.6); c.moveTo(0, -64); c.bezierCurveTo(12 * drop, -46, 10 * drop, -34, 0, -34); c.bezierCurveTo(-10 * drop, -34, -12 * drop, -46, 0, -64); c.fill() })

    // So far down
    const stairs = [45.4, 55.6]
    s.prop(0, -40, stairs, (c) => {
      ink(c, (p) => p.poly([[-240, 320], [-240, -4], ...Array.from({ length: 26 }, (_, i) => [-210 + Math.ceil(i / 2) * 30, -4 + Math.floor(i / 2) * 14]), [260, 164], [260, 320]]), { tone: '#33241a', gap: 0 })
      for (let i = 0; i < 4; i++) glow(c, -150 + i * 92, -78 + i * 43, 20, GOLD, 0.6 + 0.1 * Math.sin(t * 7 + i))
    }, { y: 100, over: -4 })
    const down = by(t, 45.6, 55)
    s.actor(unarmed(CHAMEL), [[45.4, -170, -36], [55.4, 150, -36]], { from: 45.6, to: 55.4, y: lerp(116, -36, down), shadow: 0, over: 6 })

    // The oldest of all skulls
    const vault = [55.4, 152]
    s.prop(0, -58, vault, (c) => cave(c, 420, 206, 23), { over: -8 })
    const says = [[59, 74], [82, 86], [94, 100], [110, 116], [141, 145]].some(([a, b]) => t > a && t < b)
    s.prop(70, -24, vault, (c) => altar(c, 78), { size: 1.15 })
    s.prop(70, -20, vault, (c) => {
      glow(c, 0, 0, 74, GOLD, says ? 0.6 + 0.25 * Math.sin(t * 6) : 0.35)
      skull(c, 27)
      for (const x of [-10.8, 10.8]) glow(c, x, -2.7, says ? 9 : 5, '255, 220, 150', says ? 1 : 0.6)
    }, { y: 62 + Math.sin(t * 1.1) * 1.5 })
    s.actor(unarmed(CHAMEL), [[55.6, -190, 20], [59, -64, 20]], { from: 55.4, to: 152, face: t > 59 ? 1 : 0, size: 1.15, acts: [[66.4, 72, still({ ...STAND, head: -10 })], [76, 82, still({ ...KNEEL, head: -12 })], [120, 124, still({ ...STAND, lean: -8 })], [135, 141, talking(3, 0.8)]] })
    // What the skull remembers is drawn above
    const memory = (from, to, draw) => { const k = during(t, from, to, 1, 1); if (k > 0) draw(k) }
    const shade = (look, x, extra = {}) => ({ look: { ...look, tone: '#4a3a29' }, x, extra })
    const above = (entries, from, to) => entries.forEach(({ look, x, extra }, i) => s.actor({ ...look, seed: 260 + i }, [[0, x, -44]], { from: from + i * 0.15, to, y: 104, shadow: 0, size: 0.72, over: 2, face: x < 0 ? 1 : -1, ...extra }))
    // Mercy
    above([shade(STEWARD, -62, { acts: [[0, 300, still({ ...KNEEL, aF: 96, fF: 130, aB: 92, fB: 128 })]] }), shade(STEWARD, -14), shade(STEWARD, 14), shade(STEWARD, 42)], 63, 76)
    // Stewards, their Father named them
    memory(76, 106, (k) => s.add(0, -50, (c) => glow(c, 0, 0, 44 + Math.sin(t * 2) * 3, '255, 252, 236', 1 - by(t, 102, 105)), { y: 178, alpha: k }))
    above([-126, -84, -42, 0, 42, 84].map((x) => shade(STEWARD, x, { acts: [[77, 82, still({ ...STAND, head: -20 })], [102.6, 110, still({ ...STAND, aF: 60, fF: 130, aB: 56, fB: 126 })]] })), 76.6, 112)
    // When you die you go to him, and through him
    memory(85, 95, (k) => {
      for (let i = 0; i < 12; i++) {
        const u = ((t - 85) * 0.13 + i / 12) % 1
        s.add(lerp(-150, 150, u), -42, (c) => glow(c, 0, 0, 7, '255, 252, 236', Math.sin(u * Math.PI)), { y: 152 + Math.sin(u * 6.28 * 2) * 14, alpha: k, over: 8 })
      }
    })
    above([shade(RULER, 0, { size: 0.86 })], 96, 102)
    // Some of the family agreed, and some did not
    above([shade(RULER, 22, { size: 0.84, face: -1, acts: [[122, 126, still({ ...REACH, aF: 96, fF: 94 })]] }), shade(STEWARD, -30, { face: 1, acts: [[120, 123, still(FEAR)], [123, 200, falling(FEAR, 123.4)]] })], 112.4, 132)
    // Where would your souls go then?
    memory(132, 152, (k) => {
      for (let i = 0; i < 26; i++) {
        const a = (i / 26) * Math.PI * 2 + t * 0.35
        const lost = by(t, 138, 142) * (1 - by(t, 145, 148))
        s.add(Math.cos(a) * (64 + lost * 70 * hash(i)) - 10, -42, (c) => glow(c, 0, 0, 6.5, '255, 252, 236', 0.9 - 0.6 * lost), { y: 142 + Math.sin(a) * (26 + lost * 40 * hash(i + 3)), alpha: k, over: 8 })
      }
    })

    // The other skulls filled in the rest
    ;[-150, 150].forEach((x, i) => s.prop(x, -60, [152.2, 166], (c) => skullWall(c, 104, 158, i + 6, t, 1)))
    ;[[-70, 40, 60, 1], [-26, 34, 88, 2], [22, 42, 72, 4], [70, 36, 60, 5]].forEach(([x, w, h, seed], i) => s.prop(x, -56, [152.6 + i * 0.1, 163.4], (c) => domes(c, w, h, seed, '#8f7a58')))
    s.actor(RULER, [[0, 0, 12]], { from: 152.6, to: 158.4, face: -1, size: 1.1, acts: [[153, 157.8, still({ ...REACH, aF: 96, fF: 98 })]] })
    crowd(s, CITIZENS, [[-54, 22], [-84, 8], [52, 24], [82, 8]], [152.8, 158.4], { face: 1, held: null, acts: [[154, 158, () => ({ ...BOWED, bound: true })]] })
    const hung = (x, h, look, i) => {
      s.prop(x, -10, [158 + i * 0.2, 163.6], (c) => { ink(c, (p) => { p.limb([-22, 0], [-22, -h], 1.9, 1.6); p.limb([-24, -h + 3], [12, -h], 1.7, 1.3) }); c.translate(4, -h); rope(c, 14, t, i) })
      s.actor({ ...look, held: null }, [[0, x + 4 - Math.sin(t * 0.9 + i * 2.1) * 1.2, -8]], { from: 158.4 + i * 0.2, to: 163.6, face: i % 2 ? 1 : -1, y: h - 21 - look.height, shadow: 0, acts: [[0, 300, () => HANGING]] })
    }
    if (t > 157.6 && t < 164) { hung(0, 146, RULER, 0); hung(-66, 104, CITIZENS[1], 1); hung(66, 104, CITIZENS[2], 2) }
    // Until four helpful people came along
    s.prop(20, -30, [163.4, 176], (c) => ironDoor(c, 100, 118, 0, 0))
    party(s, [166.6, 176], { at: { odd: [-34, 18], samuel: [-76, 4], marigold: [-56, 36], chamel: [-104, 22] }, looks, enter: -1, takes: 2.4, face: 1 })
  },
}
