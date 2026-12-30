import { ALDRIC, CHAMEL, DOHMA, GIRL, MARIGOLD, MAYOR, ODD, ORCS, OVERSEER, SAMUEL, TOWNSFOLK, unarmed } from './cast'
import { FAINT, INK, ink } from './figures'
import { BOUND, BOWED, CAST, FEAR, GUARD, KNEEL, LIE, REACH, STAND, blend, clamp, during, ease, hash, lerp, pop, span } from './motion'
import { DARK, EMBER, GOLD, banner, campfire, clash, flames, glow, heavenly, house, palisade, shard, smoke, sparks, stone, tent } from './props'
import { DAY, DUSK, NIGHT, beastShadow, falling, fighting, running, still } from './theatre'

// Times are seconds into the recording 02-bramlow

const HOUSES = [
  [-168, -58, 56, 46, 0], [-104, -76, 50, 52, 1], [-44, -62, 54, 44, 2], [22, -80, 58, 50, 3], [86, -60, 50, 46, 4], [150, -72, 58, 52, 5],
]

function column(ctx, h) {
  ink(ctx, (p) => {
    p.poly([[-6, -4], [-5.4, -h * 0.5], [-4.6, -h], [4.6, -h], [5.4, -h * 0.5], [6, -4]])
    p.poly([[-9, 0], [-8, -5], [8, -5], [9, 0]])
    p.poly([[-5, -h + 2], [-10, -h - 6], [10, -h - 6], [5, -h + 2]])
    for (const x of [-2.4, 0, 2.4]) p.cut([[x * 1.1, -8], [x * 0.9, -h + 4]], 0.5, undefined, 0.4)
  }, { tone: FAINT, gap: 0.8 })
}

// The Phoenix of Highspire
function phoenix(ctx, t) {
  const beat = Math.sin(t * 3.4)
  glow(ctx, 0, 0, 78, EMBER, 0.5)
  glow(ctx, 0, 0, 42, GOLD, 0.5)
  ink(ctx, (p) => {
    // Body, neck and a hooked beak
    p.curve((path) => {
      path.moveTo(2, -30)
      path.bezierCurveTo(9, -33, 11, -27, 15, -24)
      path.bezierCurveTo(10, -25, 8, -22, 8, -16)
      path.bezierCurveTo(12, -4, 8, 12, 0, 20)
      path.bezierCurveTo(-9, 12, -9, -6, -2, -16)
      path.bezierCurveTo(1, -22, -1, -27, 2, -30)
    })
    for (const side of [-1, 1]) {
      // Wings, each a fan of long feathers
      for (let i = 0; i < 8; i++) {
        const k = i / 7
        const angle = lerp(-0.95, 0.55, k) - beat * lerp(0.55, 0.15, k)
        const length = lerp(66, 30, k)
        const x = Math.cos(angle) * length * side
        const y = -8 + Math.sin(angle) * length
        p.curve((path) => {
          path.moveTo(side * 2, -10 + k * 12)
          path.quadraticCurveTo(x * 0.55, y * 0.55 - 9, x, y)
          path.quadraticCurveTo(x * 0.6, y * 0.6 + 3, side * 2, -3 + k * 13)
        })
      }
    }
    for (let i = -2; i <= 2; i++) {
      const sway = Math.sin(t * 2 + i) * 4
      p.curve((path) => {
        path.moveTo(i * 1.4 - 1.6, 14)
        path.quadraticCurveTo(i * 9 + sway, 36, i * 8 + sway * 1.6, 62 - Math.abs(i) * 7)
        path.quadraticCurveTo(i * 5 + sway, 34, i * 1.4 + 1.6, 14)
      })
    }
  }, { gap: 0 })
}

// Two eyes, nothing but ink. Whose they are, nobody says.
function watcher(ctx, t, shown) {
  if (shown <= 0) return
  ctx.fillStyle = INK
  for (const side of [-1, 1]) {
    ctx.save()
    ctx.translate(side * 34, 0)
    ctx.scale(side, 1)
    ctx.globalAlpha *= shown
    glow(ctx, 2, 0, 30, DARK, 0.35)
    ctx.beginPath()
    ctx.moveTo(-22, 5)
    ctx.bezierCurveTo(-13, -2 * shown, 1, -10 * shown, 11, -12 * shown)
    ctx.bezierCurveTo(16, -13 * shown, 21, -11 * shown, 26, -14 * shown)
    ctx.bezierCurveTo(22, 0, 15, 9 * shown, 4, 10 * shown)
    ctx.bezierCurveTo(-7, 11 * shown, -15, 7, -22, 5)
    ctx.fill()
    ctx.restore()
  }
}

function burningTown(s, t) {
  const fire = ease(span(t, 8.4, 11.5)) * (1 - 0.8 * ease(span(t, 31, 40)))
  const omen = during(t, 40.6, 47.2, 1.4, 1)
  s.backlight(t < 9 ? DAY : DUSK, 0.3 + 0.3 * ease(span(t, 7, 11)) + 0.2 * omen, { strength: 0.95 - 0.35 * omen })
  s.floor(EMBER, 300, fire * (0.34 + 0.04 * Math.sin(t * 11)), 0, -40)

  HOUSES.forEach(([x, z, w, h, seed], i) => {
    const burning = i === 3 ? fire * 0.45 : fire
    s.add(x, z, (c) => {
      house(c, w, h, seed, burning)
      flames(c, -w * 0.05, -h - 10, w * 0.8, 112 * burning, t, seed)
      flames(c, w * 0.3, -h * 0.2, w * 0.3, 36 * burning, t, seed + 9)
      if (burning > 0.05) {
        smoke(c, 0, -h - 44, t, seed, { alpha: 0.62 * burning, rise: 140, size: 25 })
        sparks(c, 0, -h - 20, t, seed, { count: Math.round(9 * burning), spread: w })
      }
    }, { up: pop(t, 0.1 + i * 0.13, 46.6 + i * 0.05) })
  })

  // The raid
  TOWNSFOLK.forEach((look, i) => {
    const dir = i % 2 ? 1 : -1
    if (i < 2) {
      s.actor(look, [[10.5, i * 60 - 30, -18], [13.5, i * 60 - 30 + dir * 40, 4], [16.5, dir * 90, 22], [20, dir * -30, 30 - i * 40], [24, -240, 12 + i * 14]], {
        from: 9.4, to: 24, acts: [[10.5, 24, running]],
      })
    }
  })
  const chase = [[[11.4, 250, 26], [15, 60, 26], [19, -40, 32], [23, 4, 22]], [[11.8, 270, -10], [15.6, 100, -10], [21, 66, -8]], [[12.2, 260, 8], [17, -20, 0], [22, -58, -8]]]
  const spots = [[4, 22], [70, -8], [-58, -8]]
  chase.forEach((keys, i) => {
    s.actor(ORCS[i], keys, {
      from: 11.2, to: 37.5 + i * 0.2, face: t > 23 ? -1 : 0,
      // One of them cannot stand the violin
      acts: [[16 + i, 18.4 + i, fighting(i, 1.2)], [25.5, 32 + i * 0.8, i === 1 ? still({ ...FEAR, head: 22, aF: 132, fF: 204, aB: 128, fB: 200 }) : fighting(i + 0.5, 1.5)], [32 + i * 0.8, 99, falling(GUARD, 32 + i * 0.8)]],
    })
  })
  s.actor(MAYOR, [[17.6, 24, 6], [25, 255, 10]], { from: 15.8, to: 25.2, acts: [[17, 26, (now) => ({ ...BOUND, bound: true, tF: 20 * Math.sin(now * 6), tB: -20 * Math.sin(now * 6), sF: 8 * Math.sin(now * 6) - 8, sB: -20 })]] })
  s.actor(ORCS[3], [[15.2, 160, 2], [17.4, 0, 2], [17.8, 0, 2], [25, 230, 4]], { from: 14.8, to: 25.2 })

  // The four of them do not turn away
  const party = [
    [ODD, [[0.6, -230, 20], [7.6, -92, 20], [23.6, -92, 20], [25.4, -30, 22], [35.6, -30, 22], [37, -34, 16]]],
    [SAMUEL, [[0.6, -255, -4], [7.8, -120, -2], [23.8, -120, -2], [25.2, -96, -8], [35.6, -96, -8], [37.4, -66, 2]]],
    [MARIGOLD, [[0.6, -275, 30], [8, -140, 32], [23.8, -140, 32], [27.4, 40, 40], [36, 40, 40], [37.4, 80, 28]]],
    [CHAMEL, [[0.6, -295, 6], [8.2, -160, 8], [23.8, -160, 8], [26.4, 36, -9], [35.6, 36, -9], [37, 48, 2]]],
  ]
  party.forEach(([look, keys], i) => {
    const caster = i === 1 || i === 2
    s.actor(t > 35 ? unarmed(look) : look, keys, {
      from: 0.4 + i * 0.12, to: 46.6, face: t > 35.8 ? (i < 2 ? 1 : -1) : t > 27 && i === 2 ? 1 : 0,
      acts: [
        [8.8, 11.6, still(FEAR)],
        [caster ? 26 : 25.4, 34.6, caster ? still(CAST) : fighting(i, 1.5)],
      ],
    })
  })
  if (t > 25.6 && t < 33.5) {
    const beat = (seed) => ((t / 1.5 + seed * 0.37) % 1) * 3 - 0.95
    s.add(-13, 23, (c) => clash(c, 0, -34, beat(0)), { over: 20 })
    // Samuel's spell crosses to the orc in front of him
    const k = (t % 1.3) / 1.3
    s.add(lerp(-82, -58, k), -7, (c) => glow(c, 0, -38, 11, DARK, Math.sin(k * Math.PI), 0.6), { over: 20 })
    s.add(40, 41, (c) => glow(c, 14, -56, 17, '255, 240, 200', 0.6 + 0.2 * Math.sin(t * 6)), { over: 1 })
  }

  // The one they wanted to question
  s.actor({ ...ORCS[0], held: null, seed: 17 }, [[0, 8, 12]], {
    from: 37.6, to: 46.9, face: -1, acts: [[37, 45.6, () => ({ ...BOWED, bound: true, head: t > 41.3 ? -26 : 30, lean: t > 41.3 ? 4 : 26 })], [45.6, 99, falling(BOWED, 45.7, 0.6)]],
  })
  // Scytha looks on, and leaves with the hostages
  s.add(196 + 90 * (1 - ease(span(t, 9.4, 12.6))) + 30 * Math.max(0, t - 17.8), -84, (c) => beastShadow(c, t, 0.9 * during(t, 9.4, 23, 2, 2)), { size: 0.8 })
  // Something else is looking too
  s.add(0, -50, (c) => watcher(c, t, omen), { y: 128, over: 30 })
}

function orcCamp(s, t) {
  const hush = during(t, 73.6, 87.4, 1.2, 1.4)
  const dread = during(t, 93.8, 99.2, 1, 0.6)
  s.backlight(DUSK, 0.5 + 0.22 * hush + 0.16 * dread, { radius: 320 - 60 * hush, strength: 0.94 - 0.24 * hush - 0.2 * dread })

  const gone = 98.8
  s.add(-60, -78, (c) => palisade(c, 13), { up: pop(t, 46.8, gone) })
  s.add(86, -78, (c) => palisade(c, 13), { up: pop(t, 46.9, gone) })
  s.add(-120, -46, (c) => tent(c, 82, 62), { up: pop(t, 47, gone) })
  s.add(124, -46, (c) => tent(c, 92, 72), { up: pop(t, 47.1, gone) })
  s.add(62, -58, (c) => banner(c, 104, t), { up: pop(t, 47.3, gone) })
  s.add(0, -34, (c) => {
    campfire(c, t, 1 - hush * 0.5)
    sparks(c, 0, -18, t, 4, { count: 6, spread: 14, rise: 70 })
  }, { up: pop(t, 47.2, gone) })

  // Their leader, talking to himself
  s.actor(DOHMA, [[48.5, 30, 6], [51, -34, 8], [54, 36, 8], [57.5, -30, 6], [61, 40, 6], [68, 44, 6], [70.2, 26, 8]], {
    from: 47.4, to: 98, face: t > 61 ? -1 : 0,
    acts: [
      [50.8, 52.4, still(FEAR)], [55, 57.4, still({ ...REACH, head: -14 })], [59, 61, still(FEAR)],
      [70, 73.4, fighting(0.2, 1.5)], [73.4, 99, falling(GUARD, 73.5, 0.9)],
    ],
  })
  const whispers = during(t, 50, 65)
  if (whispers > 0) {
    s.add(0, 4, (c) => {
      for (let i = 0; i < 6; i++) {
        const a = t * 0.9 + i * 1.05
        glow(c, Math.cos(a) * 58, -74 + Math.sin(a * 1.7) * 26, 19, DARK, 0.75 * whispers * (0.6 + 0.4 * Math.sin(t * 2 + i)))
      }
    }, { over: 30 })
  }
  s.actor(ORCS[2], [[0, -104, 14]], { from: 47.6, to: 98, face: 1, acts: [[67.4, 98, falling(GUARD, 67.6)]] })
  s.actor(ORCS[1], [[0, 112, 20]], { from: 47.7, to: 98, face: -1, acts: [[70, 72.6, fighting(0.6)], [72.6, 98, falling(GUARD, 72.8)]] })

  // They come for the townsfolk, and one more than there should be follows
  const party = [
    [ODD, [[65, -230, 16], [68.6, -26, 14], [87, -26, 14], [89, 6, 18]]],
    [SAMUEL, [[65.2, -250, -4], [69.2, -72, -4], [74, -72, -4], [75.4, -48, 32], [83.5, -48, 32], [87, -40, 32], [90, 14, 34]]],
    [MARIGOLD, [[65.4, -270, 32], [70.4, -78, 34], [87, -78, 34], [88.6, -56, 22]]],
    [CHAMEL, [[65.3, -260, 26], [70, 62, 34], [87, 70, 32], [89.4, 88, 26]]],
  ]
  const looking = t > 87.6 && t < 98
  party.forEach(([look, keys], i) => {
    s.actor(t > 74 ? unarmed(look) : look, keys, {
      from: 64.9, to: 98.9, face: t > 70 ? (i === 3 ? -1 : 1) : 0,
      acts: [
        [i === 3 ? 70 : 69, 73.6, i % 3 ? still(CAST) : fighting(i, 1.4)],
        ...(i === 1 ? [[75.4, 83, still(KNEEL)]] : []),
        ...(i === 1 ? [[90.6, 96.6, still(REACH)], [96.7, 99.5, still({ ...FEAR, lean: -22, head: -24, aF: 150, fF: 214 })]] : []),
        ...(i !== 1 && looking ? [[97, 99.5, still(FEAR)]] : []),
      ],
    })
  })
  s.actor(GIRL, [[66.4, -270, 20], [70, -60, 22], [71.4, -10, 26], [79.4, -10, 26], [83.6, -10, 26], [89, -240, 34]], {
    from: 66.2, to: 89.2, face: t < 83.6 ? 1 : 0,
    acts: [
      [70, 71.9, still({ ...GUARD, aF: 80, fF: 100 })],
      [71.9, 77.6, falling(FEAR, 72)],
      [77.6, 79.4, (now) => blend(LIE, STAND, ease(span(now, 77.6, 79)))],
    ],
  })
  s.add(8, 18, (c) => clash(c, 0, -40, ((t / 1.5 + 0.074) % 1) * 3 - 0.95), { over: 20, alpha: t > 70 && t < 73.3 ? 1 : 0 })

  // The first of five
  const light = during(t, 75.4, 79.4, 1.6, 1.2)
  s.floor(GOLD, 120, light, -4, 26)
  if (t > 74.8 && t < 87) {
    const away = ease(span(t, 78.6, 80))
    for (let i = 0; i < 5; i++) {
      const shown = i ? ease(span(t, 79 + i * 0.25, 79.8 + i * 0.25)) : ease(span(t, 74.8, 75.6))
      const x = i ? (i - 2) * 24 : lerp(-2, -48, away)
      const y = i ? 104 + Math.sin(i / 4 * Math.PI) * 14 : lerp(46 + 10 * light, 104, away)
      const lit = i ? 0.5 : light + 0.35 * (1 - span(t, 78, 79))
      s.add(x, 27, (c) => stone(c, 9, t > 79 && !i ? 0 : lit, t), { y: y + Math.sin(t * 1.6 + i) * 2, over: 40, alpha: shown * (1 - ease(span(t, 85.8, 86.8))) })
    }
  }

  // And in the flesh of their leader
  if (t > 88 && t < 97.2) {
    const rise = ease(span(t, 88, 90))
    const into = ease(span(t, 95, 96.8))
    s.add(lerp(52, 12, into), lerp(12, 34, into), (c) => shard(c, lerp(13, 5, into), t), {
      y: lerp(lerp(8, 62 + Math.sin(t * 2) * 3, rise), 44, into), over: 40, alpha: rise * (1 - span(t, 96.8, 97.2)),
    })
  }
  if (t > 96.6 && t < 98.8) s.add(14, 35, (c) => glow(c, 0, -42, 58, DARK, during(t, 96.6, 98.8, 0.2, 1.8)), { over: 40 })
}

function nightmares(s, t) {
  s.backlight(NIGHT, 0.78, { radius: 270, strength: 0.72 })
  s.add(-96, -60, (c) => heavenly(c, 128, 'moon', t), { up: pop(t, 98.8, 104.6) })
  // Of Aldric, and of something else
  s.actor({ ...ALDRIC, tone: '#4a3a29' }, [[0, -8, -40]], { from: 99, to: 102.4, face: 1, size: 1.9, alpha: 0.8, shadow: 0, acts: [[99, 103, still(REACH)]] })
  s.add(8, -34, (c) => watcher(c, t, during(t, 101.6, 104.7, 1.1, 0.5)), { y: 104 })
  s.add(0, 8, (c) => campfire(c, t, 0.4), { up: pop(t, 98.9, 104.6) })
  ;[ODD, SAMUEL, MARIGOLD, CHAMEL].forEach((look, i) => {
    const toss = Math.sin(t * 3 + i * 2) * 8
    s.actor(unarmed(look), [[0, [-86, 34, -72, 48][i], [6, 0, 38, 34][i]]], {
      from: 98.9 + i * 0.08, to: 104.7, face: i % 2 ? 1 : -1, acts: [[90, 110, () => ({ ...LIE, aF: -12 + toss, tF: 6 + toss })]],
    })
  })
}

function sanctuary(s, t) {
  const foul = ease(span(t, 115.4, 118))
  const burst = during(t, 115.4, 120.4, 0.5, 1.6)
  s.backlight(DAY, 0.32 + 0.3 * foul, { strength: 0.95 - 0.2 * foul })
  // The spring: bright while it heals, and ink afterwards
  s.floor('120, 104, 78', 130, 0.8 * (1 - foul), 0, 4)
  s.floor('255, 250, 232', 104, 0.95 * (1 - foul), 0, 4)
  s.floor(DARK, 150, foul, 0, 4)
  s.floor(DARK, 100, foul, 0, 4)

  const gone = 150.4
  for (const [i, x] of [-128, -76, 76, 128].entries()) s.add(x, -56, (c) => column(c, 96), { up: pop(t, 104.6 + i * 0.1, gone) })
  for (const [i, x] of [-26, 26].entries()) s.add(x, -66, (c) => column(c, 104), { up: pop(t, 104.7 + i * 0.1, gone) })
  s.add(0, -66, (c) => ink(c, (p) => {
    p.poly([[-146, -108], [0, -148], [146, -108], [143, -99], [-143, -99]])
    p.cut([[-122, -107], [0, -139], [122, -107]], 0.9, undefined, 0.45)
  }, { tone: FAINT, gap: 0.8 }), { up: pop(t, 105.1, gone) })
  // Steam while it is clean, something else afterwards
  s.add(0, -6, (c) => smoke(c, -20, 0, t, 7, { rise: 64, size: 22, alpha: 0.6 * (1 - foul), color: '255, 250, 232' }), { over: 12 })
  if (burst > 0) {
    s.add(0, 0, (c) => {
      c.save()
      const tall = 116 * burst
      for (let i = 0; i < 13; i++) {
        const side = (i - 6) / 6
        const x = side * 40
        const h = tall * (1.25 - Math.abs(side) * 0.9) * (0.5 + 0.6 * hash(i + 4)) * (0.85 + 0.15 * Math.sin(t * 9 + i * 2))
        const curl = side * h * 0.55 + Math.sin(t * 5 + i) * 5
        ink(c, (p) => p.curve((path) => {
          path.moveTo(x - 9, 5)
          path.bezierCurveTo(x - 6, -h * 0.5, x + curl * 0.3 - 3, -h * 0.95, x + curl, -h)
          path.bezierCurveTo(x + curl * 0.5 + 2, -h * 0.8, x + 5, -h * 0.4, x + 10, 5)
        }), { gap: 0 })
        glow(c, x + curl, -h, 6 + 9 * hash(i), DARK, 0.8)
      }
      c.restore()
      sparks(c, 0, -tall * 0.5, t * 2.2, 8, { count: 34, spread: 140, rise: 96, color: INK, size: 1.8 })
    }, { over: 8 })
  }
  if (foul > 0.9) s.add(0, 4, (c) => smoke(c, 0, 0, t, 9, { rise: 60, size: 22, alpha: 0.5 }), { over: 10 })

  // Samuel wades in, the others rest at the edge
  const wading = ease(span(t, 110.2, 113)) * (1 - ease(span(t, 119, 121)))
  s.actor(unarmed(SAMUEL), [[105.4, -200, 26], [108.6, -56, 24], [110.2, -56, 24], [113, 0, 6], [118.8, 0, 6], [121, -46, 22], [150, -46, 22]], {
    from: 105.2, to: gone, face: t > 121 ? 1 : 0, sink: wading * 20, shadow: wading > 0.2 ? 0 : 10,
    acts: [[115.3, 119, still({ ...FEAR, lean: -20, aF: 148, fF: 206 })], [127, 131, still(REACH)]],
  })
  const guests = [[ODD, -92, 34], [MARIGOLD, -116, 8], [CHAMEL, -64, 46]]
  guests.forEach(([look, x, z], i) => {
    s.actor(unarmed(look), [[105.2 + i * 0.3, -230 - i * 20, z], [109 + i * 0.3, x, z]], {
      from: 105, to: gone, face: t > 109.6 ? 1 : 0, acts: [[115.6, 119.6, still(FEAR)]],
    })
  })

  // The overseer is not pleased
  s.actor(OVERSEER, [[120.4, 210, 20], [124, 46, 22]], {
    from: 120.2, to: gone, face: -1, acts: [[124.4, 129.4, still({ ...CAST, w: 178 })], [133, 135, still(REACH)], [142.4, 147.6, still({ ...REACH, w: 178, aF: 82 })]],
  })
  TOWNSFOLK.slice(0, 2).forEach((look, i) => {
    s.actor(look, [[121.4, 240 + i * 26, 4 + i * 30], [125, 88 + i * 26, 4 + i * 28]], { from: 121.2, to: gone, face: -1 })
  })
  s.add(-4, -20, (c) => phoenix(c, t), { y: 92 + Math.sin(t * 2) * 4, alpha: during(t, 129.6, 138.6, 1, 1.2), over: 30 })

  // A strand of hair from each of them
  const given = span(t, 141.6, 146)
  if (given > 0 && t < 150) {
    const from = [[-46, 22, 50], ...guests.map(([look, x, z]) => [x, z, look.height * 0.92])]
    from.forEach(([x, z, y], i) => {
      const k = ease(clamp(given * 1.6 - i * 0.2))
      const px = lerp(x, 60, k)
      const lift = lerp(y, 48, k) + Math.sin(k * Math.PI) * 34
      s.add(px, lerp(z, 24, k), (c) => {
        glow(c, 0, 0, 12, GOLD, 0.5)
        c.strokeStyle = INK
        c.lineWidth = 1
        c.beginPath()
        c.moveTo(-9, 0)
        c.bezierCurveTo(-3, -7 + Math.sin(t * 4 + i) * 4, 3, 7, 9, Math.sin(t * 5 + i) * 3)
        c.stroke()
      }, { y: lift, over: 50, alpha: during(t, 141.6 + i * 0.3, 148.4, 0.4, 1) })
    })
  }
}

function epilogue(s, t) {
  const dark = during(t, 150, 160.4, 1, 2.4)
  s.backlight(DAY, 0.35 + 0.35 * dark, { radius: 320 - 90 * dark })
  const lost = ease(span(t, 153.4, 155.8))
  s.add(0, 6, (c) => shard(c, 34, t), { y: 66 + Math.sin(t * 1.4) * 5, alpha: during(t, 150.4, 156, 0.8, 1.6) })
  if (lost > 0) {
    s.add(0, 7, (c) => {
      c.fillStyle = INK
      for (let i = 0; i < 46; i++) {
        const k = clamp(lost * 1.5 - hash(i) * 0.5 + span(t, 155.8, 160) * 0.6)
        c.globalAlpha = Math.sin(clamp(k) * Math.PI)
        c.fillRect((hash(i + 50) - 0.5) * (26 + k * 150), -66 + (hash(i + 90) - 0.5) * 60 - k * 40 * hash(i), 2.6, 2.6)
      }
    })
  }
  ;[ODD, SAMUEL, MARIGOLD, CHAMEL].forEach((look, i) => {
    s.actor(unarmed(look), [[0, [34, 12, -14, -38][i], [12, 2, 14, 4][i]]], { from: 157.4 + i * 0.12, face: 1 })
  })
}

export const bramlow = {
  length: 161,
  // When Idris gets to them
  portraits: { Scytha: 12.4, 'Dohma Raskovar': 49 },
  draw(s, t) {
    if (t < 47.4) burningTown(s, t)
    if (t >= 46.8 && t < 99) orcCamp(s, t)
    if (t >= 98.8 && t < 104.8) nightmares(s, t)
    if (t >= 104.6 && t < 150.6) sanctuary(s, t)
    if (t >= 150.4) epilogue(s, t)
    return { shake: 3 * during(t, 115.4, 118.5, 0.2, 2.4) + 2 * during(t, 41.5, 46, 1, 1) }
  },
}
