import { CALITHA, CHILDREN, CITIZENS, CORBEN, CULTIST, HIGH_MAGE, SAMUEL, VILLAGER, WIDOW, unarmed } from './cast'
import { INK, ink } from './figures'
import { CAST, FEAR, REACH, STAND, during, lerp } from './motion'
import { GOLD, glow, waves } from './props'
import { chair, jungle, palm, room, rope, tree, undergrowth } from './places'
import { crowd, mood, papers, party, talking, watching } from './stagecraft'
import { DAY, DUSK, NIGHT, running, still } from './theatre'

// Times are seconds into the recording 08-shadaras-cove

// A market on a platform, high up around a trunk
function platform(ctx, t, seed) {
  ink(ctx, (p) => {
    p.poly([[-46, -4], [-43, 0], [43, 0], [46, -4]])
    for (const x of [-34, 34]) p.limb([x, 0], [x * 0.3, 26], 1.3, 1.3)
    p.poly([[-38, -4], [-36, -30], [-42, -31], [-25, -42], [-8, -31], [-14, -30], [-12, -4], [-15, -4], [-17, -28], [-33, -28], [-35, -4]])
    p.poly([[12, -4], [14, -27], [8, -28], [24, -38], [42, -28], [36, -27], [38, -4], [35, -4], [33, -25], [17, -25], [15, -4]])
    for (let i = 0; i < 6; i++) p.dot([-32 + i * 3.4, -7], 1.8)
    for (let i = 0; i < 5; i++) p.dot([19 + i * 3.6, -7], 2)
  }, { tone: '#33241a', gap: 0.8 })
  glow(ctx, -25, -20, 11, GOLD, 0.6 + 0.1 * Math.sin(t * 5 + seed))
  glow(ctx, 25, -18, 11, GOLD, 0.6 + 0.1 * Math.sin(t * 6 + seed))
}

function emptyBoat(ctx, t, seed) {
  ctx.rotate(Math.sin(t * 1.1 + seed) * 0.06)
  ink(ctx, (p) => p.curve((path) => {
    path.moveTo(-32, -13)
    path.quadraticCurveTo(-24, 3, 0, 3)
    path.quadraticCurveTo(24, 3, 34, -15)
    path.quadraticCurveTo(12, -6, -32, -13)
  }))
}

export const shadarasCove = {
  length: 169,
  portraits: { 'Corben Thornstep': 147 },
  draw(s, t) {
    mood(s, [[0, DAY, 0.28, 370], [23.4, DUSK, 0.58, 300], [37, NIGHT, 0.62, 300], [50, NIGHT, 0.7, 290], [59, DUSK, 0.6, 310], [84, NIGHT, 0.74, 240], [91, DUSK, 0.64, 280], [110, DAY, 0.36, 340], [127, DUSK, 0.52, 330], [146, DAY, 0.34, 360], [162, DUSK, 0.5, 350]])

    // The jungle comes all the way down to the water
    const cove = [0.2, 23.6]
    s.prop(0, -78, cove, (c) => jungle(c, 430, 190, 4, t))
    ;[[-118, 170], [92, 184]].forEach(([x, h], i) => {
      s.prop(x, -40, cove, (c) => tree(c, h, 81 + i, { leaves: 1.2, gnarl: 0.4 }), { size: 1.15 })
      s.prop(x, -36, [2 + i, 23.6], (c) => platform(c, t, i), { y: 62 })
      s.actor(VILLAGER, [[0, x - 4, -34]], { from: 2.6 + i, to: 23.6, face: i ? 1 : -1, y: 66, size: 0.72, shadow: 0 })
    })
    s.prop(-170, 20, cove, (c) => palm(c, 118, 3, t, INK))
    s.prop(178, 26, cove, (c) => palm(c, 104, 8, t, INK))
    ;[44, 60].forEach((z, i) => s.prop(0, z, cove, (c) => waves(c, 280, t, i, 0.4)))
    crowd(s, [...CITIZENS, VILLAGER], [[22, 0], [54, 12], [130, 10]], [3, 23.6], { face: -1 })
    party(s, [1, 23.4], { at: { odd: [-14, 18], samuel: [-56, 4], marigold: [-34, 34], chamel: [-82, 24] }, enter: -1, takes: 5, face: 1 })

    // A king who swings, a rope drawn tight
    const library = [23.8, 37]
    s.prop(0, -50, library, (c) => room(c, 290, 130, { seed: 41 }))
    s.actor(CALITHA, [[0, 34, 12]], { from: 24.4, to: 37, face: -1, acts: [[26, 36, talking(4)]] })
    party(s, [24.2, 37], { at: { odd: [-34, 18], samuel: [-72, 4], marigold: [-52, 36], chamel: [-102, 22] }, face: 1 })
    s.prop(96, 14, [30.6, 37], (c) => { rope(c, 44, t, 1) }, { y: 150, size: 1.5, over: 20 })
    CHILDREN.forEach((look, i) => {
      const a = t * 1.1 + i * Math.PI
      s.actor({ ...look, seed: 115 + i }, [[30, 96 + Math.cos(a) * 26, 22 + Math.sin(a) * 10]], { from: 30.8, to: 37, face: Math.sin(a) > 0 ? -1 : 1, acts: [[30, 38, running]] })
    })

    // They do not simply open their doors to strangers
    const doors = [37.2, 50.4]
    s.prop(20, -40, doors, (c) => {
      ink(c, (p) => {
        p.poly([[-120, 0], [-104, -120], [-60, -168], [58, -172], [106, -118], [122, 0]])
        p.cut([[0, -4], [0, -92]], 1.2, undefined, 0.5)
        p.cut([[-30, -2], [-30, -74], [0, -104], [30, -74], [30, -2]], 1.6, undefined, 0.6)
      }, { tone: '#5d482f' })
    })
    s.actor(CULTIST, [[0, -26, -20]], { from: 38, to: 50.4, face: -1 })
    s.actor({ ...CULTIST, seed: 240 }, [[0, 66, -20]], { from: 38.2, to: 50.4, face: -1 })
    party(s, [37.8, 50.4], { at: { odd: [-66, 18], samuel: [-100, 4], marigold: [-84, 36], chamel: [-130, 22] }, face: 1 })
    // The King had followers here
    ;[[-150, -50], [-86, -72], [-14, -60], [60, -74], [128, -52]].forEach(([x, z], i) => {
      s.prop(x, z, [50.6 + i * 0.1, 59.4], (c) => tree(c, 160, 91 + i, { gnarl: 1.1 }))
      s.prop(x + 14, z + 6, [51.6 + i * 0.2, 59.4], (c) => rope(c, 34, t, i), { y: 128 })
    })
    ;[[-104, 6], [-56, 26], [0, 4], [54, 26], [100, 6]].forEach(([x, z], i) => s.actor({ ...CULTIST, seed: 241 + i, held: i % 2 ? 'spear' : undefined }, [[0, x, z]], { from: 51.4 + i * 0.3, to: 59.4, face: x < 0 ? 1 : -1 }))

    // She, of all people, would want to hear it
    s.actor(unarmed(SAMUEL), [[0, -78, 14]], { from: 59.4, to: 109.8, face: 1, acts: [[63, 72, still(CAST)], [73, 84, still({ ...REACH, aB: 60, fB: 80 })], [84, 91, still({ ...STAND, head: 34, lean: 10 })], [92, 98, still(CAST)], [98, 106, talking(1, 0.7)]] })
    const word = during(t, 63.4, 74, 1, 1)
    if (word > 0) for (let i = 0; i < 7; i++) { const k = ((t - 63) * 0.4 + i / 7) % 1; s.add(lerp(-62, 70, k), 14, (c) => glow(c, 0, 0, 6, GOLD, Math.sin(k * Math.PI)), { y: 52 + Math.sin(k * Math.PI) * 48, over: 40, alpha: word }) }
    const home = [67, 84.6]
    s.prop(106, -34, home, (c) => room(c, 130, 104, { shelves: false }))
    s.actor(WIDOW, [[0, 82, 8]], { from: 67.4, to: 84.4, face: t > 81.6 ? 1 : -1, acts: [[72.6, 79, talking(6)], [79, 81.6, still({ ...REACH, aF: 96, fF: 94 })]] })
    CHILDREN.forEach((look, i) => s.actor(look, [[0, 108 + i * 18, 14 + i * 6]], { from: 68, to: 84.4, face: -1 }))
    // Not like this, he said
    s.actor(HIGH_MAGE, [[0, 54, 8]], { from: 91.4, to: 109.8, size: 1.12, alpha: 0.86, face: t > 98 && t < 102 ? (Math.floor(t) % 2 ? 1 : -1) : -1, acts: [[92, 97.6, talking(5, 0.7)], [102, 107, talking(3)]] })
    if (t > 91 && t < 110) s.add(54, 6, (c) => glow(c, 0, -36, 58, '255, 246, 220', 0.55), { alpha: during(t, 91, 110), over: -3 })

    // The Emerald Jungle
    const green = [110.4, 126.8]
    s.prop(70, -66, green, (c) => jungle(c, 260, 176, 9, t))
    s.prop(110, 26, green, (c) => undergrowth(c, 130, 34, 3, t), { over: 6 })
    party(s, [110.2, 126.8], { at: { odd: [-34, 16], samuel: [-72, 2], marigold: [-54, 34], chamel: [-100, 22] }, enter: -1, takes: 4, face: 1 })
    papers(s, [112, 121], 2, { y: 100, spread: 60 })

    // A land out of balance. Charming.
    const deep = [127, 146]
    s.prop(0, -72, deep, (c) => jungle(c, 430, 184, 6, t))
    watching(s, [128.6, 133.4], [[-120, -40, 60], [-60, -44, 36], [30, -46, 70], [92, -40, 44], [140, -44, 78], [-20, -44, 92]])
    s.prop(0, 4, [131.8, 137], (c) => chair(c, 1), { size: 1.5 })
    ;[20, 40, 58].forEach((z, i) => s.prop(0, z, [136, 146], (c) => waves(c, 270 - i * 14, t, i, 0.42)))
    ;[[-96, 26], [-14, 44], [74, 30]].forEach(([x, z], i) => s.prop(x + (t - 136) * 2.4, z, [136.4 + i * 0.4, 146], (c) => emptyBoat(c, t, i), { size: 1.25, over: 3 }))

    // If he says stop, you stop. If he says run, you run.
    s.prop(0, -72, [146.2, 172], (c) => jungle(c, 440, 190, 12, t))
    s.prop(-192, 34, [146.4, 172], (c) => undergrowth(c, 120, 36, 5, t), { over: 10 })
    s.prop(158, 30, [146.4, 172], (c) => undergrowth(c, 120, 40, 7, t), { over: 10 })
    s.actor(CORBEN, [[146.4, 200, 14], [149.4, 40, 14], [156.4, 40, 14], [157.4, 84, 14], [162, 84, 14], [170, 250, 0]], {
      from: 146.4, to: 171.4, face: t > 149.4 && t < 156 ? -1 : 0,
      acts: [[150, 153, talking(3)], [153, 156, still({ ...STAND, aF: 98, fF: 172, w: 20 })], [156.3, 157.6, running]],
    })
    party(s, [146.4, 172], {
      at: { odd: [-26, 16], samuel: [-68, 2], marigold: [-48, 34], chamel: [-98, 22] }, face: t < 163 ? 1 : 0,
      moves: Object.fromEntries([['odd', -26, 16], ['samuel', -68, 2], ['marigold', -48, 34], ['chamel', -98, 22]].map(([n, x, z]) => [n, [[156.2, x, z], [157.6, x + 40, z], [163, x + 40, z], [171.4, x + 240, z - 10]]])),
      acts: { all: [[156, 157.8, running], [153.2, 155.8, still(FEAR)]] },
    })
  },
}
