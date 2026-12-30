import {
  AMARA, ANTHRACIA, BLACKTHORN, BLADE, BLIGHTED, CITIZENS, ELDRINA, FELLCREST, GUARD_LOOK, HANGED_KING, KEEPER, KESTRELL, MATRIARCH, ODD_LATER, QUEEN, QUENLIN, SCARRED, VAMPIRES, unarmed,
} from './cast'
import { INK, LIGHT, ink } from './figures'
import { CAST, FEAR, KNEEL, REACH, STAND, during, hash, lerp, span } from './motion'
import { umbrial } from './beasts'
import { BLOOD, DARK, EMBER, GOLD, banner, clash, glow, house, moth, ship, smoke, sparks, spire, stone, flames } from './props'
import { bottle, cage, cave, chair, dragonThrone, holdfast, memorial, pillar, room, table } from './places'
import { SITTING, by, crowd, mood, party, talking } from './stagecraft'
import { DAY, DUSK, NIGHT, still } from './theatre'

// Times are seconds into the recording 19-darkhaven

const looks = { odd: ODD_LATER }
const at = { odd: [-26, 16], samuel: [-70, 2], marigold: [-48, 34], chamel: [-98, 22] }
const SHADOWY = '#4a3a29'

function diadem(ctx, light = 1) {
  glow(ctx, 0, -5, 26, GOLD, 0.8 * light)
  ink(ctx, (p) => {
    p.poly([[-13, 2], [-15, -7], [-8, -3], [-6, -12], [-1.6, -4.6], [0, -17], [1.6, -4.6], [6, -12], [8, -3], [15, -7], [13, 2]])
    p.cut([[0, -8], [0.1, -8]], 2.6, '#ffe3a0', 1)
  }, { gap: 0.6 })
}

const crowned = (look) => ({ ...look, crown: (p, q, t) => { look.crown?.(p, q, t); p.poly([[7, -6], [10, -13], [5, -10.6], [3, -18], [-1, -11], [-5, -16], [-6, -9.6], [-11, -11], [-8, -5]].map(q)) } })

export const darkhaven = {
  length: 349,
  portraits: {
    'Matriarch Zhaelyth Skeldar': 41, "Vai'el Sythrak": 45, 'Quenlin The Queens Wit': 53, 'Kestrell - The Wraith in Red': 77, 'Queen Seraphine Thalrûn': 92,
    'Amara Vaelorus': 126, 'Calai Vaelorus': 129, 'Aemon Blackthorn': 133, 'Lady Maelissa Fellcrest': 148, 'The Blade of Mírgorûn': 185, 'Anthracia, Princess of Venom': 207, 'Eldrina Othryss': 264,
  },
  draw(s, t) {
    mood(s, [
      [0, NIGHT, 0.5, 370], [11, DUSK, 0.7, 260], [19, NIGHT, 0.64, 300], [34, DUSK, 0.56, 330], [83, NIGHT, 0.66, 330], [117, DUSK, 0.56, 330], [163, DUSK, 0.6, 300], [174, NIGHT, 0.6, 310], [206, DAY, 0.44, 330],
      [224, DUSK, 0.5, 360], [241, NIGHT, 0.6, 330], [251, NIGHT, 0.74, 260], [257, NIGHT, 0.72, 290], [268, DUSK, 0.56, 310], [274, NIGHT, 0.8, 240], [288, NIGHT, 0.62, 340], [302, DUSK, 0.56, 350], [321, NIGHT, 0.62, 330], [341, NIGHT, 0.66, 330],
    ])
    const city = (from, to, tone) => [[-182, 34, 92], [-146, 28, 128], [-108, 34, 100], [-70, 28, 150], [-30, 36, 118], [14, 30, 168], [56, 34, 122], [98, 28, 146], [138, 34, 104], [176, 28, 126]].forEach(([x, w, h], i) => {
      s.prop(x, -74 + (i % 2) * 8, [from + Math.abs(i - 5) * 0.12, to], (c) => spire(c, w, h * 0.82, i + (tone ?? 0), 1))
    })
    const throne = (from, to) => {
      s.prop(24, -48, [from, to], (c) => dragonThrone(c))
      ;[-152, 176].forEach((x) => s.prop(x, -50, [from, to], (c) => pillar(c, 148, { tone: '#5d482f' })))
    }
    const court = (from, to) => [-168, -112, 116, 172].forEach((x, i) => s.prop(x, -54, [from + i * 0.08, to], (c) => pillar(c, 140, { tone: '#8f7a58' })))
    const queen = (from, to, more = {}) => {
      s.actor(QUEEN, [[0, 20, -26]], { from, to, face: -1, y: 20, shadow: 0, ...more })
    }

    // Black stone, old banners
    city(0.2, 11.4)
    ;[-88, 92].forEach((x, i) => s.prop(x, -14, [1.4 + i * 0.3, 11.4], (c) => banner(c, 124, t + i)))
    party(s, [0.8, 11.4], { at, looks, enter: -1, takes: 5, face: 1 })
    // Somebody with a great many connections
    const veil = [11.2, 19.4]
    s.prop(54, -10, veil, (c) => { c.fillStyle = 'rgba(232, 214, 171, 0.55)'; c.fillRect(-42, -118, 84, 118); c.strokeStyle = INK; c.lineWidth = 1.8; c.strokeRect(-42, -118, 84, 118) })
    // Nobody knows who that is: there is only a mask
    s.prop(54, -5, veil, (c) => { c.fillStyle = INK; c.beginPath(); c.ellipse(0, -66, 15, 22, 0, 0, 7); c.fill(); c.fillStyle = 'rgb(232, 214, 171)'; for (const x of [-7, 7]) { c.beginPath(); c.ellipse(x, -70, 4.4, 1.9, x * 0.02, 0, 7); c.fill() } })
    for (let i = 0; i < 9; i++) s.prop(54, -6, veil, (c) => { c.strokeStyle = `rgba(${DARK}, 0.6)`; c.lineWidth = 0.6; c.beginPath(); c.moveTo(-6, -62); c.quadraticCurveTo(-80 - i * 9, -70 + i * 14, -190, -120 + i * 24); c.stroke() })
    party(s, [11.6, 19.4], { at, looks, face: 1 })
    // Just a diadem to be swapped
    const museum = [19.2, 34.4]
    s.prop(0, -56, museum, (c) => room(c, 320, 130, { shelves: false }))
    ;[-120, 124].forEach((x) => s.prop(x, -44, museum, (c) => pillar(c, 104, { broken: x > 0 ? 1 : 0 })))
    s.prop(26, -2, museum, (c) => ink(c, (p) => { p.poly([[-19, 0], [-15, -5], [-12, -40], [-17, -45], [17, -45], [12, -40], [15, -5], [19, 0]]) }, { tone: '#33241a' }))
    const swap = by(t, 26, 27.4)
    s.prop(26, 0, museum, (c) => diadem(c, 1 - 0.5 * swap), { y: 46, over: 2, alpha: 1 - during(t, 26.1, 27.3, 0.4, 0.4) })
    if (t > 25.6 && t < 28) s.add(lerp(26, 2, swap), 8, (c) => diadem(c), { y: 46 + Math.sin(swap * Math.PI) * 14, over: 8, alpha: during(t, 25.6, 28, 0.3, 0.4) })
    party(s, [19.6, 34.2], {
      at: { odd: [-64, 16], samuel: [-92, 0], marigold: [74, 30], chamel: [-6, 14] }, looks, enter: -1, takes: 3.4, face: { odd: -1, samuel: 1, marigold: 1, chamel: 1 }, cosmos: true,
      acts: { chamel: [[24.6, 28.4, still({ ...REACH, aF: 98, fF: 94 })]], all: [[20, 24, still({ ...STAND, lean: 18, tF: 26, tB: -16, sB: -34 })]] },
    })

    // Strange company
    const waiting = [34.4, 83.2]
    court(34.4, 83.2)
    s.prop(20, -52, waiting, (c) => { ink(c, (p) => { p.poly([[-46, 0], [-46, -112], [0, -150], [46, -112], [46, 0]]); p.cut([[0, -3], [0, -140]], 1.2, LIGHT, 0.5 + 0.5 * by(t, 80, 83)); for (const x of [-22, 22]) p.cut([[x, -12], [x, -98]], 0.9, LIGHT, 0.3) }) })
    s.actor(MATRIARCH, [[0, 126, 2]], { from: 38, to: 83, face: -1 })
    s.actor(SCARRED, [[0, 96, 30]], { from: 43.4, to: 83, face: -1, acts: [[46, 51, still({ ...STAND, aF: 60, fF: 130, head: -8 })]] })
    if (t > 45.6 && t < 52.4) s.add(96, 32, (c) => { c.strokeStyle = '#ffd9a0'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(-4, -52); c.lineTo(0, -44); c.lineTo(-3, -37); c.lineTo(3, -29); c.stroke(); glow(c, 0, -41, 16, EMBER, 0.8) }, { alpha: during(t, 45.6, 52.4), over: 20 })
    s.actor(QUENLIN, [[0, 44, 22]], { from: 52.4, to: 83, face: -1, acts: [[53, 82, (now) => ({ ...STAND, lean: -4 + Math.sin(now * 1.2) * 4, head: 8, aF: 88, fF: 142, aB: 60, fB: 108, wind: 0.3 })]] })
    party(s, [34.6, 83], { at, looks, face: 1, acts: { samuel: [[48, 52, still({ ...REACH, lean: 12 })]], marigold: [[60, 68, still({ ...STAND, head: -16, aF: 70, fF: 150 })]] } })
    // Red moths
    const come = by(t, 75.4, 78.4)
    if (t > 75 && t < 83.4) for (let i = 0; i < 34; i++) { const a = t * (0.7 + hash(i)) + i; s.add(20 + Math.cos(a) * (20 + 130 * hash(i + 3)) * (0.3 + come), 4, (c) => moth(c, 0, 0, 3.4 + hash(i) * 2.6, t * 11 + i, i % 4 ? BLOOD : '#5a120d'), { y: 60 + Math.sin(a * 1.6) * 44, over: 50, alpha: during(t, 75, 83.4, 0.8, 1) }) }
    s.actor(KESTRELL, [[77.4, 20, -40], [80, 2, 30]], { from: 77, to: 83.2, face: t > 80 ? -1 : 0, acts: [[80.6, 82.8, still({ ...STAND, lean: 14, head: 12, aF: 52, fF: 74, aB: -44, fB: -58 })]] })

    // In the jaws of a dragon
    throne(83.4, 117.4)
    queen(90.4, 117.4, { acts: [[0, 104, still({ ...SITTING, lean: -4 })], [104.6, 117, talking(3, 0.5)]] })
    s.prop(18, -28, [88, 117.4], (c) => chair(c, 0.6), { y: 14 })
    s.actor({ ...QUENLIN, held: null }, [[0, 66, -12]], { from: 91, to: 117.4, face: -1, acts: [[104.6, 115, still({ ...STAND, lean: 18, aF: 90, fF: 160 })]] })
    crowd(s, [GUARD_LOOK], [[-128, 0], [130, 4]], [84, 117.4], { face: 1 })
    party(s, [84.4, 117.2], { at: { odd: [-46, 26], samuel: [-84, 10], marigold: [-68, 42], chamel: [-110, 28] }, looks, enter: -1, takes: 4, face: 1, acts: { all: [[89.6, 93.4, still({ ...KNEEL, head: 20 })]], samuel: [[95, 103, talking(6)]] } })
    const told = during(t, 96, 104.4)
    if (told > 0) {
      ;[-26, 0, 26].forEach((x, i) => s.add(-120 + x, -20, (c) => umbrial(c, t, i), { y: 96, size: 0.62, alpha: told * (1 - by(t, 99, 100)), over: 30 }))
      s.add(-120, -20, (c) => { house(c, 46, 40, 2, 1); flames(c, 0, -44, 40, 70, t, 5) }, { y: 92, size: 0.8, alpha: told * by(t, 99, 100.2), over: 30 })
    }

    // Learning the realm, and conveniently never out of sight
    court(117.4, 163.6)
    const lesson = (look, from, to, x, extra = {}) => s.actor(look, [[0, x, 12]], { from, to, face: -1, acts: [[from + 0.6, to, talking(x)]], ...extra })
    lesson(AMARA, 125, 132.4, 44)
    lesson(BLACKTHORN, 131.8, 143.4, 52)
    lesson(MATRIARCH, 142.6, 147.6, 46)
    lesson(FELLCREST, 147, 163.4, 42)
    const fleet = during(t, 137.4, 143.6, 1, 0.8)
    if (fleet > 0) { s.add(-50 + (t - 137) * 11, -30, (c) => { c.rotate(-0.04); ship(c, t, {}); for (let i = 0; i < 5; i++) glow(c, -70 + i * 36, 26, 26, '244, 236, 214', 0.8, 0.5) }, { y: 128, size: 0.62, alpha: fleet, over: 30 }); s.add(84, -34, (c) => { spire(c, 26, 52, 3, 0); flames(c, 0, -46, 24, 50, t, 2); smoke(c, 0, -60, t, 2, { alpha: 0.6, size: 13, rise: 60 }) }, { y: 70, alpha: fleet * by(t, 138.6, 140) }) }
    s.prop(8, 22, [148.6, 163.4], (c) => { table(c, 54); for (let i = 0; i < 7; i++) { c.fillStyle = INK; const n = 2 + Math.floor(4 * hash(i)); for (let k = 0; k < n; k++) c.fillRect(-22 + i * 6.6, -29.4 - k * 2, 5, 1.4) } glow(c, 0, -32, 20, GOLD, 0.6) })
    crowd(s, VAMPIRES, [[86, -14], [118, 8], [148, -10]], [154, 163.4], { face: -1, held: null })
    party(s, [117.6, 163.4], { at, looks, enter: -1, takes: 3, face: 1 })

    // An afternoon with a vampire. As one does.
    s.prop(0, -54, [163.6, 174.4], (c) => room(c, 260, 122, { seed: 61 }))
    s.prop(14, 14, [163.6, 174.4], (c) => { table(c, 60, { cloth: true }); for (const x of [-16, 4, 18]) { c.fillStyle = INK; c.fillRect(x - 3, -31, 6, 4.6) } })
    s.actor(KESTRELL, [[0, 54, 12]], { from: 166.4, to: 174.4, face: -1, acts: [[0, 300, talking(5, 0.8)]] })
    party(s, [163.8, 174.4], { at: { odd: [-58, 6], samuel: [-28, 8], marigold: [-44, 36], chamel: [-86, 22] }, looks, face: 1, acts: { samuel: [[0, 300, still({ ...SITTING })]] } })
    for (let i = 0; i < 6; i++) { const a = t * 0.8 + i; s.prop(54 + Math.cos(a) * 34, 14, [166.6, 174.4], (c) => moth(c, 0, 0, 3.6, t * 11 + i), { y: 48 + Math.sin(a * 1.7) * 18, over: 40 }) }

    // Little stones that wake the dead
    ;[-140, -84, 84, 140].forEach((x, i) => s.prop(x, -50, [174.4 + i * 0.1, 206.4], (c) => pillar(c, 134, { tone: '#8f7a58' })))
    s.actor(KEEPER, [[0, 26, 4]], { from: 174.8, to: 206.2, face: -1, acts: [[176, 184, talking(2, 0.7)]] })
    s.actor(BLADE, [[0, 92, 16], [195, 92, 16], [196.8, 34, 22], [200, 34, 22], [204, 220, 10]], { from: 183.6, to: 204.4, face: t > 196.8 && t < 200 ? -1 : t < 195 ? -1 : 0, size: 1.05, acts: [[196.6, 200, still({ ...REACH, lean: 10 })]] })
    party(s, [174.8, 206.2], { at: { odd: [-58, 14], samuel: [-88, 0], marigold: [-72, 36], chamel: [-22, 22] }, looks, face: 1, acts: { chamel: [[178, 194, talking(7)], [197, 202, still({ ...STAND, aF: 60, fF: 120, aB: 56, fB: 116 })]] } })
    for (let i = 0; i < 5; i++) {
      const spent = i < 3
      const taken = i === 3
      const k = taken ? by(t, 196.8, 198.4) : 0
      const away = taken ? by(t, 200, 203.6) : 0
      s.prop(lerp(lerp((i - 2) * 25 - 22, 46, k), 210, away), 26, [180 + i * 0.25, taken ? 203.6 : 206], (c) => stone(c, 9, spent ? 0 : 0.55, t), { y: lerp(104 + Math.sin(i / 4 * Math.PI) * 14, 44, k) + Math.sin(t * 1.6 + i) * 2, over: 50 })
    }
    // What a kingdom at war would do, if its fallen could simply get up again
    const risen = during(t, 187.6, 195, 1, 1)
    if (risen > 0) [-90, -54, 54, 90].forEach((x, i) => s.actor({ ...GUARD_LOOK, tone: SHADOWY, seed: 300 + i }, [[0, x, -40]], { from: 187, to: 195.4, face: 1, y: 64, size: 0.66, shadow: 0, alpha: risen, over: 60, acts: [[186, 192.4, (now) => ({ ...STAND, fall: 1 - by(now, 190 + i * 0.3, 191.6 + i * 0.3) })]] }))

    // Such a heavy heart
    s.prop(58, -20, [206.4, 224.6], (c) => memorial(c, 50, 66))
    ;[-150, 150].forEach((x, i) => s.prop(x, -56, [206.4, 224.6], (c) => spire(c, 32, 96, i + 5, 0)))
    s.actor({ ...ANTHRACIA, held: null }, [[0, 28, 8]], { from: 206.6, to: 224.6, face: t > 217.6 && t < 221 ? -1 : 1, acts: [[207, 216.4, still({ ...KNEEL, head: 30 })]] })
    party(s, [206.6, 224.6], { at: { odd: [-48, 16], samuel: [-90, 2], marigold: [-68, 36], chamel: [-116, 22] }, looks, face: 1 })

    // The Day of Names
    const square = [224.6, 251.4]
    city(224.6, 251.4, 3)
    const boom = 234.2
    const mess = by(t, boom, boom + 0.6)
    s.prop(20, -40, square, (c) => ink(c, (p) => { p.poly([[-66, 0], [-60, -26], [60, -26], [66, 0]]); p.poly([[-50, -26], [-46, -34], [46, -34], [50, -26]]) }, { tone: '#33241a' }))
    s.actor(crowned(QUEEN), [[0, 20, -38]], { from: 227.4, to: 251.4, face: -1, y: 34, shadow: 0, size: 1.05, acts: [[boom, 238.4, still({ ...FEAR, lean: -26 })], [238.4, 241.4, still({ ...KNEEL, head: 30 })], [241.4, 251, still({ ...STAND, head: -8 })]] })
    if (t > 230.6 && t < 237) s.add(17, -36, (c) => glow(c, 0, 0, 26, GOLD, 0.9), { y: 98, over: 30, alpha: during(t, 230.6, 237, 0.6, 0.4) })
    crowd(s, CITIZENS, [[-130, 12], [-100, 36], [-64, 10], [96, 16], [126, 38], [68, 36]], [224.8, 243], { face: 1, acts: [[boom, 237, still(FEAR)], [237, 243, still({ ...KNEEL, lean: 34 })]] })
    party(s, [225, 251.4], { at: { odd: [-14, 28], samuel: [-46, 28], marigold: [-28, 46], chamel: [26, 38] }, looks, face: 1, acts: { all: [[boom, 237.4, still(FEAR)], [246, 251.4, still({ ...STAND, aF: 96, fF: 168, aB: 92, fB: 160 })]] } })
    crowd(s, [{ ...GUARD_LOOK, held: 'sword' }], [[-84, 34], [66, 30], [92, 44], [-98, 12]], [243.4, 251.4], { enter: 1, takes: 2.4, face: t > 246 ? -1 : 0, acts: [[246, 251, still({ ...REACH, w: 96 })]] })
    if (t > boom && t < 241.6) {
      const k = span(t, boom, boom + 2.4)
      s.add(24, -30, (c) => { glow(c, 0, -30, 40 + 130 * k, EMBER, 1 - k); glow(c, 0, -30, 30 + 60 * k, '255, 236, 190', 1 - k * 1.8); clash(c, 0, -30, k); sparks(c, 0, -20, t, 4, { count: 40, spread: 190, rise: 150 }); smoke(c, 0, -20, t, 6, { rise: 150, size: 34, alpha: 0.7, count: 14 }); flames(c, -40, 0, 40, 60 * mess, t, 3); flames(c, 48, 0, 36, 50 * mess, t, 7) }, { over: 30, alpha: during(t, boom, 241.6, 0.05, 2) })
    }

    // Off to prison they went
    party(s, [251.6, 257.4], { at: { odd: [28, 14], samuel: [-34, 4], marigold: [-6, 30], chamel: [-62, 24] }, looks, face: 1, acts: { all: [[0, 300, still({ ...STAND, head: 26 })]] }, cosmos: false })
    s.prop(-8, 44, [251.5, 254.6], (c) => cage(c, 170, 96), { over: 20 })
    // Down into the city, to a print left in blood
    s.prop(0, -56, [257.2, 268.6], (c) => cave(c, 400, 180, 41), { over: -8 })
    party(s, [257.4, 268.4], { at: { odd: [-28, 14], samuel: [-74, 0], marigold: [-50, 34], chamel: [-100, 20] }, looks, enter: -1, takes: 3, face: 1 })
    s.prop(34, 16, [260.4, 268.6], (c) => { c.fillStyle = BLOOD; c.beginPath(); c.ellipse(0, 0, 7, 3, 0, 0, 7); c.fill(); for (let i = 0; i < 5; i++) { c.beginPath(); c.ellipse(5 + i * 1.6, -5.6 + i * 2.4, 5.4, 1.1, -0.6 + i * 0.3, 0, 7); c.fill() } glow(c, 0, 0, 34, '142, 28, 20', 0.5) }, { size: 1.6 })
    s.actor(MATRIARCH, [[0, 78, 2]], { from: 263, to: 268.4, face: -1 })
    s.actor(ELDRINA, [[0, 106, 24]], { from: 263.6, to: 268.4, face: -1, acts: [[264.2, 268, still({ ...CAST, w: 178 })]] })
    // Straight to the lovely Lady Fellcrest
    s.prop(0, -54, [268.6, 274.6], (c) => room(c, 260, 122, { seed: 71 }))
    s.actor(FELLCREST, [[0, 70, 10]], { from: 268.8, to: 274.6, face: -1, acts: [[271, 274.6, still({ ...FEAR, aF: 70, fF: 130 })]] })
    if (t > 268 && t < 274.6) s.add(0, 20, (c) => { const k = by(t, 268.6, 270.8); c.strokeStyle = BLOOD; c.lineWidth = 1.8; c.beginPath(); for (let i = 0; i <= 40 * k; i++) { const x = -190 + i * 6.4; c.lineTo(x, -30 + Math.sin(i * 0.5 + t * 2) * 9 * (1 - i / 48)) } c.stroke() }, { over: 20, alpha: during(t, 268.6, 274.6) })
    party(s, [268.8, 274.6], { at: { odd: [-40, 14], samuel: [-82, 0], marigold: [-60, 34], chamel: [-108, 20] }, looks, face: 1 })
    // If it fits in a bottle, then someone filled the bottle
    s.prop(0, 10, [274.6, 288.4], (c) => bottle(c, 40, t), { y: 66 + Math.sin(t * 1.1) * 3, shadow: 30 })

    // Some songs are only songs
    city(288.4, 302.6, 6)
    crowd(s, CITIZENS, [[-120, 14], [-88, 36], [82, 12], [112, 34], [142, 10]], [288.6, 302.6], { face: 1 })
    s.actor(CITIZENS[1], [[0, 0, 20]], { from: 289, to: 302.6, face: 1, acts: [[289.6, 302, talking(7)]] })
    party(s, [288.8, 302.6], { at: { odd: [-34, 14], samuel: [-62, 0], marigold: [36, 34], chamel: [-90, 24] }, looks, face: 1 })
    const call = during(t, 293.4, 302.4, 2.4, 1.4)
    if (call > 0) s.actor({ ...HANGED_KING, tone: SHADOWY }, [[0, 6, -58]], { from: 293, to: 302.6, face: -1, size: 2.1, alpha: 0.85 * call, over: 2, shadow: 0, acts: [[293, 303, still({ ...STAND, head: 26 })]] })

    // Every step resounds through time
    city(302.6, 321.4, 1)
    const walk = [...BLIGHTED, unarmed(ODD_LATER), ...BLIGHTED]
    walk.forEach((look, i) => {
      for (let echo = 0; echo < 4; echo++) {
        const x0 = -250 + i * 34 - echo * 17
        s.actor({ ...look, seed: 310 + i * 5, ...(echo ? { tone: '#7a6447' } : {}) }, [[302.8, x0, 26 - echo * 17], [321.4, x0 + 230, 26 - echo * 17]], { from: 303 + i * 0.1 + echo * 1.6, to: 321.2, alpha: 1 - echo * 0.24, shadow: echo ? 0 : 10 })
      }
    })
    for (let i = 0; i < 5; i++) { const k = (t * 0.35 + i / 5) % 1; s.prop(0, 30, [304, 321.2], (c) => { c.scale(1, 0.34); c.strokeStyle = `rgba(${DARK}, ${0.5 * (1 - k)})`; c.lineWidth = 2; c.beginPath(); c.arc(0, 0, 20 + k * 190, 0, 7); c.stroke() }, { over: -80 }) }

    // They were not forgiven, not yet
    throne(321.4, 341.6)
    s.prop(18, -28, [321.4, 341.6], (c) => chair(c, 0.6), { y: 14 })
    queen(321.6, 341.6, { acts: [[322, 334, talking(4, 0.7)]] })
    s.actor(KESTRELL, [[331.6, 200, 20], [334, 74, 20]], { from: 331.4, to: 341.6, face: t > 334 ? -1 : 0, acts: [[336, 341, still({ ...STAND, lean: 16, head: -14 })]] })
    if (t > 331 && t < 341.6) for (let i = 0; i < 12; i++) { const a = t * 0.9 + i; s.add(74 + Math.cos(a) * 46, 22, (c) => moth(c, 0, 0, 3.8, t * 11 + i), { y: 40 + Math.sin(a * 1.7) * 26, over: 40, alpha: during(t, 332.4, 341.6) }) }
    party(s, [321.6, 341.4], { at: { odd: [-46, 26], samuel: [-84, 10], marigold: [-68, 42], chamel: [-110, 28] }, looks, face: 1 })
    // Something with his name on it
    s.prop(-128, -56, [341.6, 353], (c) => holdfast(c, 190))
    s.prop(148, -56, [341.6, 353], (c) => { c.scale(-1, 1); holdfast(c, 190) })
    s.prop(10, -20, [342.6, 353], (c) => { glow(c, 0, -34, 70, GOLD, 0.5 + 0.12 * Math.sin(t * 2)); ink(c, (p) => p.poly([[-24, 0], [-24, -56], [0, -78], [24, -56], [24, 0]])); c.fillStyle = '#ffe3a0'; c.beginPath(); c.arc(0, -32, 4.6, 0, 7); c.fill(); c.fillRect(-1.8, -31, 3.6, 13) })
    party(s, [341.8, 353], { at: { odd: [-90, 24], samuel: [-34, 22], marigold: [-70, 42], chamel: [-116, 34] }, looks, face: 1 })
    return { shake: 6 * during(t, boom, boom + 2.4, 0.05, 2) }
  },
}
