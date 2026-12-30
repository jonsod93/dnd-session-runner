import { CITIZENS, FRIEND, GUARD_LOOK, HIGH_PRIEST, HIGH_PRIEST_TURNED, ODD, ODD_LATER, PRIEST, PRINCE, SOLDIER, SOUP, unarmed } from './cast'
import { INK, ink } from './figures'
import { CAST, FEAR, GUARD, KNEEL, LIE, REACH, STAND, during, lerp, span } from './motion'
import { quadruped, rootSpirit } from './beasts'
import { GOLD, glow, heavenly, shard } from './props'
import { arena, cave, domes, glassTomb, pillar, table } from './places'
import { SITTING, by, crowd, duel, mood, party, talking } from './stagecraft'
import { DAY, DUSK, NIGHT, falling, still } from './theatre'

// Times are seconds into the recordings 12-zahraan and 14-zahraan-once-more

const SKYLINE = [[-176, 44, 70, 1], [-130, 36, 104, 2], [-84, 48, 82, 4], [-34, 38, 128, 5], [22, 54, 98, 7], [76, 38, 122, 8], [124, 48, 80, 10], [172, 40, 100, 11]]
export function city(s, [from, to], tone) {
  SKYLINE.forEach(([x, w, h, seed], i) => s.prop(x, -72 + (i % 2) * 10, [from + i * 0.12, to], (c) => domes(c, w, h, seed, i % 2 ? tone ?? '#5d482f' : '#8f7a58')))
}

// A severed hand is a small thing, seen from far away
function hand(ctx) {
  ink(ctx, (p) => {
    p.poly([[-9, 1], [-9, -3.4], [0, -4.6], [2, -3], [2, 1]])
    for (let i = 0; i < 4; i++) p.limb([1, -3.6 + i * 1.3], [8.4 - Math.abs(i - 1.4), -4 + i * 1.7], 0.9, 0.6)
    p.limb([-3, -4], [2, -8], 1, 0.7)
  }, { gap: 0.6 })
}

const at = { odd: [-22, 16], samuel: [-66, 2], marigold: [-44, 34], chamel: [-94, 22] }

export const zahraan = {
  length: 175,
  portraits: { 'Prince Akram al-Nadir': 19, 'Glint': 27, 'Zahir Ilyas': 36, 'Soup': 62, "Rhazim A'thor": 91, 'Ygzereth': 97 },
  draw(s, t) {
    mood(s, [[0, DAY, 0.24, 390], [15.4, DAY, 0.34, 360], [55, DUSK, 0.52, 310], [68, DUSK, 0.5, 330], [78, NIGHT, 0.72, 300], [104, '250, 240, 214', 0.6, 320], [108.6, DAY, 0.36, 350], [118, DUSK, 0.54, 330], [129, DUSK, 0.68, 290], [150, DUSK, 0.54, 320], [158, DAY, 0.44, 330], [171, NIGHT, 0.6, 290]])

    // Armies still trapped inside the glass
    const plain = [0.2, 15.6]
    city(s, [1.6, 15.6])
    s.prop(-108, -60, [0.4, 15.6], (c) => heavenly(c, 168, 'sun', t))
    s.prop(-62, -62, [2.4, 15.6], (c) => heavenly(c, 146, 'sun', t + 3), { size: 0.62 })
    ;[[-168, 8, 84], [-120, -20, 70], [104, 4, 92], [150, -22, 74], [176, 24, 80]].forEach(([x, z, h], i) => {
      s.actor({ ...SOLDIER, seed: 250 + i }, [[0, x, z]], { from: 0.2, to: 15.6, face: i % 2 ? 1 : -1, alpha: 0.62, acts: [[0, 99, () => (i % 2 ? GUARD : { ...FEAR, w: 150 })]] })
      s.prop(x, z + 1, plain, (c) => glassTomb(c, h, i + 1), { alpha: 0.85 })
    })
    party(s, [1.4, 15.6], {
      at: { odd: [20, 14], samuel: [-34, 0], marigold: [-6, 32], chamel: [-62, 20] }, enter: -1, takes: 7, face: { odd: -1, samuel: 1, marigold: 1, chamel: 1 },
      acts: { marigold: [[10.6, 20, falling({ ...STAND, lean: -10, head: -14 }, 10.8)]], odd: [[12, 16, still(KNEEL)]], samuel: [[12, 16, still(KNEEL)]] },
    })

    // A lovely way to say hello
    const ring = [15.8, 55]
    s.prop(0, -64, ring, (c) => arena(c, 430, 118))
    crowd(s, CITIZENS, [[-150, -62], [-112, -62], [-74, -62], [72, -62], [112, -62], [150, -62]], [17, 55], { y: 124, size: 0.7, shadow: 0, face: 1 })
    for (let i = 0; i < 9; i++) s.prop((i - 4) * 44 + Math.sin(t * 0.8 + i) * 14, 14 + (i % 3) * 16, [23, 35.4], (c) => glow(c, 0, 0, 34, '120, 92, 56', 0.45, 0.3), { over: -30 })
    s.actor(t < 35 ? PRINCE : unarmed(PRINCE), [[0, 62, 14], [23, 62, 14], [24.4, 34, 16], [34.4, 34, 16], [36, 62, 12]], { from: 18, to: 55, face: -1, size: 1.05, acts: [[24.6, 34.2, still(GUARD)], [37, 44, talking(1, 0.6)], [44, 48.4, still({ ...STAND, aF: 70, fF: 150, lean: -4 })], [49, 52, still({ ...STAND, head: -10 })]] })
    s.prop(lerp(112, 74, by(t, 24.6, 26)), -10, [26.4, 55], (c) => quadruped(c, t, { kind: 'cat', gait: t > 24.6 && t < 34.6 ? t * 5 : 0, lying: by(t, 36, 37.6), leap: Math.max(0, Math.sin(t * 2.1)) ** 5 * (t < 34 ? 1 : 0) }), { flip: true, size: 1.45, shadow: 30 })
    party(s, [16, 55], {
      at, enter: -1, takes: 3, face: 1, armed: [23.4, 35.2],
      moves: { odd: [[48, -22, 16], [49.4, 16, 18], [54, 16, 18]] },
      acts: { odd: [[24, 34.4, still(GUARD)], [49.4, 53, still({ ...REACH, aF: 84, fF: 88, lean: 14 })]], samuel: [[24, 34.4, still(CAST)], [38, 43, talking(4)]], marigold: [[24, 34.4, still(CAST)]], chamel: [[24, 34.4, still(GUARD)]] },
    })
    duel(s, null, null, [4, 17], [24.8, 34.2], { loser: null })

    // Yes. Soup.
    city(s, [55.2, 78])
    if (t > 55 && t < 62) s.actor(FRIEND, [[0, 60, 4]], { from: 55.2, to: 61, face: -1, alpha: 0.35 * (1 - by(t, 58, 60.6)) })
    s.actor(SOUP, [[60.6, 200, 26], [63.6, 38, 26]], { from: 60.6, to: 78, face: t > 63.6 ? -1 : 0, size: 1.15, acts: [[64, 68, talking(6)], [74, 78, talking(2)]] })
    s.prop(102, -34, [68.4, 78], (c) => { for (const x of [-54, -18, 18, 54]) { c.save(); c.translate(x, 0); pillar(c, 92, {}); c.restore() } ink(c, (p) => p.poly([[-76, -96], [0, -138], [76, -96], [72, -90], [-72, -90]]), { tone: '#5d482f' }) })
    s.actor(HIGH_PRIEST, [[0, 104, -14]], { from: 69, to: 78, face: -1, acts: [[70, 77, still({ ...REACH, w: 178 })]] })
    party(s, [55.4, 78], { at, face: 1, acts: { all: [[73, 77.4, talking(3, 0.7)]] } })

    // Rotting beneath its worshippers' feet
    const deep = [78.2, 108.4]
    s.prop(0, -58, deep, (c) => cave(c, 430, 200, 17), { over: -8 })
    const heal = by(t, 104.6, 108)
    s.prop(70, -26, [79, 108.4], (c) => rootSpirit(c, t, { heal }), { size: 1.5, shadow: 60 })
    ;[[-128, -30], [-84, -40], [134, 20], [26, -44]].forEach(([x, z], i) => s.prop(x, z, [80.4 + i * 0.4, 108.4 - 3 * heal], (c) => shard(c, 13 + i * 2, t + i), { y: 26 + i * 5, alpha: 1 - heal }))
    crowd(s, [{ ...PRIEST, eyes: '#c22417', behind: HIGH_PRIEST_TURNED.behind }], [[14, 34], [128, 36]], [82, 103], { face: -1, acts: [[84, 103, still({ ...REACH, lean: 22, aB: 90, fB: 96 })]] })
    const smile = during(t, 90, 95.6, 1, 1)
    if (smile > 0) s.actor(HIGH_PRIEST, [[0, 0, -56]], { from: 89.6, to: 96, face: -1, y: 118, alpha: smile, shadow: 0, acts: [[90, 96, talking(2, 0.6)]] })
    s.actor(HIGH_PRIEST_TURNED, [[0, 40, 14]], { from: 95, to: 104.8, face: -1, acts: [[95, 101.4, still(GUARD)], [101.4, 200, falling(FEAR, 101.6)]] })
    s.actor(FRIEND, [[0, -118, 22]], { from: 94.4, to: 108.4, face: 1, acts: [[0, 300, still(LIE)]] })
    party(s, [78.8, 108.2], {
      at: { odd: [-30, 20], samuel: [-78, 0], marigold: [-54, 38], chamel: [-104, 6] }, enter: -1, takes: 3, face: 1, armed: [83, 104],
      moves: { marigold: [[103.6, -54, 38], [105, 14, 26]] },
      acts: { all: [[95.4, 99.6, still({ ...STAND, head: 26 })]], odd: [[99.8, 103.6, still(GUARD)]], samuel: [[99.8, 103.6, still(CAST)]], chamel: [[99.8, 103.6, still(GUARD)]], marigold: [[99.8, 103.4, still(CAST)], [105, 109, still(CAST)]] },
    })

    // I do admire a beautiful story
    city(s, [108.6, 118])
    s.prop(30, -20, [109, 118], (c) => { glow(c, 0, -70, 56, GOLD, 0.6); ink(c, (p) => { p.poly([[-26, 0], [-22, -24], [22, -24], [26, 0]]); p.poly([[-18, -24], [-16, -30], [16, -30], [18, -24]]) }, { tone: '#5d482f' }) })
    s.actor({ ...HIGH_PRIEST, tone: '#5d482f' }, [[0, 30, -19]], { from: 109.4, to: 118, face: -1, y: 30, shadow: 0, acts: [[0, 300, () => ({ ...CAST, w: 178 })]] })
    crowd(s, CITIZENS, [[-42, 20], [-8, 36], [66, 34], [98, 18], [-78, 36]], [109.6, 118], { face: 1, acts: [[111, 118, still({ ...KNEEL, head: 20 })]] })

    // Four heroes, and seven hands between them
    const hall = [118.4, 158.4]
    ;[-170, -104, 104, 170].forEach((x, i) => s.prop(x, -58, [118.4 + i * 0.1, 158.4], (c) => pillar(c, 132, { tone: '#8f7a58' })))
    s.prop(0, -60, hall, (c) => { c.fillStyle = 'rgba(93, 72, 47, 0.8)'; for (const x of [-68, 0, 68]) { c.beginPath(); c.moveTo(x - 24, -140); c.quadraticCurveTo(x, -96, x + 24, -140); c.lineTo(x + 13, -40); c.quadraticCurveTo(x, -34, x - 13, -40); c.fill() } })
    s.prop(0, 10, hall, (c) => table(c, 210, { cloth: true }))
    s.prop(0, 11, hall, (c) => { for (const x of [-78, -40, 44, 84]) { c.fillStyle = INK; c.beginPath(); c.ellipse(x, -28, 9, 3, 0, Math.PI, 0); c.fill(); c.fillRect(x + 13, -38, 1.4, 11); c.beginPath(); c.moveTo(x + 10, -44); c.lineTo(x + 17.4, -44); c.lineTo(x + 13.7, -36); c.fill() } for (const x of [-58, 62]) glow(c, x, -40, 22, GOLD, 0.6) }, { over: 3 })
    const plated = t > 132.6
    s.actor(unarmed(PRINCE), [[0, 34, -8]], { from: 118.8, to: 158.4, face: -1, size: 1.05, acts: [[0, 122, still(SITTING)], [122, 129, talking(1, 0.6)], [139, 143.4, talking(4, 0.7)], [143.6, 146, still({ ...CAST, aF: 130, fF: 110 })], [150, 153, still({ ...REACH, lean: 0 })]] })
    party(s, [118.8, 158.4], {
      at: { odd: [-16, -8], samuel: [-62, -10], marigold: [-96, 34], chamel: [74, -10] }, face: { odd: 1, samuel: 1, marigold: 1, chamel: -1 }, looks: { odd: plated ? ODD_LATER : ODD },
      acts: { odd: [[129.6, 137.6, still({ ...STAND, lean: 58, head: 30, aF: 78, fF: 92, aB: 70, fB: 92 })], [137.6, 152, still({ ...STAND, lean: 24, head: 36, aF: 20, fF: 110 })]], all: [[129, 146, still({ ...STAND, head: -14 })]] },
    })
    crowd(s, [{ ...GUARD_LOOK, held: 'sword' }], [[-40, -24], [-84, -26], [114, -24], [-122, 20]], [128.4, 156], { face: 1, acts: [[129, 150, still({ ...REACH, aF: 98, fF: 96, w: 96 })]] })
    // A silver plate
    const toss = span(t, 144.2, 146.2)
    s.prop(8, 12, [133, 150], (c) => { glow(c, 0, 0, 20, '255, 255, 250', 0.7); c.fillStyle = '#f4ecd6'; c.strokeStyle = INK; c.lineWidth = 0.8; c.beginPath(); c.ellipse(0, 0, 15, 4, 0, 0, 7); c.fill(); c.stroke() }, { y: 29, over: 5 })
    if (t > 133.4 && t < 146.4) s.add(lerp(8, 150, toss), lerp(12, 24, toss), (c) => { c.rotate(toss * 7); hand(c) }, { y: lerp(32, 34, toss) + Math.sin(toss * Math.PI) * 66, over: 7, alpha: by(t, 133.4, 134.4) })
    s.prop(176, 24, [119, 158.4], (c) => quadruped(c, t, { kind: 'cat', lying: t > 143 && t < 147.6 ? 0.2 : 1, leap: during(t, 145.2, 147, 0.4, 0.6) }), { flip: true, size: 1.2, shadow: 30 })
    if (t > 146.4) s.prop(136, 28, [146.2, 158.4], (c) => hand(c), { y: 3, over: 4 })

    // Off to ask the dead some questions
    const gate = during(t, 158.6, 172, 1.4, 1.2)
    if (gate > 0) s.add(44, -10, (c) => { glow(c, 0, -52, 84, '255, 252, 236', 0.9); ink(c, (p) => { p.poly([[-38, 0], [-38, -84], [0, -118], [38, -84], [38, 0], [30, 0], [30, -80], [0, -107], [-30, -80], [-30, 0]]) }, { tone: '#33241a' }) }, { alpha: gate })
    s.actor(unarmed(PRINCE), [[0, 104, 10]], { from: 158.8, to: 171.6, face: -1, acts: [[159, 166, talking(3, 0.7)]] })
    party(s, [158.8, 170.6], { at, face: 1, looks: { odd: ODD_LATER }, moves: Object.fromEntries(Object.entries(at).map(([n, [x, z]], i) => [n, [[165.6 + i * 0.4, x, z], [169.4 + i * 0.4, 44, -6]]])) })
    if (t > 168.6) s.add(44, -8, (c) => glow(c, 0, -46, 110 * during(t, 168.6, 172.4, 1.4, 1.4) + 1, '255, 252, 236', 1), { alpha: during(t, 168.6, 172.4, 1, 1.4), over: 40 })
    party(s, [170.8, 180], { at: { odd: [34, 14], samuel: [-24, 6], marigold: [2, 30], chamel: [-54, 24] }, face: 1, looks: { odd: ODD_LATER }, acts: { odd: [[171.4, 180, still({ ...STAND, head: 26, aB: 44, fB: 96 })]] } })
  },
}
