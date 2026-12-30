import {
  CHAMEL, CITIZENS, FAMOUS_BROTHER, HANGED_KING, HOBGOBLINS, MARIGOLD, SAILORS, TRAVELLER, VARROX, VERADIS, unarmed,
} from './cast'
import { LIGHT, ink } from './figures'
import { BOWED, CAST, FEAR, GUARD, KNEEL, REACH, STAND, clamp, during, ease, hash, lerp, playing, span } from './motion'
import { raven } from './beasts'
import { DARK, EMBER, crates, glow, raccoon, ship, smoke, tent, waves } from './props'
import { cave, fog, ironDoor, rope, tree } from './places'
import { HANGING, by, crowd, duel, mood, party, talking } from './stagecraft'
import { DAY, DUSK, NIGHT, falling, still } from './theatre'

// Times are seconds into the recording 07-the-hanged-kings-tomb

const PALE = '196, 188, 170'

export const hangedKingsTomb = {
  length: 247,
  portraits: { 'Captain Veradis Kastell': 6, 'Blood Lord Varrox': 55, 'The Hanged King': 122 },
  draw(s, t) {
    // Each step sounds like a clock
    const beat = t > 95 && t < 124 ? Math.max(0, 1 - ((t - 95) % 1.5) * 2.2) : 0
    mood(s, [
      [0, NIGHT, 0.56, 340], [33.6, DUSK, 0.58], [42, NIGHT, 0.7, 290], [66, DUSK, 0.66, 300], [90, NIGHT, 0.8, 250], [124.6, PALE, 0.76, 280],
      [135, PALE, 0.74, 290], [153.6, NIGHT, 0.78, 250], [173, PALE, 0.7, 290], [205.6, NIGHT, 0.7, 290], [219.6, PALE, 0.62, 340], [227, NIGHT, 0.6, 320], [238, DAY, 0.44, 340],
    ])

    // Hundreds of nooses, swaying without any wind
    const wood = (a, b, bodies) => {
      ;[[-176, -40, 150], [-122, -66, 180], [-58, -52, 160], [8, -74, 190], [70, -54, 165], [128, -68, 180], [180, -42, 150]].forEach(([x, z, h], i) => {
        s.prop(x, z, [a + i * 0.12, b], (c) => tree(c, h, i + 71, { gnarl: 1.2 }))
        for (let k = 0; k < 3; k++) {
          const rx = x - 24 + k * 23
          const long = 24 + 26 * hash(i * 3 + k)
          s.prop(rx, z + 6 + k * 3, [a + 1 + (i + k) * 0.16, b], (c) => rope(c, long, t, i * 3 + k), { y: h * 0.86 })
          if (bodies && (i * 3 + k) % 4 === 1) {
            const sway = Math.sin(t * 0.9 + (i * 3 + k) * 2.1) * 0.07
            s.actor({ ...CITIZENS[(i + k) % 4], held: null, seed: 200 + i }, [[0, rx - Math.sin(sway) * long, z + 7 + k * 3]], {
              from: bodies + i * 0.2, to: b, face: i % 2 ? 1 : -1, y: h * 0.86 - long - 56, shadow: 0, alpha: 0.85, acts: [[0, 400, () => HANGING]],
            })
          }
        }
      })
    }
    if (t < 34.4) wood(0.2, 33.8, 19.6)
    party(s, [5, 34], { at: { odd: [16, 16], samuel: [-34, 2], marigold: [-12, 34], chamel: [-66, 22] }, enter: -1, takes: 6, face: 1, acts: { all: [[21, 25.6, still(FEAR)]] } })
    s.actor({ ...VERADIS, held: null }, [[4.6, -170, 24], [11.6, 56, 24]], { from: 5, to: 34, face: t > 12 ? 1 : 0 })

    // A tent far larger on the inside
    const camp = [34, 42.4]
    s.prop(0, -56, camp, (c) => tent(c, 250, 128), { size: 1.05 })
    s.prop(-150, -34, camp, (c) => tent(c, 84, 60))
    s.prop(152, -36, camp, (c) => tent(c, 90, 64))
    ;[[-92, 10], [-50, 30], [42, 28], [90, 8], [0, 6]].forEach(([x, z], i) => {
      s.actor({ ...HOBGOBLINS[i % 2], held: 'axe', shield: false, seed: 210 + i }, [[0, x, z]], {
        from: 34.4 + i * 0.12, to: 42.4, face: i % 2 ? -1 : 1,
        acts: [[35, 43, (now) => { const k = Math.sin(now * 4.4 + i * 1.7) * 0.5 + 0.5; return { ...STAND, lean: lerp(-8, 34, k), tF: 24, tB: -20, sB: -30, aF: lerp(166, 60, k), fF: lerp(210, 58, k), aB: lerp(150, 60, k), fB: lerp(200, 58, k), w: lerp(230, 50, k) } }]],
      })
      s.prop(x + 26, z + 6, camp, (c) => { c.fillStyle = '#2a1c12'; c.beginPath(); c.ellipse(0, 0, 17, 9, 0, Math.PI, 0); c.fill() })
    })

    // It would only open for fresh death
    const tomb = [42.6, 135.6]
    s.prop(0, -40, tomb, (c) => cave(c, 380, 196, 12), { over: -6 })
    const blood = 0.55 * by(t, 73, 82) + 0.2 * by(t, 82.4, 85) + 0.25 * by(t, 86, 90)
    const open = by(t, 92.6, 97.6)
    s.prop(0, -34, tomb, (c) => ironDoor(c, 118, 136, open, blood))
    if (open > 0) s.add(0, -30, (c) => { for (let i = 0; i < 6; i++) glow(c, Math.sin(t + i * 2) * 26, -30 - i * 11, 26, DARK, 0.7) }, { alpha: during(t, 93, 124, 2, 3) })
    // The missing crew, in chains
    ;[[-46, 0], [-24, 8], [24, 8], [46, 0]].forEach(([x, z], i) => {
      const dies = 70 + i * 1.9
      s.actor({ ...SAILORS[i % 2], height: 52, seed: 220 + i }, [[0, x, z]], {
        from: 48.6 + i * 0.2, to: 135.4, face: x < 0 ? 1 : -1, acts: [[0, dies, () => ({ ...BOWED, bound: true })], [dies, 200, falling(BOWED, dies)]],
      })
    })
    s.actor(VARROX, [[54, 210, 16], [58.6, 74, 18], [66, 74, 18], [68, 60, 16], [124, 60, 16], [126.6, 34, 18]], {
      from: 54, to: 136, face: t > 58.6 ? -1 : 0,
      acts: [[59, 65.6, talking(5)], [68.4, 82, still(GUARD)], [126.8, 133.6, still({ ...KNEEL, head: 28 })], [133.6, 200, falling(KNEEL, 133.8)]],
    })
    crowd(s, HOBGOBLINS, [[108, 0], [126, 30]], [43.4, 66.8], { face: -1 })

    // So our heroes did what heroes do
    party(s, [62.6, 124.4], {
      at: { odd: [-44, 26], samuel: [-92, 8], marigold: [-104, 36], chamel: [-134, 18] }, enter: -1, takes: 3, face: 1, armed: [66, 90], cosmos: t < 84,
      moves: { samuel: [[82.6, -92, 8], [84.8, -6, 20]], odd: [[90, -44, 26]] },
      acts: {
        odd: [[69.6, 81, still(GUARD)], [81, 200, falling(FEAR, 81.2)]],
        samuel: [[68, 82, still(CAST)], [82, 84.6, still({ ...FEAR, lean: -26, aF: 160, fF: 210 })], [84.6, 200, falling(FEAR, 84.7, 0.4)]],
        marigold: [[68, 82, still(CAST)], [82, 200, still(FEAR)]], chamel: [[69, 82, still(GUARD)], [82, 200, still(FEAR)]],
      },
    })
    duel(s, null, HOBGOBLINS[1], [-26, 26], [69.4, 75], { lies: 92 })
    duel(s, null, HOBGOBLINS[0], [-118, 20], [70, 77.4], { lies: 92, seed: 2, reach: 40 })

    // He has many names
    const king = [
      [96, 0, -34], [104, 0, -22], [105.6, 0, -22], [113, 0, -8], [115, 0, -8], [122, 0, 6], [134, 0, 6], [147, 0, 6], [152, 0, 6],
    ]
    s.actor(HANGED_KING, king, {
      from: 95.6, to: 153.4, face: t < 135 ? 1 : -1, size: 1.12,
      acts: [[128.6, 134.6, still({ ...REACH, aF: 64, fF: 78, head: 14 })], [137, 152, talking(8, 0.6)]],
    })
    // No more choices, no more war
    ;[-128, -88, 88, 128].forEach((x, i) => {
      const bow = by(t, 146.6 + i * 0.5, 149 + i * 0.5)
      s.actor(CITIZENS[i], [[136, x * 1.6, 14], [140, x, 14 + (i % 2) * 18]], {
        from: 135.8 + i * 0.3, to: 153.4, face: x < 0 ? 1 : -1, acts: [[141, 147 + i * 0.5, i % 2 ? still(GUARD) : talking(i)], [147 + i * 0.5, 160, still({ ...STAND, head: 40, lean: 16 })]],
      })
      s.prop(x, 14 + (i % 2) * 18, [141, 153.4], (c) => { c.strokeStyle = `rgba(${DARK}, ${0.8 * bow})`; c.lineWidth = 0.8; c.beginPath(); for (const dx of [-7, 0, 7]) { c.moveTo(dx, -36); c.lineTo(dx * 1.6, -190) } c.stroke() }, { over: 1 })
    })

    // He knew them, too
    const pieces = [154, 159.4]
    if (t > pieces[0] && t < pieces[1]) {
      const k = by(t, 156, 159.4)
      s.actor(FAMOUS_BROTHER, [[0, 0, 6]], { from: 153.8, to: 159.6, face: 1, size: 1.2, acts: [[154, 160, still(CAST)]] })
      s.add(0, 8, (c) => {
        for (let i = 0; i < 26; i++) {
          glow(c, Math.sin(i * 2.4) * (10 + 70 * k), -34 + Math.cos(i * 1.7) * (30 + 40 * k), 5 + 4 * hash(i), EMBER, 0.9 * k)
        }
        c.globalCompositeOperation = 'destination-out'
        for (let i = 0; i < 7; i++) c.fillRect(-40, -12 - i * 10, 80, 3.4 * k)
        c.globalCompositeOperation = 'source-over'
      }, { over: 3 })
    }
    s.actor({ ...CHAMEL, ears: false, pattern: false, hat: 'shaggy', seed: 231 }, [[0, 0, 6]], { from: 159.8, to: 166.4, face: 1, size: 1.2, acts: [[160, 163.6, playing], [163.6, 170, falling(FEAR, 163.8)]] })
    s.actor({ ...CITIZENS[3], seed: 232 }, [[0, -8, 8]], { from: 166.2, to: 172.8, face: 1, size: 1.2, acts: [[166.4, 169.4, still(FEAR)], [169.4, 180, falling(FEAR, 169.6)]] })
    s.actor({ ...HOBGOBLINS[1], face: null, seed: 233 }, [[0, 38, 8]], { from: 166.6, to: 172.8, face: -1, size: 1.2, alpha: 0.8, acts: [[167, 168.8, still(GUARD)], [168.8, 171, still({ ...REACH, w: 50 })]] })

    // The tears of joy were not hers
    const hall = [173, 206]
    s.prop(0, -40, hall, (c) => cave(c, 380, 196, 12), { over: -6 })
    s.prop(0, -34, hall, (c) => ironDoor(c, 118, 136, 1, 1))
    s.actor(unarmed(MARIGOLD), [[173, -96, 20], [179.6, -42, 20]], { from: 173.2, to: 206, face: 1, acts: [[180, 184, still({ ...CAST, lean: -8, head: -18 })], [184, 206, still({ ...STAND, head: -20 })]], size: 1.2 })
    if (t > 178 && t < 192) {
      s.add(-40, 24, (c) => {
        for (let i = 0; i < 5; i++) { const k = (t * 0.7 + i / 5) % 1; glow(c, 7, -40 + k * 40, 3.4, '255, 250, 230', 1 - k) }
      }, { over: 30, alpha: during(t, 178, 192) })
    }
    s.actor(HANGED_KING, [[0, 24, 10], [219, 24, 10]], { from: 173.2, to: 206, face: -1, size: 1.12, acts: [[184.4, 192, still({ ...REACH, head: 22, aF: 50, fF: 70 })]] })
    // It made no difference to the King
    s.actor(VERADIS, [[191.6, 210, 22], [195, 58, 20]], { from: 191.6, to: 206, face: t > 195 ? -1 : 0, size: 1.1, acts: [[195, 200.4, still({ ...REACH, aF: 100, fF: 96, w: 96 })], [200.4, 300, falling(FEAR, 200.6)]] })
    if (t > 194.6 && t < 201) s.add(38, 22, (c) => { for (let i = 0; i < 6; i++) glow(c, Math.sin(i * 2) * 12, -46 + Math.cos(i * 3) * 9, 8, '244, 250, 255', 0.8) }, { alpha: during(t, 194.6, 201, 0.3, 1), over: 30 })
    party(s, [173.2, 206], { without: ['marigold'], at: { odd: [-96, 34], samuel: [-124, 6], chamel: [-152, 24] }, face: 1, cosmos: false, acts: { odd: [[0, 300, still(KNEEL)]], samuel: [[0, 300, still(KNEEL)]], chamel: [[0, 300, still(FEAR)]] } })

    // How fortunate that a kind traveller happened to be passing
    if (t > 205.6 && t < 240) wood(206, 238.6, 0)
    s.actor({ ...CHAMEL, held: null }, [[206, -60, 16], [209, 0, 16], [219.4, 0, 16], [226.6, 0, 16]], {
      from: 206.2, to: 227.4, acts: [[209.2, 218.4, still({ ...STAND, head: 34, lean: 10, aF: 44, fF: 92, aB: 40, fB: 88 })], [219, 227, still({ ...KNEEL, head: 30 })]], face: t > 209 ? 1 : 0,
    })
    if (t > 208 && t < 219) s.add(14, 17, (c) => { ink(c, (p) => { p.limb([-6, 0], [6, 0], 1.6, 1.6); p.limb([-3, 1], [-5, 16], 1.1, 1); p.limb([4, 1], [3, 21], 1.1, 1); p.cut([[-5, 0], [5, 0]], 0.7, LIGHT, 0.6) }) }, { y: 34 - 30 * by(t, 216.6, 218.6), alpha: during(t, 208, 219.4), over: 20 })
    s.actor(TRAVELLER, [[213, -210, 8], [217.4, -30, 10], [222, -30, 10], [226, -230, 4]], { from: 213, to: 226.6, acts: [[217.6, 221.4, still({ ...REACH, aF: 78, fF: 84 })]], face: t > 217.4 && t < 222 ? 1 : 0 })
    // Out into a world that had forgotten him
    s.actor(HANGED_KING, [[219.6, 90, -20], [228.6, 220, -30]], { from: 219.4, to: 228.4, size: 1.12 })

    // Saved by an overdue loan
    party(s, [227.6, 251], {
      at: { odd: [-20, 14], samuel: [-66, 8], marigold: [16, 34], chamel: [-96, 28] }, face: { odd: 1, samuel: 1, marigold: 1, chamel: 1 }, cosmos: false,
      acts: { odd: [[0, 235, still(KNEEL)]], samuel: [[0, 236, still(KNEEL)]], chamel: [[0, 235, still({ ...KNEEL, head: 34 })]] },
    })
    const perch = ease(span(t, 232.4, 236))
    s.prop(lerp(190, 62, perch), 18, [232.2, 251], (c) => raven(c, t, { flying: 1 - by(t, 235.6, 236.4) * 0.9 }), { y: lerp(140, 58, perch), size: 1.3, flip: true, over: 10 })
    s.prop(62, 14, [234, 251], (c) => crates(c, 2), { size: 1.05 })
    s.prop(-10, 44, [238, 251], (c) => { raccoon(c, 0, t); c.translate(15, -9); c.fillStyle = '#3a2316'; c.fillRect(-7, -9, 14, 18); c.fillStyle = LIGHT; c.fillRect(4.6, -8, 2, 16) }, { size: 1.15, shadow: 8 })
    s.prop(150, -34, [242.6, 251], (c) => ship(c, t, { lit: 1 }), { size: 0.62, y: Math.sin(t * 1.2) * 2 })
    s.prop(150, -24, [242.4, 251], (c) => waves(c, 150, t, 3, 0.5))
    s.prop(0, 44, [12, 34], (c) => fog(c, 440, 70, t, 0.5), { over: 60 })
    if (t > 92 && t < 98) s.add(0, 0, (c) => smoke(c, 0, 0, t, 8, { alpha: 0.5 * clamp(open * 2) }), { over: 10 })
    return { shake: 3 * during(t, 92.4, 97.6, 0.3, 1.4) + 1.6 * beat }
  },
}
