import { DRYAD, OLD_WOMAN, SANDSTRIDER, SARETHA } from './cast'
import { CAST, FEAR, GUARD, KNEEL, REACH, STAND, during, lerp } from './motion'
import { nightmare, rot, treant } from './beasts'
import { DARK, GOLD, glow, shard } from './props'
import { blossom, domes, jungle, palm, table, undergrowth } from './places'
import { SITTING, by, crowd, mood, party, talking } from './stagecraft'
import { DAY, DUSK, NIGHT, falling, still } from './theatre'

// Times are seconds into the recording 10-the-corpse-of-a-nightmare

export const nightmareCorpse = {
  length: 185,
  portraits: { 'Nightmare': 5 },
  draw(s, t) {
    mood(s, [[0, NIGHT, 0.56, 330], [16, NIGHT, 0.8, 230], [22, NIGHT, 0.56, 330], [36, DAY, 0.44, 330], [55, NIGHT, 0.6, 310], [66, NIGHT, 0.8, 260], [75, NIGHT, 0.56, 330], [87, DUSK, 0.5, 320], [114, DUSK, 0.68, 270], [121.6, DUSK, 0.5, 320], [140, DAY, 0.36, 350], [167.6, DUSK, 0.3, 370]])
    const woods = (a, b, seed) => {
      s.prop(0, -74, [a, b], (c) => jungle(c, 440, 188, seed, t))
      s.prop(-194, 38, [a, b], (c) => undergrowth(c, 120, 36, seed, t), { over: 14 })
      s.prop(166, 34, [a, b], (c) => undergrowth(c, 110, 40, seed + 4, t), { over: 14 })
    }

    // Too many wrong angles
    if (t < 37.4) woods(0.2, 36.6, 31)
    const creep = by(t, 25, 36)
    s.prop(56, 0, [0.6, 36.6], (c) => rot(c, t, 30 + 130 * creep), { over: -20 })
    s.prop(56, 0, [0.6, 36.6], (c) => nightmare(c, t, { dead: 1 }), { size: 1.5, shadow: 70 })
    party(s, [4, 36.6], {
      at: { odd: [-60, 20], samuel: [-92, 4], marigold: [-84, 40], chamel: [-124, 24] }, enter: -1, takes: 5, face: 1,
      moves: { samuel: [[22.4, -92, 4], [24.6, -36, 22]] }, acts: { samuel: [[24.8, 30, still(KNEEL)]], all: [[9.6, 15.6, still(FEAR)]] },
    })
    // He had seen its like before, in a dream
    const dream = during(t, 15.6, 22.4, 1.2, 1.2)
    if (dream > 0) s.add(0, -24, (c) => nightmare(c, t), { size: 1.6, alpha: 0.94 * dream, over: 60 })

    // Born to tend the green
    if (t > 36 && t < 76) woods(36.8, 75, 44)
    s.actor(DRYAD, [[37, -160, 12], [42, -8, 14], [57, -8, 14]], {
      from: 37, to: 75, face: t > 42 ? (t < 57 ? 1 : -1) : 0, size: 1.1,
      acts: [[43.4, 50, still({ ...GUARD, lean: 16 })], [50, 54.6, still({ ...STAND, lean: 6 })], [54.6, 57, (now) => ({ ...REACH, lean: 20, aF: 90 + Math.sin(now * 12) * 30, fF: 96, aB: 84, fB: 100 })], [57, 59.6, still(GUARD)], [59.6, 200, falling(FEAR, 59.8)]],
    })
    if (t > 37 && t < 62) s.add(-8, 16, (c) => { for (let i = 0; i < 6; i++) glow(c, Math.sin(t * 1.4 + i) * 20, -30 + Math.cos(t + i * 2) * 26, 14, DARK, 0.45) }, { alpha: during(t, 40, 62), over: 6 })
    s.prop(66, 4, [38.4, 75], (c) => treant(c, t, { down: by(t, 55.4, 57) }), { size: 1.25, shadow: 40, flip: true })
    party(s, [42, 75], { at: { odd: [-64, 22], samuel: [-104, 4], marigold: [-88, 38], chamel: [-134, 22] }, enter: -1, takes: 3.4, face: 1, armed: [57, 61], acts: { odd: [[57, 60, still(GUARD)]], samuel: [[57, 60, still(CAST)]], marigold: [[57, 60, still(CAST)]], chamel: [[57, 60, still(GUARD)]] } })
    s.prop(-18, 18, [60, 75], (c) => shard(c, 13, t), { y: lerp(12, 66, by(t, 60.4, 63)) + Math.sin(t * 2) * 3, over: 30 })
    s.add(36, -34, (c) => nightmare(c, t), { size: 1.4, alpha: 0.75 * during(t, 68.4, 75, 2, 1), over: 10 })

    // An old woman among the vines
    if (t > 74 && t < 142) woods(75.2, 141, 57)
    s.prop(58, 8, [86.6, 141], (c) => table(c, 46))
    s.prop(58, 9, [87, 141], (c) => {
      for (const x of [-14, 0, 13]) { c.fillStyle = '#110905'; c.fillRect(x - 3, -31, 6, 5) }
      for (let i = 0; i < 5; i++) { const k = (t * 0.3 + i / 5) % 1; glow(c, -1 + Math.sin(k * 6) * 4, -32 - k * 28, 5 + k * 5, '250, 240, 214', 0.5 * Math.sin(k * Math.PI)) }
    }, { over: 3 })
    s.actor(OLD_WOMAN, [[0, 94, 8]], { from: 87.4, to: 141, face: -1, acts: [[88, 94, still({ ...SITTING, lean: 12 })], [101, 113, talking(3)], [113, 121, still({ ...REACH, w: 100 })], [122, 129, talking(5)], [129.4, 134, still({ ...REACH, w: 178 })]] })
    party(s, [75.4, 141], {
      at: { odd: [-14, 16], samuel: [-52, 8], marigold: [-32, 38], chamel: [-92, 24] }, enter: -1, takes: 7, face: 1,
      acts: { all: [[82.4, 87, still({ ...STAND, lean: 18, head: 26 })]], samuel: [[112, 121, still({ ...STAND, aF: 60, fF: 150 })]], marigold: [[131, 138, still({ ...STAND, aF: 66, fF: 132 })]] },
    })
    // Where beauty is grown from the wicked
    const riddle = during(t, 111, 121.4, 1.2, 1.2)
    if (riddle > 0) {
      s.add(-10, -10, (c) => {
        glow(c, 0, -30, 62, GOLD, 0.45)
        c.fillStyle = '#110905'
        c.beginPath(); c.moveTo(-20, 8); c.lineTo(-20, -40); c.quadraticCurveTo(0, -66, 20, -40); c.lineTo(20, 8); c.fill()
        c.fillStyle = '#ffe3a0'
        c.beginPath(); c.arc(0, -17, 4, 0, 7); c.fill(); c.fillRect(-1.6, -16, 3.2, 11)
        ;[[-27, 6], [-24, -20], [-17, -47], [2, -58], [19, -46], [26, -18], [28, 7]].forEach(([x, y], i) => { c.save(); c.translate(x, y); blossom(c, 9, by(t, 116 + i * 0.4, 118 + i * 0.4), t, i); c.restore() })
      }, { y: 100, alpha: riddle, over: 50 })
    }

    // Soldiers of Vel'kihrm
    if (t > 140) woods(141.2, 168.4, 66)
    s.actor(SARETHA, [[141, 210, 12], [145.6, 48, 12]], { from: 141, to: 190, face: t > 145.6 && t < 168 ? -1 : 0, size: 1.05, acts: [[155, 163, talking(2, 0.8)]] })
    crowd(s, [SANDSTRIDER], [[82, -4], [104, 26], [132, 4]], [142, 190], { enter: 1, takes: 3.4, face: t > 146 && t < 168 ? -1 : 1 })
    party(s, [141.2, 190], { at: { odd: [-22, 18], samuel: [-66, 2], marigold: [-44, 36], chamel: [-94, 22] }, face: 1, acts: { all: [[146, 154, still({ ...STAND, aF: 96, fF: 168, aB: 92, fB: 160 })]] } })
    // Warm beds, hot food, and not a nightmare in sight
    ;[[-150, 44, 60, 1], [-96, 38, 84, 2], [104, 42, 74, 4], [152, 40, 58, 5]].forEach(([x, w, h, seed], i) => s.prop(x, -64, [168.6 + i * 0.2, 190], (c) => domes(c, w, h, seed)))
    s.prop(-56, -48, [169, 190], (c) => palm(c, 96, 4, t))
    s.prop(62, -50, [169.2, 190], (c) => palm(c, 110, 9, t))
    s.add(30, -60, (c) => nightmare(c, t), { size: 1.3, alpha: 0.4 * during(t, 182, 200, 2), over: -4 })
  },
}
