import { BOY, FORGOTTEN_KING, ODD_LATER, SOLAN, VILLAGER } from './cast'
import { INK, LIGHT, ink } from './figures'
import { CAST, FEAR, GUARD, KNEEL, LIE, REACH, STAND, during, lerp } from './motion'
import { sandLizard, skimmer } from '../ink/skimmers'
import { GOLD, crates, glow, heavenly, smoke, tent } from './props'
import { altar, cave, crystal, domes, dunes, pillar, rocks, rubble, sandstorm } from './places'
import { SITTING, by, crowd, mood, party, talking } from './stagecraft'
import { DAY, DUSK, NIGHT, still } from './theatre'

// Times are seconds into the recording 15-solans-caravan

const looks = { odd: ODD_LATER }

export const solansCaravan = {
  length: 120,
  portraits: { 'Solan Varoth': 22 },
  draw(s, t) {
    const storm = during(t, 1.4, 9.4, 2.4, 2)
    mood(s, [[0, DAY, 0.24, 390], [2.4, DUSK, 0.6, 330], [8.4, DAY, 0.24, 390], [44.6, NIGHT, 0.72, 300], [74.4, DAY, 0.32, 360], [88, DAY, 0.2, 400], [115.6, DUSK, 0.3, 400]])

    // Swallowed, and spat out again
    s.prop(0, -62, [0.2, 45], (c) => dunes(c, 500, 64, 3, t))
    s.prop(0, 30, [0.8, 10], (c) => sandstorm(c, 460, 190, t, storm), { over: 60 })
    party(s, [0.3, 21], {
      at: { odd: [-20, 16], samuel: [-66, 2], marigold: [-44, 34], chamel: [-94, 22] }, looks, enter: -1, takes: 3, face: 1,
      acts: { all: [[2.6, 9, still({ ...STAND, lean: 30, head: 24, aF: 84, fF: 150, tF: 26, tB: -20, sB: -34 })]], samuel: [[12, 20, still({ ...REACH, lean: 16 })]] },
    })
    s.prop(44, 14, [9, 21.4], (c) => { c.rotate(-0.12); crates(c, 2); ink(c, (p) => { p.cut([[6, -7], [19, -20]], 1.6, LIGHT, 0.9); p.cut([[19, -7], [6, -20]], 1.6, LIGHT, 0.9) }) }, { size: 1.6 })
    // It was also missing one son
    const camp = [21.2, 45]
    s.prop(150, -34, camp, (c) => skimmer(c, t, { sail: 0 }), { size: 0.9, shadow: 34 })
    s.prop(-126, -46, camp, (c) => tent(c, 110, 78))
    s.prop(118, -14, camp, (c) => sandLizard(c, t), { size: 0.6, flip: true, shadow: 20 })
    s.actor(SOLAN, [[0, 36, 12]], { from: 21.4, to: 33.6, face: -1, size: 1.05, acts: [[23, 28, still({ ...REACH, aB: 80, fB: 96 })], [28, 33, talking(4)]] })
    party(s, [21.2, 33.6], { at: { odd: [-26, 16], samuel: [-68, 2], marigold: [-46, 34], chamel: [-96, 22] }, looks, face: 1 })
    // An old tomb, laid bare
    s.prop(20, -26, [32, 45], (c) => { rocks(c, 210, 112, 5, '#5d482f', 0.4); c.fillStyle = INK; c.beginPath(); c.moveTo(-24, 2); c.lineTo(-20, -56); c.lineTo(20, -56); c.lineTo(24, 2); c.fill(); glow(c, 0, -22, 30, GOLD, 0.35 + 0.25 * by(t, 39, 41)) }, { size: 1.15 })
    s.actor(BOY, [[34, -150, 22], [40.6, -4, 14], [43.6, 20, -20]], { from: 33.8, to: 43.8, alpha: 1 - by(t, 42.4, 43.6) })

    // So thoroughly forgotten that he wished to try again
    const tomb = [45, 74.6]
    const broken = by(t, 70, 71.4)
    s.prop(0, -58, tomb, (c) => cave(c, 420, 206, 31), { over: -8 })
    ;[-142, -92, 142].forEach((x, i) => s.prop(x, -46, tomb, (c) => pillar(c, 116, { broken: i === 1 ? 1 : 0 })))
    s.prop(44, 2, tomb, (c) => altar(c, 92), { size: 1.1 })
    s.actor(BOY, [[0, 46, 3]], { from: 46, to: 73, face: 1, y: 31, over: 2, shadow: 0, acts: [[0, 90, still(LIE)]] })
    ;[[-14, -12, 44], [16, -26, 60], [76, -26, 62], [106, -10, 46]].forEach(([x, z, h], i) => {
      const gone = by(t, 70.2 + i * 0.3, 70.9 + i * 0.3)
      s.prop(x, z, [47 + i * 0.4, 74.6], (c) => crystal(c, h, t, i, 1 - gone), { alpha: 1 - gone })
      if (t > 51 && t < 71) for (let k = 0; k < 3; k++) { const u = (t * 0.5 + k / 3 + i * 0.2) % 1; s.add(lerp(46, x, u), lerp(3, z, u), (c) => glow(c, 0, 0, 5, GOLD, Math.sin(u * Math.PI)), { y: lerp(40, h * 0.7, u), over: 30, alpha: (1 - gone) * by(t, 51, 53) }) }
      if (t > 70 && t < 73) s.add(x, z, (c) => rubble(c, 34, 60, t, i, during(t, 70.2 + i * 0.3, 72.6, 0.1, 1.2)), { over: 20 })
    })
    s.actor(FORGOTTEN_KING, [[0, 118, 6]], { from: 56.6, to: 74, face: -1, alpha: 0.9 * (1 - by(t, 71.6, 73.4)), acts: [[58, 69.6, still({ ...CAST, aB: 110, fB: 140, w: 176 })], [69.8, 80, still({ ...FEAR, lean: -24, head: -30 })]] })
    party(s, [45.6, 74.4], {
      at: { odd: [-52, 18], samuel: [-100, 2], marigold: [-76, 36], chamel: [-122, 22] }, looks, enter: -1, takes: 5, face: 1, armed: [57, 73],
      moves: { odd: [[68.6, -52, 18], [69.8, -6, 16]] },
      acts: { odd: [[60, 68.4, still(GUARD)], [69.8, 71.6, (now) => ({ ...REACH, w: 40 + Math.sin(now * 9) * 60 })]], samuel: [[60, 71, still(CAST)]], marigold: [[60, 71, still(CAST)]], chamel: [[60, 71, still(GUARD)]] },
    })

    // Grateful princes are so much nicer than the other kind
    const thanks = [74.6, 88.6]
    s.prop(0, -62, thanks, (c) => dunes(c, 500, 60, 6, t))
    s.prop(-120, -46, thanks, (c) => tent(c, 110, 78))
    s.prop(170, -36, thanks, (c) => skimmer(c, t, { sail: 0 }), { size: 0.9 })
    s.actor(SOLAN, [[0, 48, 10]], { from: 74.8, to: 88.6, face: -1, size: 1.05, acts: [[75.4, 79, still({ ...KNEEL, aF: 80, fF: 100 })], [81, 88, still(REACH)]] })
    s.actor(BOY, [[0, 76, 20]], { from: 74.8, to: 88.6, face: -1, acts: [[75, 80, still({ ...REACH, aF: 104, fF: 120 })]] })
    party(s, [74.8, 88.6], { at: { odd: [-34, 16], samuel: [-76, 2], marigold: [-54, 34], chamel: [-104, 22] }, looks, face: 1 })
    s.prop(8, 22, [80.6, 88.6], (c) => { glow(c, 0, -24, 42, GOLD, 0.8); ink(c, (p) => { p.poly([[-22, 0], [-22, -18], [22, -18], [22, 0]]); p.curve((path) => { path.moveTo(-22, -20); path.lineTo(-26, -38); path.quadraticCurveTo(0, -50, 24, -40); path.lineTo(22, -20) }); p.cut([[0, -8], [0, -13]], 4, LIGHT, 0.8) }) }, { size: 1.1, shadow: 18 })

    // For once, nothing went wrong
    const sailing = [88.6, 124]
    s.prop(0, -66, sailing, (c) => { c.translate(-((t * 9) % 60) + 20, 0); dunes(c, 620, 58, 9, t) })
    s.prop(-120, -72, sailing, (c) => heavenly(c, 164, 'sun', t))
    const skim = (x, z, size, i) => {
      const bob = Math.sin(t * 1.1 + i * 2) * 3
      s.prop(x, z, [88.8 + i * 0.4, 124], (c) => { smoke(c, -92, 8, t, i, { rise: 26, size: 24, alpha: 0.4, color: '150, 118, 74' }); c.rotate(Math.sin(t * 0.9 + i) * 0.02); c.scale(0.8, 0.8); skimmer(c, t + i, { sail: by(t, 90, 94) }); c.translate(196, 0); c.scale(0.6, 0.6); sandLizard(c, t, { gait: t * 5 + i }) }, { size, y: bob })
      return bob
    }
    skim(-150 + (t - 88) * 0.9, -40, 0.62, 1)
    skim(168 - (t - 88) * 0.6, -48, 0.5, 2)
    const bob = skim(8, 12, 1.32, 0)
    ;[[ODD_LATER, -36], [VILLAGER, 66]].forEach(([look, x], i) => s.actor({ ...look, held: null }, [[0, x, 12]], { from: 90 + i * 0.3, to: 124, face: 1, y: 33 + bob, size: 0.76, shadow: 0, over: 3, acts: i ? [] : [[0, 300, still({ ...SITTING, lean: -34, head: -10, aF: -30, fF: -10 })]] }))
    party(s, [90.2, 124], {
      at: { samuel: [-8, 12], marigold: [16, 12], chamel: [40, 12] }, without: ['odd'], cosmos: false, face: 1, options: Object.fromEntries(['samuel', 'marigold', 'chamel'].map((n) => [n, { y: 33 + bob, size: 0.76, shadow: 0, over: 3 }])),
      acts: { samuel: [[106, 116, still({ ...SITTING, lean: -30, head: -8, aF: -28, fF: -8 })]], chamel: [[100, 116, talking(3, 0.8)]] },
    })
    // Ahead rose the mountains
    s.prop(170, -76, [113.6, 124], (c) => rocks(c, 260, 190, 12, '#8f7a58', 0.7), { alpha: by(t, 113.6, 117) })
    ;[[136, 26, 40, 1], [160, 22, 62, 2], [186, 28, 46, 4]].forEach(([x, w, h, seed]) => s.prop(x, -70, [115, 124], (c) => domes(c, w, h, seed, '#5d482f', 0), { y: 74 }))
    crowd(s, [VILLAGER], [[-90, 24], [120, 28]], [22, 33], { face: 1 })
    return { shake: 2.4 * during(t, 70, 72.6, 0.1, 1.4) * (broken > 0 ? 1 : 0) }
  },
}
