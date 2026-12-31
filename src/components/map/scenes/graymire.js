import { BLIGHTED, CITIZENS, MERRICK, NONNA, NONNA_ROUSED, SOLDIER, SURVIVOR } from './cast'
import { FEAR, KNEEL, REACH, STAND, clamp, during } from './motion'
import { EMBER, flames, house, smoke, sparks } from './props'
import { hut, memorial, ruin, tree } from './places'
import { by, crowd, mood, papers, party, watching } from './stagecraft'
import { DAY, DUSK, NIGHT, running, still } from './theatre'

// Times are seconds into the recording 03-graymire

const HOUSES = [[-150, -58, 54, 46, 0], [-92, -78, 50, 52, 4], [-36, -62, 56, 46, 2], [26, -80, 54, 50, 3], [86, -60, 52, 46, 1], [146, -74, 56, 50, 5]]
const NIGHT_COMERS = { ...SOLDIER, height: 68, build: 1.35, face: 'orc', eyes: '#c22417', cape: 50 }

export const graymire = {
  length: 124,
  draw(s, t) {
    const fire = by(t, 10, 13) * (1 - by(t, 18, 23))
    mood(s, [[0, NIGHT, 0.62], [9.6, DUSK, 0.66], [22.6, DAY, 0.3], [55, DAY, 0.44], [66.6, DUSK, 0.56, 290], [88.6, NIGHT, 0.6, 300], [113, NIGHT, 0.74, 260]])
    s.floor(EMBER, 280, 0.4 * fire, 0, -30)

    // Monsters that they are, they left nothing standing
    HOUSES.forEach(([x, z, w, h, seed], i) => {
      s.prop(x, z, [0.2 + i * 0.12, 17.4 + i * 0.3], (c) => {
        house(c, w, h, seed, fire)
        flames(c, 0, -h - 6, w * 0.8, 108 * fire, t, seed)
        if (fire > 0.05) {
          smoke(c, 0, -h - 40, t, seed, { alpha: 0.6 * fire, rise: 140, size: 25 })
          sparks(c, 0, -h, t, seed, { count: 8, spread: w })
        }
      })
      s.prop(x, z, [17 + i * 0.3, i % 2 ? 66.5 : 23.4], (c) => {
        ruin(c, w * 1.05, h * 0.9, seed + 2)
        if (t < 30) smoke(c, 0, -h * 0.6, t, seed, { alpha: 0.4 * (1 - by(t, 24, 30)), rise: 90, size: 20 })
      })
    })
    watching(s, [6.8, 11], [[120, 0, 52], [150, 12, 56], [176, -6, 50], [96, -16, 54]])
    ;[[0, 6], [34, 24], [62, -8], [88, 30]].forEach(([x, z], i) => {
      s.actor({ ...NIGHT_COMERS, seed: 160 + i }, [[8.4, 230 + i * 12, z], [14 + i * 0.4, x - 40, z], [19, x - 200, z]], { from: 8.6, to: 18.4 })
    })
    ;[[-40, 18], [-10, -10], [20, 34]].forEach(([x, z], i) => {
      s.actor(CITIZENS[1 + i], [[8.8, x, z], [13, x - 190, z + 8]], { from: 6 + i * 0.2, to: 13.2, acts: [[8.8, 13.2, running]] })
    })

    // A new Graymire beside the old one, and such a tidy list of names
    const town = [24, 55.6]
    s.prop(-104, -64, town, (c) => house(c, 52, 46, 1))
    s.prop(96, -66, town, (c) => house(c, 56, 48, 4))
    s.prop(150, -54, town, (c) => house(c, 50, 44, 3))
    s.prop(22, -22, [28.4, 55.6], (c) => memorial(c, 92, 84, by(t, 45.4, 47)))
    party(s, [23.4, 55.4], {
      at: { odd: [-58, 12], samuel: [-92, 2], marigold: [-26, 24], chamel: [-116, 24] }, enter: -1, takes: 3.2, face: 1,
      moves: { marigold: [[45.8, -26, 24], [48.6, 10, 10]] },
      acts: { marigold: [[49.4, 55.6, still({ ...KNEEL, head: -8 })]], all: [[49.6, 55.4, still({ ...STAND, head: 26 })]] },
    })
    // Not worth the effort of carving
    crowd(s, BLIGHTED, [[94, 18], [116, 30]], [35, 47], { face: -1, acts: [[35, 47, still({ ...STAND, head: 24, lean: 6 })]] })

    // Through the hall, the mayor's office, the ashes of his home
    s.prop(-62, -34, [55.8, 88.4], (c) => ruin(c, 124, 72, 8))
    s.prop(74, -40, [56, 88.4], (c) => ruin(c, 112, 64, 13))
    party(s, [55.8, 88.2], {
      at: { odd: [44, 6], samuel: [-24, 20], marigold: [-78, 22], chamel: [86, 30] }, face: { odd: 1, samuel: 1, marigold: -1, chamel: -1 },
      acts: {
        odd: [[58, 65, still(KNEEL)]], samuel: [[59, 66, still(KNEEL)], [67.4, 88, still({ ...REACH, aF: 96, fF: 134, head: -12 })]],
        marigold: [[57.6, 64, still(KNEEL)]], chamel: [[60, 67, still(KNEEL)]],
      },
    })
    papers(s, [66.6, 80.4], 6, { y: 92, spread: 170 })
    // The same name, again and again
    s.actor(MERRICK, [[73, 150, -18], [76.4, 26, -14], [81, 26, -14]], { from: 73, to: 81.8, face: t > 76.4 ? -1 : 0, alpha: 0.55, size: 1.15, acts: [[76.8, 81, still(REACH)]] })

    // The only soul to walk out alive
    s.prop(-110, -64, [88.8, 101], (c) => { ruin(c, 100, 56, 6); flames(c, 0, -14, 70, 46, t, 9); smoke(c, 0, -50, t, 4, { alpha: 0.5 }) })
    s.actor(SURVIVOR, [[89, -110, 6], [97, 4, 14], [108.6, 4, 14], [118, 96, 16]], {
      from: 89.2, to: 122.6, acts: [[89, 93.4, still(FEAR)], [101.4, 104.8, still({ ...STAND, lean: 10, head: 36, aF: 100, fF: 160, aB: 96, fB: 156 })], [118, 123, still({ ...REACH, aB: 60, fB: 90 })]],
    })
    s.prop(-28, -40, [98.6, 113], (c) => house(c, 42, 36, 3, 0.05))
    for (const [i, [x, z, h]] of [[-160, -50, 120], [-92, -66, 140], [70, -60, 150], [128, -44, 130], [172, -64, 150]].entries()) {
      s.prop(x, z, [107.4 + i * 0.2, 126], (c) => tree(c, h, i + 21, { gnarl: 1.1 }))
    }
    // Be very careful who you bargain with
    s.prop(136, 2, [112.6, 126], (c) => hut(c, t, { up: 0 }), { size: 1.15 })
    s.actor(NONNA, [[0, 74, 4]], { from: 115, to: 121.6, face: -1 })
    s.actor({ ...NONNA_ROUSED, tone: '#2a1c12' }, [[0, 88, -6]], { from: 121, face: -1, size: 1.4 * clamp(during(t, 120.8, 200, 1.4)), alpha: 0.85, acts: [[121, 200, still({ ...REACH, aF: 80, fF: 60, aB: 100, fB: 70 })]] })
  },
}
