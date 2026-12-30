import { CITIZENS, HANGED_KING, PEDDLER, PEDDLER_REVEALED, PRIEST, SANDSTRIDER, SARETHA } from './cast'
import { INK, LIGHT, ink } from './figures'
import { CAST, FEAR, GUARD, REACH, STAND, clamp, during, hash, lerp, span } from './motion'
import { camel } from './beasts'
import { DARK, GOLD, glow, tent } from './props'
import { domes, dunes, palm, rope, rubble, wagon } from './places'
import { HANGING, SITTING, by, crowd, duel, mood, party, talking } from './stagecraft'
import { DAY, DUSK, NIGHT, still } from './theatre'

// Times are seconds into the recording 11-rhizanths-crossing

const PALE = '206, 196, 174'
const SPOTS = { odd: [-30, 20], samuel: [-72, 4], marigold: [-6, 30], chamel: [-100, 24] }

function mushroom(ctx, h, t, seed) {
  const breathe = 1 + Math.sin(t * 1.4 + seed) * 0.03
  ink(ctx, (p) => {
    p.poly([[-h * 0.09, 0], [-h * 0.06, -h * 0.7], [h * 0.06, -h * 0.7], [h * 0.1, 0]])
    p.curve((path) => {
      path.moveTo(-h * 0.46 * breathe, -h * 0.62)
      path.quadraticCurveTo(-h * 0.3, -h * 1.12, 0, -h * 1.08)
      path.quadraticCurveTo(h * 0.3, -h * 1.12, h * 0.46 * breathe, -h * 0.62)
      path.quadraticCurveTo(0, -h * 0.76, -h * 0.46 * breathe, -h * 0.62)
    })
    for (const [x, y] of [[-0.2, -0.84], [0.05, -0.95], [0.22, -0.8]]) p.cut([[x * h, y * h], [x * h + 0.1, y * h]], h * 0.08, LIGHT, 0.6)
  })
  for (let i = 0; i < 3; i++) { const k = (t * 0.2 + i / 3 + hash(seed)) % 1; glow(ctx, Math.sin(i * 3 + t) * h * 0.4, -h * 0.8 - k * h, 5, DARK, 0.4 * Math.sin(k * Math.PI)) }
}

export const rhizanthsCrossing = {
  length: 185,
  portraits: { "Chief Ta'lanara": 1, 'Eshren “Ash-Hand” Delar': 4, 'The Hanged King': 96, 'Captain Saretha Duneveil': 167 },
  draw(s, t) {
    mood(s, [[0, DAY, 0.3, 370], [15, DUSK, 0.46, 320], [47, NIGHT, 0.56, 320], [72, PALE, 0.5, 340], [90, PALE, 0.66, 310], [128, PALE, 0.78, 260], [153, DAY, 0.42, 330], [172, DUSK, 0.3, 380]])

    // Where caravans rest and travellers trade stories
    const market = [0.2, 48.6]
    s.prop(-120, -50, market, (c) => tent(c, 104, 74))
    s.prop(20, -66, market, (c) => tent(c, 120, 88))
    s.prop(140, -48, market, (c) => tent(c, 96, 68))
    s.prop(-58, -44, market, (c) => palm(c, 116, 6, t))
    s.prop(lerp(-250, 260, span(t, 0, 16)), -20, [0.4, 15], (c) => camel(c, t, t * 5), { size: 1.2, shadow: 20 })
    s.prop(lerp(-330, 180, span(t, 0, 16)), -22, [0.4, 16], (c) => camel(c, t, t * 5 + 2), { size: 1.2, shadow: 20 })
    crowd(s, CITIZENS, [[-128, 14], [-96, 36], [142, 16]], [1, 48.4], { face: t % 8 < 4 ? 1 : -1 })
    // For luck
    s.actor({ ...PEDDLER, held: null }, [[0, 44, 16]], { from: 4.6, to: 48.6, face: -1, acts: [[0, 14.6, still({ ...SITTING, aF: 60, fF: 90 })], [14.6, 21, still({ ...REACH, lean: 8 })], [22, 40, talking(4)], [40, 45.6, still({ ...STAND, lean: 36, head: 10, aB: -40, fB: -80 })], [45.6, 48, still({ ...STAND, lean: -6, head: -10 })]] })
    party(s, [7, 51], { at: { odd: [-32, 20], samuel: [-72, 4], marigold: [2, 34], chamel: [-100, 24] }, enter: -1, takes: 4, leave: 0, face: 1, acts: { all: [[16.4, 20, still(REACH)]] } })
    Object.values(SPOTS).forEach(([x, z], i) => {
      const k = by(t, 16.4 + i * 0.4, 18 + i * 0.4)
      const charm = during(t, 16 + i * 0.4, 25, 0.4, 1.6)
      if (charm > 0) s.add(lerp(38, x + 12, k), z, (c) => { glow(c, 0, 0, 13, GOLD, 0.9); c.fillStyle = INK; c.beginPath(); c.arc(0, 0, 3, 0, 7); c.fill() }, { y: 38 + Math.sin(k * Math.PI) * 20, alpha: charm, over: 30 })
    })

    // Someone else had been gardening
    const oasis = [49.4, 72.6]
    s.prop(0, -60, oasis, (c) => dunes(c, 460, 46, 3, t))
    ;[[-150, 110, 2], [-98, 90, 5], [120, 118, 7], [164, 92, 1]].forEach(([x, h, seed]) => s.prop(x, -36, oasis, (c) => palm(c, h, seed, t)))
    s.prop(96, 4, [50.4, 72.6], (c) => { glow(c, 0, -26, 34, '255, 252, 238', 0.9); ink(c, (p) => { p.limb([0, 0], [2, -20], 1, 0.8); for (let i = 0; i < 7; i++) { const a = -1.5 + i * 0.5; p.poly([[2, -20], [2 + Math.sin(a - 0.2) * 11, -24 - Math.cos(a - 0.2) * 9], [2 + Math.sin(a) * 15, -24 - Math.cos(a) * 13], [2 + Math.sin(a + 0.2) * 11, -24 - Math.cos(a + 0.2) * 9]]) } }, { tone: '#fdf6e2', gap: 0 }) }, { size: 1.3 })
    ;[[10, -14, 46], [38, 2, 34], [62, -18, 54], [28, 30, 28], [84, 32, 36], [130, 8, 44]].forEach(([x, z, h], i) => s.prop(x, z, [53.4 + i * 0.3, 72.6], (c) => mushroom(c, h, t, i)))
    party(s, [49.6, 72.6], { at: { odd: [-44, 18], samuel: [-88, 4], marigold: [-66, 36], chamel: [-114, 22] }, enter: -1, takes: 3.4, face: 1, armed: [62, 73], acts: { samuel: [[63, 70, still(CAST)]], marigold: [[63, 70, still(CAST)]], odd: [[63, 70, still(GUARD)]], chamel: [[63, 70, still(GUARD)]] } })
    crowd(s, [{ ...PRIEST, held: 'knife' }], [[0, 14], [52, 34], [108, 20]], [57.4, 72.4], { face: t < 62 ? 1 : -1, acts: [[63, 72, still(GUARD)]] })
    duel(s, null, { ...PRIEST, held: 'knife' }, [-24, 20], [63.4, 68.4], { lies: 72.4 })

    // At dawn
    const dawn = [72.8, 153.6]
    ;[[-156, 46, 78, 2], [-104, 40, 58, 3], [108, 44, 72, 5], [158, 40, 56, 7]].forEach(([x, w, h, seed], i) => s.prop(x, -60, dawn, (c) => domes(c, w, h, seed), { over: -i }))
    ;[-128, -82, 84, 130].forEach((x, i) => {
      s.prop(x, -36, dawn, (c) => { ink(c, (p) => { p.limb([-20, 0], [-20, -112], 1.8, 1.5); p.limb([-22, -108], [12, -110], 1.6, 1.3) }); c.translate(4, -109); rope(c, 13, t, i) })
      const sway = Math.sin(t * 0.9 + i * 2.1) * 1.4
      s.actor({ ...CITIZENS[i], held: null }, [[0, x + 4 - sway, -34]], { from: 73.4 + i * 0.3, to: 153.4, face: i % 2 ? 1 : -1, y: 34, shadow: 0, acts: [[0, 400, () => HANGING]] })
    })
    // Only she was not old at all
    const burst = 78.4
    if (t > burst - 0.2 && t < burst + 3.4) s.add(46, 6, (c) => { rubble(c, 120, 100, t, 5, 1 - by(t, burst + 1, burst + 3)); for (let i = 0; i < 6; i++) glow(c, Math.sin(i * 2) * 40, -30 - (i % 3) * 20, 40, '196, 172, 126', 0.7) }, { alpha: during(t, burst - 0.2, burst + 3.4, 0.15, 1.6), over: 30 })
    const taken = by(t, 129, 134.4)
    s.actor(PEDDLER_REVEALED, [[0, 46, 8]], {
      from: 79.6, to: 135, face: t < 92 ? -1 : 1, size: 1.1, alpha: 1 - taken,
      acts: [[80, 86, still({ ...CAST, w: 0 })], [110, 116, talking(7)], [128.6, 136, still({ ...FEAR, lean: -22, head: -30, aF: 60, fF: 40, aB: -50, fB: -70 })]],
      y: 26 * by(t, 128.8, 131),
    })
    if (t > 80 && t < 129) s.add(46, 6, (c) => glow(c, 0, -46, 62, '255, 250, 232', 0.7), { alpha: during(t, 80, 130), over: -3 })
    s.actor(HANGED_KING, [[92.6, 230, 4], [98, 130, 6], [128, 130, 6], [129.6, 96, 8], [142.6, 96, 8], [145.6, 52, 14], [150.4, 52, 14], [154, 220, -10]], {
      from: 92.4, to: 153.8, face: t > 98 && t < 150.4 ? -1 : 0, size: 1.1,
      acts: [[98.6, 110, talking(9, 0.6)], [119, 127, talking(9, 0.6)], [128.4, 135, still({ ...REACH, aF: 96, fF: 94, lean: 4 })], [146, 150.2, still({ ...STAND, head: 34 })]],
    })
    // He took her, and everything she kept
    if (taken > 0 && t < 137) {
      s.add(70, 9, (c) => {
        for (let i = 0; i < 26; i++) {
          const k = clamp(taken * 1.7 - hash(i) * 0.7)
          const x = lerp(-24, 22, k)
          glow(c, x + Math.sin(i * 3 + t * 2) * 12 * (1 - k), -66 + Math.sin(i * 1.7) * 32 * (1 - k * 0.7), 7, i % 3 ? '255, 250, 232' : GOLD, Math.sin(clamp(k) * Math.PI))
        }
      }, { over: 30 })
    }
    party(s, [76, 153.4], { at: SPOTS, enter: -1, takes: 3, face: 1, acts: { all: [[78.4, 81, still(FEAR)], [96, 100, still(FEAR)], [129, 135, still(FEAR)]] } })
    // Warm one last time, and then quite cold
    const warm = during(t, 134.4, 142.4, 1.2, 2.4)
    if (warm > 0) Object.values(SPOTS).forEach(([x, z]) => s.add(x + 4, z + 1, (c) => glow(c, 0, 0, 14, GOLD, warm), { y: 26, over: 20 }))

    // A story worth telling to a prince
    s.prop(-96, -56, [153.8, 172.6], (c) => tent(c, 110, 78))
    s.prop(96, -58, [153.8, 172.6], (c) => tent(c, 110, 80))
    s.actor(SARETHA, [[166.4, 210, 14], [169.4, 48, 14]], { from: 166.2, to: 173, face: t > 169.4 ? -1 : 0, acts: [[169.6, 173, talking(2)]] })
    crowd(s, [SANDSTRIDER], [[84, 0], [104, 28]], [167, 173], { enter: 1, takes: 2.6, face: -1 })
    party(s, [153.8, 173], { at: { odd: [-18, 18], samuel: [-60, 2], marigold: [-38, 34], chamel: [-88, 22] }, face: 1 })
    s.prop(0, -64, [173, 190], (c) => dunes(c, 480, 60, 5, t))
    ;[[120, 40, 70, 1], [156, 34, 96, 2], [190, 40, 64, 4]].forEach(([x, w, h, seed], i) => s.prop(x, -70, [176 + i * 0.4, 190], (c) => domes(c, w, h, seed, '#8f7a58')))
    const ride = (t - 173) * 11 - 120
    s.prop(ride + 74, 6, [173.2, 190], (c) => camel(c, t, t * 5), { size: 1.25, shadow: 22 })
    s.actor(SARETHA, [[0, ride + 74, 7]], { from: 173.2, to: 190, face: 1, y: 52, shadow: 0, size: 0.9, acts: [[0, 300, still(SITTING)]], over: -1 })
    s.prop(ride, 16, [173.2, 190], (c) => wagon(c, t, 1), { size: 1.35, shadow: 34 })
    s.prop(ride - 92, 8, [173.2, 190], (c) => camel(c, t, t * 5 + 2), { size: 1.25, shadow: 22 })
    return { shake: 4 * during(t, burst, burst + 1.6, 0.1, 1.2) + 2.4 * during(t, 129, 134, 0.4, 1.4) }
  },
}
