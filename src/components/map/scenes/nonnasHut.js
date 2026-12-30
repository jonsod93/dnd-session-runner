import { CHAMEL, KIRA, MERRICK, NONNA, NONNA_ROUSED, SURVIVOR, unarmed } from './cast'
import { figure, ink } from './figures'
import { BOWED, CAST, FEAR, KNEEL, REACH, STAND, during, lerp } from './motion'
import { cat, chimera, troll } from './beasts'
import { clash, smoke } from './props'
import { bookshelf, cage, cauldron, chair, hearth, hut, skull, tree } from './places'
import { by, mood, party, talking } from './stagecraft'
import { DUSK, NIGHT, falling, fighting, still } from './theatre'

// Times are seconds into the recording 04-shtriga-nonnas-hut

export const nonnasHut = {
  length: 114,
  portraits: { 'Shtriga Nonna': 53, 'Kira Greenwood': 82 },
  draw(s, t) {
    mood(s, [[0, DUSK, 0.46], [19.6, NIGHT, 0.6], [24, DUSK, 0.64, 300], [62, NIGHT, 0.74, 280], [66, DUSK, 0.66, 300], [90, NIGHT, 0.68, 310], [96, DUSK, 0.44]])

    // Small, cosy, smoke curling from the chimney
    const outside = (a, b, seed) => [[-170, -52, 130], [-116, -72, 150], [104, -70, 150], [160, -50, 130]].forEach(([x, z, h], i) => {
      s.prop(x, z, [a + i * 0.15, b], (c) => tree(c, h, seed + i, { gnarl: 0.9 }))
    })
    outside(0.2, 24.2, 31)
    const step = t > 21 && t < 25 ? (t - 21) * 4.4 : 0
    s.prop(lerp(0, 120, by(t, 21, 25)), -14, [0.3, 24.6], (c) => {
      const up = by(t, 19.6, 21)
      hut(c, t, { up, step })
      smoke(c, 21, -98 - 44 * up, t, 3, { rise: 70, size: 11, alpha: 0.5 })
    }, { size: 1.35 })
    s.prop(-54, 14, [2.2, 19.4], (c) => { c.rotate(Math.sin(t * 1.6) * 0.09); chair(c) })
    s.prop(-82, 6, [2.4, 19.4], (c) => { c.rotate(Math.sin(t * 1.4 + 1) * 0.09); chair(c) })
    ;[[52, 20], [78, 8], [-22, 30]].forEach(([x, z], i) => s.prop(x, z, [12 + i * 0.5, 20], (c) => cat(c, t + i), { size: 1.25, flip: i === 0, shadow: 9 }))

    // Bigger on the inside. Such places usually are.
    const inside = [24.4, 96]
    s.prop(-118, -48, inside, (c) => hearth(c, t), { size: 1.2 })
    s.prop(-52, -56, inside, (c) => bookshelf(c, 58, 92, 7))
    s.prop(116, -56, inside, (c) => bookshelf(c, 66, 96, 9))
    s.prop(12, -20, inside, (c) => cauldron(c, t), { size: 1.35 })
    s.prop(0, -60, [43.6, 96], (c) => chimera(c, t, by(t, 45, 49)), { y: 168, over: 1 })
    ;[[-64, 24], [70, 34], [-26, 38], [40, 26]].forEach(([x, z], i) => s.prop(x, z, [36.6 + i * 0.3, 66], (c) => { c.translate(0, -4); c.rotate(i); skull(c, 6) }, { shadow: 6 }))
    s.prop(112, 4, [39.4, 66], (c) => troll(c, t), { shadow: 30 })
    s.prop(-116, 20, [40, 66], (c) => troll(c, t + 2), { flip: true, shadow: 30 })
    ;[[62, 4], [-54, 6]].forEach(([x, z], i) => s.prop(x, z, [41.6 + i * 0.4, 66], (c) => cat(c, t + i * 3), { size: 1.3, flip: i === 0, shadow: 9 }))

    // She does so love to help
    s.actor(NONNA, [[0, 46, -14], [84, 46, -14], [86.6, 66, 0]], {
      from: 48.6, to: 87.6, face: -1,
      acts: [[49, 57, (now) => ({ ...REACH, aF: 66 + Math.sin(now * 3) * 14, fF: 78, w: 60 })], [57, 65, talking(3)], [66, 78, talking(5)]],
    })
    const reveal = during(t, 62.4, 66.6, 1.4, 1)
    s.actor({ ...NONNA_ROUSED, tone: '#2a1c12' }, [[0, 40, -46]], { from: 61, to: 68, face: -1, alpha: reveal, size: 1.45, acts: [[60, 70, still({ ...REACH, aF: 84, fF: 64, aB: 104, fB: 70 })]] })

    // Only to forget
    s.actor(SURVIVOR, [[65, -190, 16], [68.4, -36, 14], [76.6, -36, 14], [78, -74, 18]], {
      from: 65.4, to: 92.6, acts: [[68.8, 71.6, still(KNEEL)], [71.8, 76.4, still(FEAR)], [78, 93, still({ ...KNEEL, head: 30 })]], face: t > 68.4 && t < 76.6 ? 1 : 0,
    })
    s.prop(-74, 20, [77, 96], (c) => cage(c, 46, 58, by(t, 92.4, 93.4)), { y: 80 * (1 - by(t, 77, 78.2)), over: 6 })

    // A cheerful little adventurer
    const places = { odd: [-26, 30], samuel: [-122, 8], marigold: [-100, 40], chamel: [-56, 44] }
    const swallowed = [89.9, 93.7] // from her mouth, and back
    party(s, [79, 96], {
      at: places, without: ['chamel'], enter: -1, takes: 2.8, face: 1, armed: [87, 95.4],
      acts: { all: [[89.8, 91, still(FEAR)], [88, 95, still(CAST)]], odd: [[89.8, 90.8, still(FEAR)], [88, 95, fighting(0.2, 1.2)]] },
      moves: { odd: [[90.8, -26, 30], [91.8, 6, 26]] },
    })
    s.actor(t < 88 ? { ...KIRA, held: null } : KIRA, [[81.4, -210, 50], [84.4, 0, 50], [91, 0, 50], [92, 22, 46]], {
      from: 81.4, to: 96, acts: [[84.8, 87.6, talking(1)], [88, 95.6, fighting(0.6, 1.3)]], face: t > 84.4 ? (t < 88 ? -1 : 1) : 0,
    })
    s.actor(t > 87 ? CHAMEL : unarmed(CHAMEL), [[79.6, -266, 44], [82.7, -56, 44], [88, -56, 44], [89, -8, 14]], {
      from: 79.6, to: 89.5, face: t > 82.7 && t < 88 ? 1 : 0, acts: [[89, 90, still({ ...FEAR, lean: -20 })]],
    })
    // Her true shape
    const x = 66
    const belly = by(t, 89.9, 90.3) * (1 - by(t, 93.5, 93.8))
    const kick = Math.sin(t * 11) * 0.5 + Math.sin(t * 17) * 0.5
    s.actor(NONNA_ROUSED, [[0, x, 2]], {
      from: 87, to: 96.4, face: -1, size: 1.12,
      acts: [
        [88.4, 89.9, still({ ...REACH, lean: 14, aF: 70, fF: 96, aB: 58, fB: 92, w: 150 })], [89.9, 90.8, still({ ...STAND, lean: -34, head: -40, aF: 100, fF: 176, aB: 94, fB: 170, w: 176 })],
        [90.8, 93, (now) => ({ ...STAND, lean: -12 + Math.sin(now * 11) * 4, aF: 36, fF: 96, aB: 30, fB: 92, w: 170 })], [93, 94, still({ ...STAND, lean: 34, head: -26, aF: -20, fF: 10 })], [94, 200, falling(FEAR, 94.1)],
      ],
    })
    if (belly > 0) {
      // Somebody in there is not done yet
      s.add(x - 6, 3, (c) => {
        const w = 25 + kick * 3
        ink(c, (p) => p.soft([[-w * belly, 8], [-w * 1.12 * belly, -14 - kick * 5], [-w * 0.7 * belly, -31], [10, -30], [18, -10], [12, 10]]), { gap: 1 })
        c.translate(-6, 14)
        c.rotate(-0.5 + kick * 0.12)
        figure(c, { ...unarmed(CHAMEL), height: 36, tone: '#b9a272', violin: false }, { ...BOWED, lean: 30, aF: 80 + kick * 40, fF: 110 + kick * 30, aB: 60 - kick * 40, fB: 100, tF: 70 + kick * 26, sF: -40 + kick * 40 }, t)
      }, { y: 46, alpha: belly, over: 6 })
    }
    // In he goes, head first, and out he comes
    const mouth = [x - 28, 90]
    const way = t < 91 ? by(t, 89.3, 90.1) : 1 - by(t, 93.6, 94.7)
    if ((t > 89.3 && t < 90.2) || (t > 93.6 && t < 96.4)) {
      const out = t > 91
      s.actor(unarmed(CHAMEL), [[0, lerp(out ? -44 : -8, mouth[0], way), 14]], { from: 80, to: out ? 96.2 : 200, face: out ? -1 : 1, y: lerp(0, mouth[1], way) + Math.sin(way * Math.PI) * 18, size: lerp(1, 0.4, way), shadow: 0, over: 30, acts: [[0, 200, (now) => ({ ...FEAR, lean: -30 + Math.sin(now * 14) * 12, tF: 40 + Math.sin(now * 15) * 30, tB: -30 })], [94.7, 200, still({ ...KNEEL, head: 20 })]] })
    }
    if (t > 88.2 && t < 94) s.add(40, 10, (c) => clash(c, 0, -46, ((t * 1.1) % 1) * 2.4 - 0.7), { over: 30 })

    // They got Brenna out
    outside(96, 116, 41)
    s.prop(128, -30, [96, 112], (c) => { c.rotate(0.24); hut(c, t, { up: 0 }); smoke(c, 0, -60, t, 5, { alpha: 0.6 }) })
    party(s, [96.2, 116], { at: { odd: [-14, 6], samuel: [-54, 0], marigold: [-42, 32], chamel: [-88, 18] }, face: 1 })
    s.actor({ ...KIRA, held: null }, [[0, -112, 34]], { from: 96.4, face: 1 })
    s.actor(SURVIVOR, [[0, 30, 14]], { from: 96, face: -1, acts: [[97, 103, talking(2, 0.8)], [103.4, 114, still({ ...REACH, aB: 90, fB: 92, aF: 10, fF: 30 })]] })
    // He had fled, just as she had
    s.actor(MERRICK, [[103.4, 70, -34], [114, 190, -20]], { from: 103.2, alpha: 0.5 })
  },
}
