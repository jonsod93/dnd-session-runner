import { ANTHRACIA, AVALLA, CLOAK, ERASMUS, FAMOUS_BROTHER, GUARD_LOOK, IDRIS, KEEPER, ODD_LATER, QAR, QUENLIN, RESEARCHER, SURVIVOR, unarmed } from './cast'
import { FAINT, INK, LIGHT, ink } from './figures'
import { CAST, FEAR, GUARD, KNEEL, REACH, STAND, during, hash, lerp, span } from './motion'
import { quadruped, spiritDragon } from './beasts'
import { DARK, EMBER, GOLD, campfire, flames, glow, smoke, spire } from './props'
import { blossom, bookshelf, chain, holdfast, huntersMap, pages, pillar, rocks, rubble, table, tree } from './places'
import { SITTING, by, mood, party, talking } from './stagecraft'
import { DAY, DUSK, NIGHT, falling, still } from './theatre'

// Times are seconds into the recording 20-khemrath

const looks = { odd: ODD_LATER }
const at = { odd: [-24, 16], samuel: [-66, 2], marigold: [-46, 34], chamel: [-96, 22] }

// The hanging gardens, with their vines and what grows on them
function gardens(ctx, t, open) {
  ink(ctx, (p) => {
    for (let i = 0; i < 4; i++) p.poly([[-150 + i * 26, -i * 44], [-146 + i * 26, -44 - i * 44], [146 - i * 26, -44 - i * 44], [150 - i * 26, -i * 44]])
    for (let i = 0; i < 4; i++) for (let x = -128 + i * 26; x < 132 - i * 26; x += 26) p.cut([[x, -5 - i * 44], [x, -26 - i * 44]], 11, LIGHT, 0.28)
  }, { tone: '#6b5539', gap: 0.8 })
  ctx.strokeStyle = INK
  for (let i = 0; i < 15; i++) {
    const x = -130 + i * 18.6
    const top = -Math.min(176, 176 - (Math.abs(x) / 150) * 150)
    const l = 40 + 60 * hash(i)
    ctx.lineWidth = 1.7
    ctx.beginPath()
    ctx.moveTo(x, top)
    ctx.bezierCurveTo(x + 9, top + l * 0.3, x - 11, top + l * 0.7, x + Math.sin(t * 0.8 + i) * 3, top + l)
    ctx.stroke()
    for (let k = 0; k < 3; k++) {
      const u = (k + 0.6) / 3
      ctx.save()
      ctx.translate(x + Math.sin(u * 5) * 6, top + l * u)
      blossom(ctx, 7 + 5 * hash(i * 3 + k), Math.max(0, Math.min(1, open * 2.2 - hash(i + k * 7) * 1.1)), t, i + k)
      ctx.restore()
    }
  }
}

function crack(ctx, reach, t) {
  if (reach <= 0) return
  const points = Array.from({ length: 23 }, (_, i) => [(hash(i) - 0.5) * 20 + (i - 11) * 1.4, -34 + i * 6.4]).slice(0, Math.ceil(23 * reach))
  ctx.fillStyle = INK
  ctx.beginPath()
  points.forEach(([x, y], i) => ctx.lineTo(x - (1.4 + 5.4 * reach * Math.sin((i / 23) * Math.PI)), y))
  points.reverse().forEach(([x, y], i) => ctx.lineTo(x + (1.4 + 5.4 * reach * Math.sin(((points.length - i) / 23) * Math.PI)), y))
  ctx.fill()
  for (let i = 0; i < 6; i++) glow(ctx, Math.sin(i * 2 + t * 0.4) * 9, -20 + i * 18, 14, DARK, 0.35 * reach, 0.5)
}

export const khemrath = {
  length: 314,
  portraits: { 'Lord Erasmus Deseo': 168, 'Anthracia, Princess of Venom': 166, 'Qar': 188, 'Lady Avalla Deseo': 197, 'Cloak': 202 },
  draw(s, t) {
    mood(s, [
      [0, DAY, 0.36, 380], [13, DAY, 0.42, 340], [24, DUSK, 0.52, 320], [43, NIGHT, 0.66, 290], [62, DAY, 0.36, 370], [87, DUSK, 0.62, 300], [101, DUSK, 0.62, 290], [110, NIGHT, 0.74, 270], [131, NIGHT, 0.8, 260],
      [145, NIGHT, 0.82, 230], [155, NIGHT, 0.6, 330], [208, NIGHT, 0.72, 290], [216, NIGHT, 0.86, 210], [222, NIGHT, 0.7, 290], [230, '255, 248, 226', 0.62, 330], [242, DUSK, 0.56, 330], [256, NIGHT, 0.68, 290], [271, NIGHT, 0.62, 310], [296, NIGHT, 0.7, 280], [308, DUSK, 0.46, 350],
    ])

    // Two halves, held together by giants
    const giants = [0.2, 24.2]
    s.prop(-236, -84, giants, (c) => rocks(c, 260, 290, 5, FAINT, 0.5))
    s.prop(236, -84, giants, (c) => rocks(c, 260, 300, 9, FAINT, 0.5))
    s.prop(-138, -52, giants, (c) => holdfast(c, 205))
    s.prop(150, -52, giants, (c) => { c.scale(-1, 1); holdfast(c, 205) })
    s.prop(0, -50, giants, (c) => { chain(c, [-124, -176], [134, -178], 20, t); chain(c, [-112, -92], [124, -90], 16, t + 2) })
    // Into the palm of one, where the oldest temple stands
    s.prop(-16, -50, [11.6, 24.2], (c) => { for (const x of [-26, -9, 9, 26]) { c.save(); c.translate(x, 0); c.scale(0.42, 0.42); pillar(c, 92, {}); c.restore() } ink(c, (p) => p.poly([[-38, -42], [0, -62], [38, -42], [36, -38], [-36, -38]]), { tone: '#5d482f' }) }, { y: 133, over: 3, size: 0.9 })
    const stroll = span(t, 7, 14)
    party(s, [6.4, 24], {
      at: { odd: [-92, -50], samuel: [-112, -50], marigold: [-102, -50], chamel: [-122, -50] }, looks, face: 1, cosmos: false,
      options: Object.fromEntries(['odd', 'samuel', 'marigold', 'chamel'].map((n) => [n, { y: lerp(151, 139, by(t, 8.4, 13)), size: 0.4, shadow: 0, over: 4 }])),
      moves: Object.fromEntries([['odd', -92], ['samuel', -112], ['marigold', -102], ['chamel', -122]].map(([n, x]) => [n, [[7, x, -50], [13.4, x + 38, -50]]])),
    })
    if (stroll > 0 && t < 24) s.floor(DARK, 200, 0.3, 0, 50)

    // A charming old man
    const temple = [24, 62.4]
    ;[-158, -104, 104, 158].forEach((x, i) => s.prop(x, -54, [24 + i * 0.1, 62.4], (c) => pillar(c, 138, { tone: '#8f7a58' })))
    s.prop(0, -40, temple, (c) => { flames(c, 0, -26, 26, 54, t, 5); ink(c, (p) => p.poly([[-22, 0], [-16, -20], [-24, -28], [24, -28], [16, -20], [22, 0]]), { tone: '#33241a' }) })
    s.actor(IDRIS, [[0, 48, 16]], { from: 25.4, to: 62.2, face: -1, size: 1.04, acts: [[27, 34, talking(2)], [34, 42.6, talking(5, 0.7)], [54, 61, talking(3, 0.7)]] })
    s.actor(KEEPER, [[0, 96, 0]], { from: 36.6, to: 62.2, face: -1, acts: [[39, 53, talking(6, 0.7)]] })
    party(s, [24.2, 62.2], { at, looks, face: 1 })
    // The one it was first raised for
    const tale = during(t, 44, 57, 2, 1.6)
    if (tale > 0) s.actor({ ...QUENLIN, tone: '#4a3a29' }, [[0, 4, -50]], { from: 43.6, to: 57.4, face: -1, size: 2, alpha: 0.72 * tale, over: -20, acts: [[43, 58, (now) => ({ ...STAND, lean: -4 + Math.sin(now * 1.2) * 4, head: 8, aF: 88, fF: 142, aB: 60, fB: 108 })]] })

    // The Blooming
    s.prop(20, -56, [62.4, 87.6], (c) => gardens(c, t, by(t, 64, 73)), { size: 1.05 })
    for (let i = 0; i < 26; i++) { const k = (t * 0.07 + hash(i)) % 1; s.prop((hash(i + 9) - 0.5) * 380 + Math.sin(t + i) * 12, 20, [70, 87.6], (c) => { c.rotate(t + i); c.fillStyle = '#8e1c14'; c.beginPath(); c.ellipse(0, 0, 3.4, 1.7, 0, 0, 7); c.fill() }, { y: 210 * (1 - k), over: 60 }) }
    ;[-70, -16, 78, 122].forEach((x, i) => s.prop(x, 10 + (i % 2) * 22, [77.4 + i * 0.3, 87.6], (c) => { ink(c, (p) => { p.soft([[-24, 1], [-25, -7], [-13, -11], [2, -10], [19, -8], [25, -3], [22, 1]]) }); for (let k = 0; k < 4; k++) { c.save(); c.translate(-15 + k * 10, -9 - (k % 2) * 7); blossom(c, 6, by(t, 78 + k * 0.4, 80 + k * 0.4), t, k); c.restore() } }))
    party(s, [62.6, 87.6], { at: { odd: [-44, 30], samuel: [-94, 6], marigold: [-122, 40], chamel: [40, 42] }, looks, enter: -1, takes: 3, face: { odd: 1, samuel: 1, marigold: 1, chamel: -1 }, acts: { all: [[66, 74, still({ ...STAND, head: -20 })]] } })

    // Samuel's key had finally found its door
    const dig = [87.6, 101.4]
    const door = by(t, 97, 100)
    s.prop(60, -44, dig, (c) => { rocks(c, 250, 170, 27, '#5d482f', 0.3); c.fillStyle = INK; c.beginPath(); c.moveTo(-30, 2); c.lineTo(-30, -62); c.quadraticCurveTo(0, -92, 30, -62); c.lineTo(30, 2); c.fill(); glow(c, 0, -34, 60, GOLD, 0.2 + 0.7 * door); c.fillStyle = `rgba(255, 227, 160, ${0.4 + 0.6 * door})`; c.beginPath(); c.arc(0, -36, 4, 0, 7); c.fill(); c.fillRect(-1.6, -35, 3.2, 11); if (door > 0) { c.fillRect(-30 * door * 0.3, -60, 60 * door * 0.3, 62) } })
    s.actor(RESEARCHER, [[0, 116, 20]], { from: 88, to: 101.2, face: -1 })
    party(s, [87.8, 101.2], { at: { odd: [-60, 18], samuel: [-10, 8], marigold: [-40, 36], chamel: [-94, 22] }, looks, face: 1, acts: { samuel: [[89.6, 100, still({ ...STAND, lean: 8, aF: 60, fF: 100, aB: 50, fB: 92 })]] } })
    s.prop(lerp(-4, 52, by(t, 93, 97)), 12, [89.4, 98], (c) => { glow(c, 0, 0, 20, GOLD, 0.9); c.rotate(Math.sin(t * 3) * 0.12); c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); c.arc(-8, 0, 4, 0, 7); c.moveTo(-4, 0); c.lineTo(10, 0); c.moveTo(7, 0); c.lineTo(7, 4); c.moveTo(10, 0); c.lineTo(10, 5); c.stroke() }, { y: 36 + 4 * Math.sin(t * 2) + 4 * by(t, 90, 92), over: 20 })
    // His final confession
    const study = [101.4, 153.4]
    ;[-140, -72, 72, 140].forEach((x, i) => s.prop(x, -56, study, (c) => bookshelf(c, 62, 126, i + 3)))
    s.prop(26, 8, study, (c) => table(c, 80))
    const dimmed = by(t, 131, 144)
    party(s, [101.6, 145.6], {
      at: { odd: [92, 20], samuel: [-16, 14], marigold: [-56, 34], chamel: [-92, 14] }, looks, face: { odd: -1, samuel: 1, marigold: 1, chamel: 1 },
      acts: { samuel: [[104, 131, still({ ...STAND, aF: 56, fF: 104, aB: 50, fB: 100, head: 20 })], [131, 145, still({ ...STAND, aF: 20, fF: 40, head: 34 })]], all: [[122, 145, still({ ...STAND, head: 26 })]] },
    })
    s.prop(20, 20, [105.4, 131.4], (c) => pages(c, t), { y: 104 + Math.sin(t) * 3, size: 1.15, over: 40 })
    // Every little light to read by
    for (let i = 0; i < 9; i++) {
      const out = 1 - by(t, 131.6 + i * 1.3, 132.8 + i * 1.3)
      s.prop((i - 4) * 38, -30, [112, 145.6], (c) => glow(c, 0, 0, 13, '255, 246, 220', out * (0.8 + 0.2 * Math.sin(t * 4 + i))), { y: 122 + (i % 2) * 20, over: 20 })
    }
    // ...and somewhere, someone
    ;[-104, -52, 52, 104].forEach((x, i) => {
      const when = 121.4 + i * 1.7
      s.actor({ ...SURVIVOR, seed: 320 + i, hat: i % 2 ? 'hood' : 'short', tone: '#4a3a29' }, [[0, x, 44]], { from: 119.4, to: 131.6, face: i % 2 ? 1 : -1, size: 0.82, alpha: 0.85, acts: [[when, 200, falling(FEAR, when)]] })
    })
    if (t > 137.4 && t < 143.4) { s.actor(FAMOUS_BROTHER, [[0, 26, -20]], { from: 137.2, to: 143.6, face: 1, y: 92, size: 0.86, shadow: 0, over: 50, acts: [[137, 144, still(CAST)]] }); s.add(26, -22, (c) => { glow(c, 0, -40, 66, EMBER, 0.8); flames(c, 0, -4, 50, 84, t, 14) }, { y: 92, over: 48, alpha: during(t, 137.6, 143.4) * (1 - dimmed * 0.3) }) }

    // Back into a memory
    s.actor({ ...SURVIVOR, hat: 'bun', tone: '#4a3a29' }, [[0, 44, 4]], { from: 145.6, to: 151, face: -1, size: 1.1, acts: [[146, 148.4, still(REACH)], [148.4, 200, falling(FEAR, 148.6)]] })
    s.actor({ ...ODD_LATER, held: null, sheath: null, stump: false, leather: false, claws: false, face: null, hat: 'short', stoop: 0, child: true, height: 36, tone: '#4a3a29' }, [[0, -44, 14]], { from: 145.6, to: 151, face: 1, size: 1.1, acts: [[146, 151, still({ ...REACH, aF: 96, fF: 110, aB: 88, fB: 104 })]] })
    s.actor(unarmed(ODD_LATER), [[145.6, 0, 26], [150, 0, 26], [153.4, 220, 26]], { from: 145.6, to: 153.4, acts: [[146, 149.8, still({ ...STAND, lean: 34, head: 40, aF: 96, fF: 164, aB: 92, fB: 150 })]] })

    // Bloated with poison
    const outside = [153.4, 271.6]
    s.prop(-190, -66, outside, (c) => rocks(c, 230, 200, 15, FAINT, 0.6))
    s.prop(176, -66, outside, (c) => rocks(c, 240, 190, 23, FAINT, 0.6))
    ;[[70, 32], [112, 8], [-110, 36]].forEach(([x, z], i) => { s.actor({ ...GUARD_LOOK, build: 1.5, held: null, seed: 330 + i }, [[0, x, z]], { from: 153.6, to: 166.6, face: i % 2 ? -1 : 1, acts: [[0, 300, () => ({ ...STAND, fall: 1, aF: -12, fF: 4 })]] }); s.prop(x, z, [153.8, 166.6], (c) => smoke(c, 0, -8, t, i, { rise: 44, size: 14, alpha: 0.6 }), { over: 5 }) })
    const pierced = 161.8
    s.actor(unarmed(ODD_LATER), [[153.6, -190, 20], [157, -20, 20], [161.6, -20, 20], [162.4, -56, 20]], { from: 153.6, to: 166.6, face: t > 157 ? 1 : 0, acts: [[158, 161, still({ ...KNEEL })], [pierced, 163, still({ ...FEAR, lean: -30 })], [163, 170, still({ ...KNEEL, lean: 26, head: 30 })]] })
    const thorn = by(t, pierced - 0.4, pierced)
    if (t > pierced - 0.5 && t < 166.4) s.add(lerp(190, -30, thorn), 21, (c) => ink(c, (p) => p.curve((path) => { path.moveTo(-26, 1); path.quadraticCurveTo(16, -5, 40, -9); path.lineTo(44, -17); path.lineTo(48, -9.6); path.quadraticCurveTo(66, -11, 96, -8); path.lineTo(96, -3); path.quadraticCurveTo(70, -3, 60, -1.6); path.lineTo(55, 5); path.lineTo(52, -1); path.quadraticCurveTo(16, 3, -26, 1) })), { y: 40, over: 6, alpha: during(t, pierced - 0.5, 166.4, 0.1, 1) })

    // The rest of the Black Iron Pact
    const beaten = 239.4
    const fled = (x, z) => [[240.4, x, z], [244, x + 230, z]]
    s.actor(ANTHRACIA, [[165.4, 200, 10], [168.4, 60, 12], [203, 60, 12], ...fled(60, 12)], { from: 165.4, to: 244, face: t > 168.4 && t < 240.4 ? -1 : 0, acts: [[172, 178, talking(3)], [203.6, 206, still({ ...STAND, head: -26, aF: 100, fF: 160 })], [206, 214, still({ ...CAST, aF: 90, fF: 84 })], [230, 240, still(FEAR)]] })
    ;[[ERASMUS, 98, 28, 0], [QAR, 118, -4, 1], [AVALLA, 146, 18, 2], [CLOAK, 88, -18, 3]].forEach(([look, x, z, i]) => {
      const dies = look === QAR
      const hunter = look === ERASMUS || look === CLOAK
      s.actor(look, [[166 + i * 0.3, 230, z], [169.4 + i * 0.3, x, z], ...(hunter ? [[200.4, x, z], [202.4, look === CLOAK ? -18 : 26, look === CLOAK ? 2 : 24], [213.6, look === CLOAK ? -18 : 26, look === CLOAK ? 2 : 24], [216, x, z]] : []), ...(dies ? [] : fled(x, z))], {
        from: 166 + i * 0.3, to: dies ? 271.4 : 244, face: t > 169.6 && t < 240.4 ? -1 : 0,
        acts: [[187, 192, dies ? still({ ...REACH, w: 100 }) : still(STAND)], [196, 200, look === AVALLA ? still({ ...CAST, aF: 100, fF: 96 }) : still(STAND)], ...(hunter ? [[202.4, 213, still(GUARD)]] : []), [231, dies ? beaten : 240, still(FEAR)], ...(dies ? [[beaten, 400, falling(FEAR, beaten)]] : [])],
      })
    })
    ;[0, 1].forEach((i) => s.prop(44 + i * 84, 36, [176 + i * 0.6, 186], (c) => huntersMap(c, t + i, Math.PI + 0.2 * Math.sin(t + i)), { y: 84, over: 50, size: 0.86 }))
    // Jackals that steal voices
    const jackalsGone = by(t, 239.6, 241)
    ;[[74, -14, 6, -24], [150, -24, -66, -32], [160, -30, -132, -22]].forEach(([x, z, tx, tz], i) => {
      const run = by(t, 187.6 + i * 0.4, 190 + i * 0.4)
      s.prop(lerp(x + 60, tx + 30, run), lerp(z, tz, run), [184.6 + i * 0.3, 241.4], (c) => quadruped(c, t + i, { gait: run > 0 && run < 1 ? t * 10 : 0, ghost: true, tone: '#2a1c12' }), { flip: true, size: 0.95, alpha: 0.86 * (1 - jackalsGone), shadow: 16 })
    })
    const mute = during(t, 189.6, 199, 0.8, 1.2)
    if (mute > 0) [[-46, 34], [-90, 22]].forEach(([x, z], i) => { for (let k = 0; k < 5; k++) { const u = (t * 0.6 + k / 5) % 1; s.add(lerp(x + 4, x + 40, u), z + 2, (c) => glow(c, 0, 0, 7, '255, 246, 220', Math.sin(u * Math.PI)), { y: (i ? 50 : 37) + Math.sin(u * 5) * 5, alpha: mute, over: 40 }) } })
    const poison = during(t, 206, 222, 2, 3)
    if (poison > 0) s.add(0, 40, (c) => { for (let i = 0; i < 12; i++) glow(c, 50 - ((t * 16 + i * 26) % 230), -14 - 20 * hash(i), 40, i % 3 ? DARK : '92, 24, 18', 0.5, 0.5) }, { alpha: poison, over: 20 })
    const stoned = by(t, 211, 214.4) * (1 - by(t, 247.6, 251.4))
    party(s, [166.6, 271.4], {
      at: { odd: [-14, 22], samuel: [-62, 2], marigold: [-44, 38], chamel: [-92, 22] }, looks, face: 1, armed: [186, 243],
      options: { odd: { alpha: 1 - stoned } },
      moves: { samuel: [[254.6, -62, 2], [257.4, 86, 4]] },
      acts: {
        odd: [[186, 211, still(GUARD)], [211, 252, still({ ...FEAR, aF: 150, fF: 172, aB: 140, fB: 168 })]],
        samuel: [[186, 208, still(CAST)], [208, 224, still({ ...KNEEL, lean: 26 })], [257.6, 261, still(KNEEL)], [261, 266, still({ ...FEAR, lean: -14, aF: 100, fF: 100 })], [266, 271, still({ ...STAND, aF: 60, fF: 120, head: 20 })]],
        marigold: [[189, 199, still({ ...STAND, aF: 80, fF: 160, aB: 76, fB: 156 })], [200, 214, still(CAST)], [214, 222, still({ ...KNEEL, head: 30 })], [222.6, 229, still({ ...STAND, head: -22, aF: 84, fF: 160 })], [230, 240, still(CAST)]],
        chamel: [[189, 199, still({ ...STAND, aF: 80, fF: 160, aB: 76, fB: 156 })], [200, 210, still(GUARD)], [210, 236, still({ ...KNEEL, lean: 24, head: 30 })]],
      },
    })
    if (stoned > 0) s.add(-14, 22, (c) => { ink(c, (p) => { p.poly([[-13, 2], [-8, -20], [-9, -46], [-3, -56], [5, -54], [9, -44], [7, -18], [14, 2], [4, -2], [-4, -2]]) }, { tone: '#6f614c' }); c.translate(-1, -40); tree(c, 92, 77, { gnarl: 1, tone: '#6f614c' }) }, { alpha: stoned })

    // It answered to her
    const out = during(t, 229.6, 243.4, 1.8, 2)
    if (out > 0) {
      const strike = by(t, 238, 239.4) * (1 - by(t, 240.4, 242))
      s.add(lerp(-24, 46, strike), -30, (c) => spiritDragon(c, t), { size: 1.4, y: lerp(20, 2, strike) + Math.sin(t * 1.4) * 6, alpha: out, over: -4 })
      s.floor('255, 250, 232', 260, 0.8 * out, 0, 0)
    }
    // The same power for the poison and the cure
    s.actor(KEEPER, [[243.6, 210, 24], [246.4, 22, 28], [253, 22, 28], [256, 170, 34]], { from: 243.6, to: 256, face: t > 246.4 && t < 253 ? -1 : 0, acts: [[246.8, 252, still(CAST)]] })
    if (t > 246 && t < 254) for (let i = 0; i < 9; i++) { const a = i * 0.7 + t * 0.5; s.add(-14 + Math.cos(a) * 34, 24 + Math.sin(a) * 12, (c) => blossom(c, 9, by(t, 246.6 + i * 0.1, 248), t, i), { y: 26 + 26 * Math.sin(a * 1.4) + 14, over: 30, alpha: during(t, 246, 254) }) }
    // They did not care to be left without a home
    ;[0, 1, 2].forEach((i) => {
      const k = by(t, 261 + i * 0.7, 263 + i * 0.7)
      if (t > 258 && k < 1) s.add(lerp(124 + i * 22, 90, k), lerp(-12 + i * 14, 4, k), (c) => quadruped(c, t + i, { gait: 0, leap: Math.sin(k * Math.PI), ghost: true, tone: '#2a1c12' }), { flip: true, size: lerp(0.9, 0.22, k), y: Math.sin(k * Math.PI) * 44 + k * 30, alpha: 0.86 * by(t, 258, 260), over: 10 })
    })
    if (t > 263 && t < 271.4) s.add(86, 5, (c) => glow(c, 0, -34, 34, DARK, 0.6), { alpha: during(t, 263, 271.4), over: 5 })

    // Much to discuss
    const camp = [271.6, 296.4]
    s.prop(0, 8, camp, (c) => campfire(c, t, 1), { shadow: 20 })
    s.prop(-130, -56, camp, (c) => tree(c, 130, 66, { gnarl: 0.9 }))
    s.prop(140, -58, camp, (c) => tree(c, 140, 69, { gnarl: 0.9 }))
    party(s, [271.8, 296.4], { at: { odd: [44, 20], samuel: [-34, 4], marigold: [-60, 32], chamel: [84, 4] }, looks, face: { odd: -1, samuel: 1, marigold: 1, chamel: -1 }, acts: { odd: [[278, 284, talking(1)], [0, 300, still(SITTING)]], marigold: [[282, 288, talking(4)], [0, 300, still(SITTING)]], all: [[0, 300, still(SITTING)]] } })
    const tower = during(t, 276, 288, 1.6, 1.6)
    if (tower > 0) s.add(0, -44, (c) => { glow(c, 0, -120, 70, '255, 246, 220', 0.6); spire(c, 38, 116, 2, 1) }, { alpha: tower * (1 - 0.6 * during(t, 278.6, 283, 0.5, 0.8)), size: 1.15 })
    if (t > 278.6 && t < 283) s.add(0, -42, (c) => rubble(c, 60, 150, t, 6, during(t, 278.6, 283)), { over: 6 })

    // Such a small sound, when a crack widens
    const ground = [296.4, 318]
    party(s, [296.6, 318], { at: { odd: [46, 18], samuel: [-46, 2], marigold: [-32, 34], chamel: [86, 6] }, looks, face: { odd: 1, samuel: -1, marigold: -1, chamel: 1 }, acts: { all: [[297, 308, still({ ...STAND, head: 18 })]] } })
    s.prop(4, 16, ground, (c) => { c.save(); c.scale(1, 0.62); crack(c, by(t, 300, 308), t); c.restore() }, { size: 1.5, over: -60 })
    ;[-150, 156].forEach((x, i) => s.prop(x, -62, [308, 318], (c) => spire(c, 32, 110, i + 4, 1)))
    return { shake: 3 * during(t, pierced, pierced + 0.8, 0.05, 0.7) + 3 * during(t, 230, 233, 0.4, 2) + 1.2 * during(t, 303, 307, 0.5, 2) }
  },
}
