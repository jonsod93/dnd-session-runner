import { ALDRIC, NOTARY, SAMUEL } from './cast'
import { CAST, GUARD, KNEEL, REACH, STAND, during, lerp } from './motion'
import { GOLD, glow, house, smoke } from './props'
import { audience, cave, chair, curtain, rain, room, ruin, table } from './places'
import { SITTING, by, duel, mood, papers, party, talking } from './stagecraft'
import { DAY, DUSK, NIGHT, still } from './theatre'

// Times are seconds into the recording 01-uronas

const GOBLIN = { height: 35, build: 1.2, seed: 141, face: 'kobold', held: 'knife', robe: 0.1 }
const GOBLIN_QUEEN = { ...GOBLIN, height: 46, build: 1.6, seed: 142, held: 'staff', robe: 0.7, sash: true }
const HOODED = { height: 60, seed: 143, hat: 'hood', robe: 1, cape: 56, held: 'staff' }

const at = { odd: [28, 18], samuel: [-34, 8], marigold: [-4, 30], chamel: [-66, 24] }

export const uronas = {
  length: 152,
  portraits: { 'Aldric Thornvale': 59, 'Queen Bargnot': 116 },
  draw(s, t) {
    mood(s, [[0, DUSK, 0.62, 270], [57, DAY, 0.4], [63, NIGHT, 0.6], [68, DAY, 0.42], [72, DUSK, 0.6, 250], [105, DAY, 0.45], [114, NIGHT, 0.68, 270], [125, DUSK, 0.66, 260], [133, NIGHT, 0.72, 240], [140, DAY, 0.4]])

    // An audience, how thrilling
    s.prop(0, -26, [0.2, 57], (c) => curtain(c, 250, 150, lerp(0.05, 1, by(t, 19, 25)), t))
    s.prop(0, 52, [0.6, 56], (c) => audience(c, 250, t), { over: 40 })
    s.prop(0, 0, [0.4, 24], (c) => glow(c, 0, -44, 60, GOLD, 0.25 + 0.05 * Math.sin(t * 5)))
    // Heroism, loss, deception, death. A small chapter.
    duel(s, { ...SAMUEL, held: 'sword', cape: 44, hat: 'short' }, HOODED, [0, 6], [39.5, 43.4], { lies: 44.6 })
    s.actor({ ...ALDRIC, beard: 0, seed: 144 }, [[0, 10, 8]], { from: 43.6, to: 46.2, face: -1, acts: [[0, 99, still(KNEEL)]] })
    s.actor({ ...ALDRIC, beard: 0, seed: 145 }, [[0, -22, 8]], { from: 43.4, to: 46.2, face: 1, acts: [[0, 99, () => ({ ...STAND, fall: 1 })]] })
    s.actor({ ...HOODED, held: 'knife' }, [[45, 40, 8], [48, -2, 8]], { from: 45.4, to: 49 })
    s.actor(HOODED, [[0, 0, 6]], { from: 48.4, to: 52.6, face: 1, size: 1.25 })

    // Aldric Thornvale of Uronas
    const study = [57.4, 67.4]
    s.prop(0, -44, study, (c) => room(c, 230, 124, { seed: 3 }))
    s.prop(16, 6, study, (c) => table(c, 60))
    s.prop(-34, 2, study, (c) => chair(c))
    s.prop(28, 7, [57.6, 64.4], (c) => glow(c, 0, -42, 34, GOLD, 0.8 + 0.1 * Math.sin(t * 9)), { over: 4 })
    s.actor(ALDRIC, [[0, -26, 5]], {
      from: 57.4, to: 67.4, face: 1,
      acts: [[0, 63.4, still({ ...SITTING, aF: 60, fF: 84 })], [63.4, 99, still({ ...SITTING, lean: 42, head: 40, aF: 70, fF: 88, aB: 60, fB: 88 })]],
    })

    // A fine house, and four people with no business in the same room
    const hall = [67.6, 113.6]
    s.prop(0, -50, hall, (c) => room(c, 270, 132, { seed: 5 }))
    s.prop(0, -52, [104.6, 113.6], (c) => { c.beginPath(); c.rect(-15, -118, 30, 84); c.clip(); rain(c, 60, 120, t, 0.8) }, { over: 4 })
    const turn = (name, a, b) => (t > a && t < b ? 1 : t > 72 && t < 99 ? 0.42 : 1)
    party(s, [68, 113.4], {
      at, enter: -1, takes: 3,
      face: { odd: -1, samuel: 1, marigold: 1, chamel: 1 },
      armed: [83.5, 94],
      acts: {
        samuel: [[72.4, 78, still({ ...REACH, lean: 16, head: 18 })]],
        marigold: [[78.4, 83, still(CAST)]],
        odd: [[83.6, 89.4, still({ ...CAST, w: 178 })], [89.4, 94, still({ ...STAND, lean: 12, head: 32 })]],
        chamel: [[94.4, 99.4, talking(4)]],
      },
      options: {
        samuel: { alpha: turn('samuel', 72, 78) }, marigold: { alpha: turn('marigold', 78, 83) },
        odd: { alpha: turn('odd', 83, 94) }, chamel: { alpha: turn('chamel', 94, 99) },
      },
    })
    for (const [a, b, x, z] of [[72, 78, -34, 8], [78, 83, -4, 30], [83, 94, 28, 18], [94, 99.4, -66, 24]]) s.floor('255, 244, 212', 46, during(t, a, b, 0.7, 0.7), x, z)
    // Somebody else, always somebody else
    if (t > 95 && t < 99.6) {
      for (const [i, look] of [HOODED, ALDRIC, NOTARY].entries()) {
        s.actor({ ...look, held: null, seed: 150 + i }, [[0, -66 + (i - 1) * 34, -6]], { from: 95 + i * 0.6, to: 99.6, face: 1, alpha: 0.32, acts: [[0, 200, talking(i)]] })
      }
    }
    s.actor(NOTARY, [[0, 84, 14]], { from: 105, to: 113.5, face: -1, acts: [[105.6, 113, still(REACH)]] })

    // They began to pull on a thread, and it led down
    const down = [113.8, 124.8]
    s.prop(0, -44, down, (c) => cave(c, 330, 146, 4))
    party(s, [114, 124.6], { at: { odd: [-14, 16], samuel: [-62, 2], marigold: [-44, 34], chamel: [-92, 20] }, enter: -1, takes: 2, armed: true, face: 1, acts: { samuel: [[117, 124.6, still(CAST)]], marigold: [[117.4, 124.6, still(CAST)]], odd: [[117, 124.6, still(GUARD)]], chamel: [[117, 124.6, still(GUARD)]] } })
    s.actor(GOBLIN_QUEEN, [[0, 92, -8]], { from: 114.8, to: 124.6, face: -1, acts: [[115.6, 124, talking(2)]] })
    ;[[34, 10], [54, 30], [60, -4]].forEach(([x, z], i) => {
      s.actor({ ...GOBLIN, seed: 141 + i * 5 }, [[115, 180, z], [117.4 + i * 0.3, x, z]], { from: 115 + i * 0.2, to: 124.6, acts: [[117.8, 124.6, still(GUARD)]] })
    })

    // He saw no other way
    const alone = [125, 140.6]
    s.prop(0, -46, alone, (c) => room(c, 230, 124, { seed: 3 }))
    s.prop(16, 6, alone, (c) => table(c, 60))
    s.prop(-34, 2, alone, (c) => chair(c))
    s.prop(30, 7, [125.2, 132.4], (c) => glow(c, 0, -42, 40, GOLD, 0.85 + 0.1 * Math.sin(t * 9)), { over: 4 })
    s.prop(30, 7, [131.8, 137], (c) => smoke(c, 0, -30, t, 3, { rise: 50, size: 7, alpha: 0.5 }), { over: 4 })
    s.actor(ALDRIC, [[0, -26, 5]], {
      from: 125, to: 135.4, face: 1,
      acts: [[0, 131.4, (now) => ({ ...SITTING, aF: 58, fF: 86 + Math.sin(now * 7) * 5, head: 16 })], [131.4, 140, still({ ...SITTING, lean: 14, head: 34 })]],
    })
    papers(s, [134.6, 142.4], 4, { y: 82, spread: 130 })

    // Investigate the war. Trust each other, and nobody else.
    s.prop(98, -58, [140.8, 154], (c) => {
      ruin(c, 92, 58, 4)
      smoke(c, 0, -46, t, 6, { rise: 80, size: 16, alpha: 0.45 })
    })
    s.prop(-104, -58, [140.6, 154], (c) => house(c, 54, 46, 1, 0))
    party(s, [140.8, 153.6], { at: { odd: [6, 14], samuel: [-36, 0], marigold: [-20, 32], chamel: [-66, 20] }, face: 1 })
  },
}

