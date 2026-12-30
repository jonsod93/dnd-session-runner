import { CHAMEL, CORBEN, CULTIST, unarmed } from './cast'
import { INK, ink } from './figures'
import { CAST, FEAR, GUARD, KNEEL, REACH, STAND, clamp, during, ease, lerp, span } from './motion'
import { quadruped, serpent } from './beasts'
import { DARK, GOLD, glow, waves } from './props'
import { altar, bridge, cave, jungle, pillar, rocks, rubble, skull, undergrowth } from './places'
import { by, crowd, mood, party, revival, stones, watching } from './stagecraft'
import { DAY, DUSK, NIGHT, falling, running, still } from './theatre'

// Times are seconds into the recording 09-the-ruins-of-zengar

const SPOTS = { odd: [-10, 16], samuel: [-54, 2], marigold: [-34, 34], chamel: [-82, 20] }
const each = (make) => Object.fromEntries(Object.entries(SPOTS).map(([name, [x, z]], i) => [name, make(x, z, i)]))

export const zengar = {
  length: 160,
  portraits: { 'Glaive Beast': 7, 'Zengar': 38 },
  draw(s, t) {
    mood(s, [[0, DAY, 0.4, 350], [15, NIGHT, 0.7, 290], [23, DUSK, 0.66, 310], [84, NIGHT, 0.76, 280], [90, NIGHT, 0.82, 220], [117.6, '255, 248, 228', 0.7, 280], [125.4, DAY, 0.34, 360], [145.6, NIGHT, 0.64, 310]])

    // The ground decided it had had enough
    const green = [0.2, 16.2]
    s.prop(0, -72, green, (c) => jungle(c, 440, 190, 15, t))
    s.prop(-196, 36, green, (c) => undergrowth(c, 120, 36, 2, t), { over: 12 })
    s.prop(20, 30, [14, 16.6], (c) => { c.fillStyle = INK; c.beginPath(); c.ellipse(-20, 0, 130 * by(t, 14, 15.4), 34 * by(t, 14, 15.4), 0, 0, 7); c.fill() }, { over: -40 })
    s.actor(CORBEN, [[0.4, -60, 8], [4, 66, 4], [8.6, 66, 4], [11, 190, -8]], { from: 0.4, to: 13, acts: [[4.2, 8.4, still({ ...STAND, aF: 98, fF: 172, w: 20 })], [8.6, 13, running]] })
    s.prop(lerp(-300, -112, by(t, 6.6, 12)), 6, [6.4, 16], (c) => quadruped(c, t, { kind: 'glaive', gait: t * 9, size: 1.5 }), { shadow: 40 })
    party(s, [0.4, 16.8], {
      at: SPOTS, enter: -1, takes: 3.4, face: t < 8.6 ? 1 : 0, cosmos: t < 14.2,
      moves: each((x, z) => [[9, x, z], [13.6, x + 74, z]]), acts: { all: [[9, 13.6, running], [13.8, 17, still({ ...FEAR, aF: 160, fF: 190, aB: 150, fB: 186 })]] },
      options: each((x, z, i) => ({ sink: 150 * ease(span(t, 14.2 + i * 0.12, 15.9)) })),
    })

    // Snakes carved in stone, and faithful still on duty
    const temple = [16.6, 90]
    s.prop(0, -58, temple, (c) => cave(c, 430, 214, 8), { over: -8 })
    ;[-150, -96, 96, 150].forEach((x, i) => s.prop(x, -44, [20 + i * 0.2, 90], (c) => pillar(c, 118, { snake: true, broken: i === 3 ? 1 : 0 }), { size: 1.15 }))
    s.prop(0, -40, [21, 90], (c) => altar(c, 74), { size: 1.2 })
    ;[-26, -9, 8, 25].forEach((x, i) => s.prop(x, -38, [24 + i * 0.3, 68], (c) => { c.translate(0, -5); skull(c, 7) }, { y: 34 }))
    s.prop(-9, -37, [27.6, 68], (c) => { c.translate(9, -5); skull(c, 7) }, { y: 47 })
    s.prop(0, 50, [28, 90], (c) => waves(c, 230, t, 2, 0.4), { over: 20 })
    // Falling, one after the other
    if (t > 16.6 && t < 19.6) rubbleAt(s, t, by(t, 16.6, 17.4) * (1 - by(t, 18.6, 19.6)))
    party(s, [17, 46], {
      at: { odd: [-58, 24], samuel: [-104, 6], marigold: [-82, 38], chamel: [-128, 26] }, face: 1,
      options: each((x, z, i) => ({ y: 150 * (1 - ease(span(t, 17.2 + i * 0.2, 18.4 + i * 0.2))) ** 2 })),
      acts: { all: [[17, 20.4, still({ ...KNEEL, head: 20 })], [34, 46, still({ ...STAND, lean: 14, tF: 24, tB: -14, sB: -30 })]] },
    })
    crowd(s, [CULTIST], [[70, 12], [118, 0]], [32.6, 54], { face: t % 6 < 3 ? -1 : 1 })
    // Deeper in, a great serpent
    const dying = by(t, 62, 65.6)
    s.prop(58, -2, [53, 66], (c) => { c.rotate(0.25 * dying); serpent(c, t, { hood: true, rise: 1 - 0.8 * dying, strike: Math.max(0, Math.sin(t * 2.6)) ** 6 * (1 - dying) }) }, { flip: true, size: 1.35, shadow: 50, alpha: 1 - 0.4 * dying })
    if (dying > 0) s.add(58, 0, (c) => { for (let i = 0; i < 14; i++) { const k = ((t - 62) * 0.35 + i / 14) % 1; glow(c, Math.sin(i * 2.2 + t) * 50, -k * 190, 14, i % 2 ? DARK : '255, 246, 220', 0.6 * Math.sin(k * Math.PI)) } }, { alpha: during(t, 62, 69), over: 20 })
    party(s, [46.2, 90], {
      at: { odd: [-34, 22], samuel: [-88, 4], marigold: [-66, 38], chamel: [-112, 24] }, enter: -1, takes: 3, face: 1, armed: [54, 67],
      moves: { samuel: [[75.6, -88, 4], [81, -14, -20]] },
      acts: { odd: [[54.6, 65, still(GUARD)]], samuel: [[54.6, 65, still(CAST)], [81.4, 84.6, still(REACH)]], marigold: [[54.6, 65, still(CAST)]], chamel: [[54.6, 65, still(GUARD)]], all: [[84.6, 90, still(FEAR)]] },
    })
    // Just lying there
    s.prop(0, -36, [68.6, 85.4], (c) => {
      glow(c, 0, -8, 46, GOLD, 0.7 + 0.15 * Math.sin(t * 2))
      ink(c, (p) => { p.poly([[-9, 0], [-12, -9], [0, -19], [12, -9], [9, 0]]); p.cut([[0, -4], [0, -14]], 5, '#ffe3a0', 1) }, { gap: 0 })
    }, { y: lerp(34, 62, by(t, 83, 84.6)), size: 1.1 })
    if (t > 84) rubbleAt(s, t, by(t, 84, 86) * (1 - by(t, 90.6, 92)))

    // No flourish, no final song
    party(s, [90.4, 118], {
      at: { odd: [26, 6], samuel: [-46, 6], marigold: [-22, 32], chamel: [14, 24] }, face: { odd: -1, samuel: 1, marigold: 1, chamel: 1 }, cosmos: false,
      acts: {
        chamel: [[0, 200, () => ({ ...STAND, fall: 1, aF: -12, fF: 4 })]], odd: [[92, 118, still({ ...KNEEL, head: 34 })]],
        samuel: [[92.4, 118, still({ ...STAND, head: 34 })]], marigold: [[91.6, 118, still({ ...KNEEL, head: 20 })]],
      },
    })
    stones(s, [98.8, 117.4], { spent: 1, when: 111 })
    revival(s, [109.6, 118], 6, 24)

    // A bridge
    s.prop(0, 0, [117.8, 125.8], (c) => { glow(c, 90, -46, 90, '255, 255, 246', 0.8); bridge(c, 280) }, { size: 1.15 })
    const crossing = lerp(-0.4, 0.06, by(t, 118, 124.4))
    s.actor(unarmed(CHAMEL), [[118, -122, 0], [124.6, 18, 0], [125.6, 18, 0]], { from: 118, to: 125.8, y: 53 * (1 - (crossing * 2) ** 2) - 9, shadow: 0, over: 3 })
    s.prop(0, 26, [117.8, 125.8], (c) => { for (let i = 0; i < 9; i++) glow(c, (i - 4) * 42 + Math.sin(t * 0.5 + i) * 10, 8, 44, '255, 250, 236', 0.7, 0.5) }, { over: 30 })

    // A happy ending after all
    const day = [125.8, 146.4]
    s.prop(0, -74, day, (c) => jungle(c, 440, 190, 18, t))
    s.prop(-120, -16, day, (c) => rocks(c, 130, 60, 6))
    party(s, [126.6, 146.6], { at: { odd: [-24, 18], samuel: [-74, 4], marigold: [-50, 36], chamel: [-96, 24] }, enter: -1, takes: 4, face: 1, acts: { all: [[142.2, 147, still(FEAR)]] } })
    const struck = 142.3
    s.actor({ ...CORBEN, held: null }, [[0, 66, 14]], { from: 131.6, to: 160, face: -1, acts: [[133.6, 142, still({ ...REACH, aF: 104, fF: 118, aB: 82, fB: 100, lean: -4 })], [struck, 144.6, still({ ...FEAR, lean: -18, head: -24 })], [144.6, 200, falling(FEAR, 144.8)]] })
    const thrust = ease(span(t, struck - 0.1, struck + 0.12)) * (1 - ease(span(t, 144.6, 145.2)))
    if (thrust > 0) s.add(66, 15, (c) => { ink(c, (p) => { const tip = lerp(120, -34, thrust); p.curve((path) => { path.moveTo(124, -58); path.quadraticCurveTo(lerp(124, tip, 0.5), -62, tip, -34); path.quadraticCurveTo(lerp(124, tip, 0.5), -52, 124, -46) }); for (let i = 1; i < 6; i++) { const k = i / 6; const x = lerp(118, tip, k); p.poly([[x - 3, -55 + k * k * 18], [x + 3, -66 + k * k * 20], [x + 5, -55 + k * k * 18]]) } }) }, { over: 4 })
    s.prop(lerp(230, 176, by(t, 141.4, 142.4)), 2, [141.4, 150], (c) => quadruped(c, t, { kind: 'glaive', size: 1.6, gait: t > 145.6 ? t * 9 : 0 }), { flip: true, shadow: 40 })

    // They ran, and they hid
    s.prop(0, -74, [146.4, 164], (c) => jungle(c, 440, 190, 24, t))
    party(s, [146.8, 164], { at: { odd: [-130, 10], samuel: [-160, 0], marigold: [-146, 30], chamel: [-180, 20] }, moves: { odd: [[147, -130, 10], [151.4, 34, 18]], samuel: [[147, -160, 0], [152, -10, 8]], marigold: [[147, -146, 30], [152.2, 8, 30]], chamel: [[147, -180, 20], [152.6, -36, 24]] }, face: t > 152.6 ? -1 : 0, acts: { all: [[147, 151.6, running], [152.4, 170, still({ ...KNEEL, head: 16 })]] } })
    s.prop(0, 40, [146.6, 164], (c) => undergrowth(c, 210, 44, 9, t), { over: 30 })
    watching(s, [153.4, 164], [[-128, -30, 48], [132, -36, 62]])
    return { shake: 3 * during(t, 13.8, 16.4, 0.2, 0.6) + 4 * during(t, 84, 91, 0.6, 1.4) + 3 * clamp(thrust) * (1 - by(t, 142.4, 143)) }
  },
}

function rubbleAt(s, t, amount) {
  s.add(0, 20, (c) => rubble(c, 340, 200, t, 3, amount), { over: 40 })
}
