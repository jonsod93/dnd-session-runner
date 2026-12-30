import { BONE_DEVIL, CHAMEL, CHILDREN, CITIZENS, DEVILS, GUARD_LOOK, HOBGOBLINS, ODD_LATER, PRIEST, SOLAN, unarmed } from './cast'
import { INK, ink } from './figures'
import { CAST, FEAR, GUARD, KNEEL, REACH, STAND, during, ease, lerp, span } from './motion'
import { flameCook } from './beasts'
import { DARK, EMBER, GOLD, flames, glow, ship, waves } from './props'
import { cage, cave, docks, domes, hearth, pillar, rocks, room, table } from './places'
import { by, duel, mood, party } from './stagecraft'
import { DAY, DUSK, NIGHT, falling, running, still } from './theatre'

// Times are seconds into the recording 16-tiralkar

const looks = { odd: ODD_LATER }
const at = { odd: [-24, 16], samuel: [-66, 2], marigold: [-44, 34], chamel: [-94, 22] }

export const tiralkar = {
  length: 158,
  portraits: { 'Solan Varoth': 1 },
  draw(s, t) {
    mood(s, [[0, DAY, 0.28, 390], [10, DAY, 0.42, 320], [22, DUSK, 0.54, 320], [36, NIGHT, 0.74, 270], [59, DUSK, 0.54, 310], [69, NIGHT, 0.5, 350], [98, NIGHT, 0.74, 300], [130, DUSK, 0.4, 360], [148, DUSK, 0.36, 390]])
    const mountain = (from, to) => {
      s.prop(-60, -78, [from, to], (c) => rocks(c, 330, 210, 14, '#8f7a58', 0.6))
      s.prop(120, -70, [from, to], (c) => rocks(c, 280, 170, 21, '#8f7a58', 0.6))
      ;[[-150, 34, 50, 1, 40], [-108, 30, 74, 2, 78], [-66, 38, 58, 4, 104], [-22, 30, 84, 5, 70], [28, 36, 56, 7, 44], [84, 32, 76, 8, 62], [132, 36, 54, 10, 30]].forEach(([x, w, h, seed, y], i) => s.prop(x, -60, [from + 0.4 + i * 0.12, to], (c) => domes(c, w, h, seed, '#5d482f', 0), { y }))
    }

    // The dunes turned to rock
    mountain(0.2, 10.4)
    s.prop(lerp(190, 104, ease(span(t, 0, 6))), 14, [0.2, 10.4], (c) => ship(c, t, { furled: by(t, 1, 5) }), { size: 0.8, flip: true, y: Math.sin(t) * 1.4 * (1 - by(t, 4, 6)) })
    s.actor(SOLAN, [[0, 40, 26]], { from: 4.6, to: 10.4, face: -1, acts: [[5, 10, still({ ...STAND, aF: 96, fF: 168 })]] })
    party(s, [4.4, 10.4], { at, looks, face: 1 })

    // A curse that had been weighing on him
    ;[-120, -64, 64, 120].forEach((x, i) => s.prop(x, -46, [10.6 + i * 0.1, 17.4], (c) => pillar(c, 124, { tone: '#8f7a58' })))
    s.actor(PRIEST, [[0, 34, 10]], { from: 10.8, to: 17.4, face: -1, acts: [[11.4, 17, still({ ...CAST, w: 0 })]] })
    s.actor(unarmed(CHAMEL), [[0, -4, 14]], { from: 10.8, to: 17.4, face: 1, acts: [[0, 15, still({ ...KNEEL, head: 24 })]] })
    party(s, [10.8, 17.4], { at, looks, without: ['chamel'], face: 1 })
    const lift = by(t, 13, 16.4)
    if (t > 10.8 && t < 17.4) s.add(-2, 12, (c) => { glow(c, 0, -30 - lift * 90, 34, DARK, 0.9 * (1 - lift)); glow(c, 0, -30, 60, '255, 250, 232', lift) }, { alpha: during(t, 11, 17.4), over: 8 })
    // A few pretty little trinkets
    s.prop(20, 6, [17.4, 22.4], (c) => { table(c, 130); for (let i = 0; i < 6; i++) { glow(c, -50 + i * 20, -34, 13, GOLD, 0.6 + 0.3 * Math.sin(t * 3 + i)); c.fillStyle = INK; c.beginPath(); if (i % 2) c.arc(-50 + i * 20, -31, 4, 0, 7); else { c.moveTo(-54 + i * 20, -27); c.lineTo(-50 + i * 20, -38); c.lineTo(-46 + i * 20, -27) } c.fill() } })
    s.prop(20, -46, [17.2, 22.4], (c) => room(c, 220, 116, { seed: 51 }))
    party(s, [17.4, 22.4], { at: { odd: [-62, 14], samuel: [-34, 30], marigold: [2, 34], chamel: [-92, 22] }, looks, face: 1, acts: { samuel: [[18, 22, still(REACH)]] } })

    // The chef's name was Blaze. Fitting.
    const inn = (from, to) => {
      s.prop(0, -52, [from, to], (c) => room(c, 290, 122, { seed: 55 }))
      s.prop(118, -44, [from, to], (c) => hearth(c, t))
      s.prop(62, 8, [from, to], (c) => table(c, 76))
    }
    inn(22.4, 36.4)
    inn(59, 69.2)
    for (const span of [[27.6, 36.4], [59, 69.2]]) {
      s.prop(66, -6, span, (c) => flameCook(c, t), { size: 1.05 })
      s.prop(50, 9, span, (c) => { ink(c, (p) => { p.limb([-10, -28], [-26, -31], 0.9, 0.9); p.soft([[-12, -30], [-10, -24], [8, -24], [11, -30]]) }); flames(c, 0, -29, 8, 12, t, 4) }, { over: 3 })
    }
    for (const span of [[22.6, 36.4], [59, 69.2]]) party(s, span, { at, looks, face: 1 })
    // A living thing, and seeing fuel
    const forge = [36.4, 59]
    s.prop(0, -56, forge, (c) => { rocks(c, 300, 180, 9, '#5d482f', 0.4); c.fillStyle = INK; c.beginPath(); c.moveTo(-56, 0); c.lineTo(-56, -62); c.quadraticCurveTo(0, -120, 56, -62); c.lineTo(56, 0); c.fill(); glow(c, 0, -36, 74, EMBER, 0.5 + 0.1 * Math.sin(t * 6)) })
    s.prop(0, 2, [37.6, 59], (c) => flames(c, 0, -4, 34, 62 * (1 - 0.45 * by(t, 50, 56)), t, 21))
    s.prop(0, 6, [48.6, 59], (c) => cage(c, 62, 80), { y: 90 * (1 - by(t, 51, 52.2)), over: 6 })
    ;[[-86, 14], [84, 16]].forEach(([x, z], i) => {
      s.prop(x + (i ? -22 : 22), z + 6, [40 + i * 0.4, 59], (c) => ink(c, (p) => p.poly([[-14, 0], [-9, -13], [-18, -22], [17, -22], [9, -13], [14, 0]])))
      s.actor({ ...HOBGOBLINS[0], face: null, held: 'axe', shield: false, seed: 280 + i }, [[0, x, z]], { from: 40 + i * 0.4, to: 59, face: i ? -1 : 1, acts: [[41, 59, (now) => { const k = Math.sin(now * 5 + i * 2) * 0.5 + 0.5; return { ...STAND, lean: lerp(-6, 22, k), aF: lerp(160, 58, k), fF: lerp(206, 62, k), w: lerp(220, 60, k) } }]] })
    })

    // Suddenly it was nobody's problem at all
    const shore = [69.2, 98.4]
    s.prop(130, -40, shore, (c) => { rocks(c, 250, 170, 17, '#5d482f', 0.3); c.fillStyle = INK; c.beginPath(); c.moveTo(-44, 2); c.quadraticCurveTo(-36, -64, -2, -66); c.quadraticCurveTo(32, -60, 38, 2); c.fill() })
    ;[[-150, 34, 56, 1], [-108, 30, 80, 2], [-66, 36, 60, 4]].forEach(([x, w, h, seed]) => s.prop(x, -64, shore, (c) => domes(c, w, h, seed)))
    const tide = by(t, 80, 98)
    ;[30, 48, 62].forEach((z, i) => s.prop(118, z - tide * 22, shore, (c) => waves(c, 170, t, i, 0.4 + 0.1 * i)))
    s.actor(CHILDREN[0], [[0, -4, 22]], { from: 69.6, to: 98.4, face: t > 82 ? -1 : 1, acts: [[70, 82, (now) => ({ ...STAND, lean: 14, head: 30, aF: 92, fF: 156 + Math.sin(now * 9) * 6, aB: 88, fB: 150 })], [82, 97, still({ ...REACH, aF: 100, fF: 110 })]] })
    s.actor(CHILDREN[1], [[75, 26, 18], [80, 122, -30]], { from: 74.6, to: 80.6, alpha: 0.6 })
    s.actor(GUARD_LOOK, [[0, -70, 0]], { from: 81, to: 98.4, face: t > 89 ? -1 : 1 })
    s.actor(CITIZENS[1], [[82, -220, 34], [87.4, -44, 36], [89.6, -44, 36], [96, -230, 30]], { from: 82, to: 96 })
    s.actor(CITIZENS[2], [[83, -230, 12], [88, -92, 14], [90.4, -92, 14], [97, -240, 12]], { from: 83, to: 97 })
    // Well. It was somebody's.
    party(s, [94.6, 100], { at: { odd: [40, 20], samuel: [-2, 4], marigold: [18, 36], chamel: [-26, 24] }, looks, enter: -1, takes: 2.4, acts: { all: [[94.6, 97.4, running]] } })

    // Old Bloodbones, and a rising sea
    const den = [98.4, 130.6]
    s.prop(0, -58, den, (c) => cave(c, 440, 210, 37), { over: -8 })
    const rise = by(t, 112, 127) * 20
    ;[18, 38, 56].forEach((z, i) => s.prop(0, z, den, (c) => waves(c, 260, t, i, 0.42 + 0.08 * i), { y: rise - 6, over: 4 }))
    duel(s, null, DEVILS[0], [8, 14], [100.4, 105], { lies: 109, enter: true })
    duel(s, null, DEVILS[1], [44, 28], [101.4, 106], { lies: 109, enter: true, seed: 2 })
    const glyph = during(t, 105.4, 109.6, 0.5, 1.4)
    if (glyph > 0) s.add(20, 18, (c) => { glow(c, 0, 0, 64, EMBER, 0.8 * glyph, 0.4); c.scale(1, 0.4); c.strokeStyle = '#ffd9a0'; c.lineWidth = 2; c.beginPath(); c.arc(0, 0, 44, 0, 7); c.moveTo(38, 0); for (let i = 1; i <= 5; i++) c.lineTo(Math.cos(i * 2.513) * 38, Math.sin(i * 2.513) * 38); c.stroke() }, { over: 2 })
    const slain = 127.2
    s.actor(BONE_DEVIL, [[0, 96, -8]], { from: 106.8, to: 131, face: -1, size: 1.15, acts: [[110, 121, still({ ...STAND, lean: 30, head: -10, aF: 60, fF: 110, aB: 54, fB: 100 })], [121, slain, (now) => ({ ...REACH, lean: 28, aF: 100 + Math.sin(now * 6) * 40, fF: 110 + Math.sin(now * 6) * 30, aB: 90 - Math.sin(now * 6) * 40, fB: 100 })], [slain, 200, falling(FEAR, slain, 1)]] })
    s.actor(CHILDREN[1], [[0, 146, 2], [slain + 0.6, 146, 2], [129.8, 30, 24]], { from: 108, to: 130.6, face: t < slain ? -1 : 0, acts: [[109, slain, still({ ...KNEEL, lean: 34, head: 30, aF: 80, fF: 150 })]] })
    party(s, [98.8, 130.6], {
      at: { odd: [-22, 20], samuel: [-76, 2], marigold: [-52, 36], chamel: [-102, 22] }, looks, enter: -1, takes: 1.6, face: 1, armed: true,
      moves: { odd: [[120.6, -22, 20], [122, 32, 16]] },
      acts: { odd: [[100.4, 105.2, still(GUARD)], [122, slain, still(GUARD)]], samuel: [[100.4, 106, still(CAST)], [107, 109.4, still(FEAR)], [121, slain, still(CAST)]], marigold: [[100.4, 106, still(CAST)], [121, slain, still(CAST)]], chamel: [[100.4, 106, still(GUARD)], [121, slain, still(GUARD)]] },
      options: Object.fromEntries(['odd', 'samuel', 'marigold', 'chamel'].map((n) => [n, { sink: rise * 0.7, shadow: 0 }])), cosmos: t < 112,
    })

    // They never once stopped to wonder what was in it for them
    mountain(130.6, 148.6)
    party(s, [130.8, 148.6], { at: { odd: [-32, 14], samuel: [-86, 4], marigold: [-58, 34], chamel: [-110, 24] }, looks, face: 1, acts: { odd: [[131, 137, still({ ...KNEEL, head: 16 })]] } })
    s.actor(CHILDREN[1], [[0, 10, 18]], { from: 130.8, to: 148.6, face: 1, acts: [[133.4, 140, still({ ...REACH, aB: 80, fB: 100 })]] })
    s.actor(CHILDREN[0], [[131, 180, 22], [133.4, 32, 20]], { from: 130.8, to: 148.6, face: t > 133.4 ? -1 : 0, acts: [[131, 133.4, running], [133.4, 140, still({ ...REACH, aB: 80, fB: 100 })]] })
    // There was a ship waiting
    const quay = [148.6, 164]
    s.prop(-90, -20, quay, (c) => docks(c, 260))
    s.prop(76, -10, quay, (c) => { c.rotate(Math.sin(t * 0.9) * 0.015); ship(c, t, { furled: 1 - 0.8 * by(t, 153, 158) }) }, { size: 1.15, y: Math.sin(t * 1.2) * 2 })
    ;[0, 22, 42, 60].forEach((z, i) => s.prop(20, z, quay, (c) => waves(c, 290, t, i, 0.42 + 0.06 * i)))
    party(s, [148.8, 164], { at: { odd: [-60, -21], samuel: [-104, -23], marigold: [-82, -19], chamel: [-128, -21] }, looks, enter: -1, takes: 4, face: 1, cosmos: false, options: Object.fromEntries(['odd', 'samuel', 'marigold', 'chamel'].map((n) => [n, { y: 11 }])) })
  },
}
