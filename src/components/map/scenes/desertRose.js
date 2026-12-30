import { CAPTAIN, CHAMEL, DECKHAND, FERAL, MARIGOLD, NOBLE, ODD_LATER as ODD, SAILORS, SAMUEL, unarmed } from './cast'
import { INK, WASH, ink } from './figures'
import { BOWED, CAST, FEAR, GUARD, KNEEL, LIE, REACH, STAND, clamp, during, ease, lerp, playing, pop, span } from './motion'
import { BLOOD, DARK, DECK, GOLD, bird, chicken, clash, glow, heavenly, ship, spire, waves } from './props'
import { bed, blanket } from './places'
import { DAY, DUSK, NIGHT, along, falling, fighting, still } from './theatre'

// Times are seconds into the recording 17-the-desert-rose

const SCALE = 1.42
const FLOOR = DECK * SCALE + 1 // the deck, above the water
const CREW = 0.8 // figures are a little smaller here, to fit on deck

function coop(ctx) {
  ink(ctx, (p) => {
    p.poly([[-25, 0], [-25, -4], [25, -4], [25, 0]])
    p.poly([[-27, -47], [-21, -57], [21, -57], [27, -47]])
    for (let i = 0; i < 6; i++) p.limb([-22 + i * 8.8, -3], [-22 + i * 8.8, -47], 1.1, 1.1)
    p.limb([-24, -26], [24, -26], 1.2, 1.2)
  }, { tone: WASH, gap: 1 })
}

function shroud(ctx) {
  ink(ctx, (p) => {
    p.soft([[-27, -1], [-29, -9], [-16, -13], [0, -11], [20, -10], [28, -6], [24, 0]])
    for (const x of [-14, 0, 13]) p.cut([[x, -11], [x + 1, -1]], 1, INK, 0.8)
  }, { tone: '#c9b48a', gap: 1 })
}

function table(ctx, wine) {
  ink(ctx, (p) => {
    p.limb([-15, -17], [-17, 0], 1.6, 1.6)
    p.limb([15, -17], [17, 0], 1.6, 1.6)
    p.poly([[-23, -17], [-23, -21], [23, -21], [23, -17]])
    p.poly([[-14, -20], [-16, -10], [-8, -13], [0, -9], [8, -13], [16, -10], [14, -21]])
    p.cut([[0, -22], [0, -27]], 2)
    p.poly([[-5, -35], [5, -35], [2.5, -26], [-2.5, -26]])
    if (wine > 0.05) p.cut([[-3.4, -34 + 5 * (1 - wine)], [3.4, -34 + 5 * (1 - wine)]], 2.4, BLOOD, 1)
  }, { gap: 1 })
}

// Something with red eyes, never seen clearly
function hunter(ctx, t) {
  ctx.fillStyle = INK
  ctx.beginPath()
  ctx.moveTo(-24, 0)
  ctx.bezierCurveTo(-22, -34, -20, -58, -9, -66)
  ctx.bezierCurveTo(-10, -84, 10, -84, 9, -66)
  ctx.bezierCurveTo(20, -58, 22, -34, 24 + Math.sin(t * 2) * 3, 0)
  ctx.fill()
  const blink = Math.sin(t * 1.3) > -0.93 ? 1 : 0
  for (const x of [-3.4, 3.4]) {
    glow(ctx, x, -72, 4.6, '194, 36, 23', 0.9 * blink)
    glow(ctx, x, -72, 1.8, '255, 200, 160', blink)
  }
}

export const desertRose = {
  length: 146.5,
  draw(s, t) {
    const night = Math.max(during(t, 67.5, 84.5, 3, 2.5), during(t, 100, 137, 4, 7))
    const ill = during(t, 25, 38.5, 2, 1)
    const port = ease(span(t, 136.4, 143))
    s.backlight(DAY, 0.3 * (1 - night), { radius: 390, strength: 0.95 * (1 - night) })
    if (night > 0) s.backlight(NIGHT, 0.66 * night, { radius: 360, strength: 0.86 * night })
    if (port > 0) s.backlight(DUSK, 0.2 * port, { radius: 380, strength: 0.6 * port })

    // Open water, whatever the map says is here
    for (const [i, z] of [-70, -48, -28, -10].entries()) s.add(0, z, (c) => waves(c, 300 - i * 6, t, i, 0.16 + i * 0.06 + 0.12 * night))
    for (const [i, z] of [14, 34, 56].entries()) s.add(0, z, (c) => waves(c, 280 - i * 22, t, i + 4, 0.62 - i * 0.16))

    // Sun and moon take turns
    s.add(-120, -80, (c) => heavenly(c, 158, 'sun', t), { up: Math.max(pop(t, 0.3, 66), pop(t, 85, 100)) })
    s.add(-120, -80, (c) => heavenly(c, 158, 'moon', t), { up: Math.max(pop(t, 67.5, 84), pop(t, 101, 136)) })
    if (night < 0.4) {
      for (let i = 0; i < 4; i++) {
        s.add(110 + Math.sin(t * 0.35 + i) * 46 + i * 12, -60, (c) => bird(c, t, i), {
          y: 150 + Math.cos(t * 0.5 + i * 2) * 14 + i * 8, alpha: (1 - night) * during(t, 0.5, 60 + i),
        })
      }
    }

    // Vel'zarath, with its lights lit
    for (const [i, [x, w, h]] of [[104, 26, 60], [130, 24, 84], [154, 28, 66], [180, 24, 98], [206, 30, 72], [234, 26, 88]].entries()) {
      s.add(x + (1 - port) * 40, -66 + (i % 2) * 6, (c) => spire(c, w, h, i + 3, 1), { up: pop(t, 137.4 + i * 0.35) })
    }

    // Everything aboard moves with the ship
    const heave = Math.sin(t * 1.25) * 2.4
    const roll = Math.sin(t * 0.9) * 0.02
    const drift = lerp(0, 26, port)
    const aboard = (x, draw, { y = 0, over = 0, ...rest } = {}) => s.add(drift + x, 0, draw, {
      ...rest, y: y + FLOOR + heave - x * roll, over: 2 + over,
    })
    s.add(drift, 0, (c) => {
      c.translate(0, -heave)
      c.rotate(roll)
      c.scale(SCALE, SCALE)
      ship(c, t, { lit: Math.max(night, port), furled: 0.75 * ease(span(t, 140, 145)) })
    })

    const crew = (look, keys, { acts = [], from = -9, to = 999, face, y = 0, over = 0, ...rest } = {}) => {
      const at = along(keys, t)
      s.actor(look, keys.map(([time, x]) => [time, x + drift, 0]), {
        acts, from, to, face, size: CREW, shadow: 0, y: y + FLOOR + heave - at.x * roll, over: 3 + over, ...rest,
      })
    }

    // Weeks of nothing, and then the chickens
    aboard(57, coop, { up: pop(t, -1, 135), over: 2 })
    const dead = [10.4, 11.3, 12.4]
    dead.forEach((when, i) => {
      aboard([48, 58, 67][i], (c) => chicken(c, t + i * 0.7, clamp((t - when) / 0.4)), { over: 1, y: 4, up: pop(t, -1, 15.5 + i * 0.2) })
      if (t > when && t < when + 1.6) {
        aboard([48, 58, 67][i], (c) => {
          c.fillStyle = INK
          const k = (t - when) / 1.6
          for (let f = 0; f < 6; f++) {
            c.globalAlpha = 1 - k
            c.beginPath()
            c.ellipse(Math.sin(f * 2.4) * (8 + 22 * k), -12 - 26 * k + f * 3 * k, 2.6, 1.1, f + t * 2, 0, 7)
            c.fill()
          }
        }, { over: 6 })
      }
    })

    // Pale faces, and one word going round
    crew(DECKHAND, [[0, 26]], { from: 14, to: 38.8, y: 10, over: 1, face: 1, acts: [[0, 99, still(LIE)]] })
    aboard(18, bed, { up: pop(t, 13.7, 38.8) })
    aboard(20, blanket, { up: pop(t, 14.2, 38.8), over: 6 })
    crew(NOBLE, [[0, -23]], { from: 18.6, to: 38.9, y: 10, over: 1, face: 1, acts: [[0, 99, still(LIE)]] })
    aboard(-32, bed, { up: pop(t, 18.3, 38.9) })
    aboard(-30, blanket, { up: pop(t, 18.8, 38.9), over: 6 })
    if (ill > 0) {
      aboard(-6, (c) => {
        for (let i = 0; i < 7; i++) {
          const k = (t * 0.22 + i / 7) % 1
          glow(c, Math.sin(i * 2.6 + t * 0.6) * 46, -14 - k * 54, 15, DARK, 0.5 * ill * Math.sin(k * Math.PI))
        }
      }, { over: 14 })
    }

    const marigold = [[0, -20], [24.6, -20], [25.8, -8], [30.6, -8], [32, 22], [38.8, 22], [40.4, -38], [66, -38], [69, -30], [84, -30], [86, -52], [113, -52], [115, -34]]
    crew(MARIGOLD, marigold, {
      to: 200, face: t < 24 ? 1 : t > 108 ? 1 : 0, over: 4,
      acts: [[25.9, 30.6, still(KNEEL)], [32.2, 38.4, still(KNEEL)], [74.6, 82, still(CAST)], [92.6, 96, still(BOWED)]],
    })
    crew(unarmed(ODD), [[0, 24], [13, 24], [14, 40], [39, 40], [40, 32], [66, 32], [72, -12], [73.4, 10], [84, 10], [86, 44], [113, 44], [115, 36]], {
      face: t < 13 ? 1 : t > 84 ? -1 : 0, to: 73.2, over: 2,
    })
    crew(ODD, [[72, -12], [74, 6], [84, 6], [86, 44]], { from: 72.6, to: 88, over: 2, face: 1, acts: [[74, 82.6, fighting(0.1, 1.3)]] })
    crew(unarmed(ODD), [[0, 44], [113, 44], [115, 34]], { from: 87.6, face: -1, over: 2 })
    crew(t < 13 || (t > 73 && t < 84) ? CHAMEL : unarmed(CHAMEL), [[0, 2], [13, 2], [14, -62], [39, -62], [41, -56], [72, -56], [74, -46], [85, -46], [87, -68], [113, -68], [115, -56]], {
      face: 1, over: 1, acts: [[1, 9, playing], [74.6, 82, still(GUARD)]],
    })

    // Samuel does not wait and see
    crew(unarmed(SAMUEL), [[0, -48], [13, -48], [14.4, -70], [39, -70]], { to: 39.6, face: 1 })
    crew({ ...SAMUEL, held: 'vial' }, [[39.4, -70], [42.4, -14], [47.5, 2], [54.2, 2], [56.2, 54]], {
      from: 39.3, to: 56.8, face: t > 52.4 && t < 54.4 ? -1 : 0, over: t > 55 ? 1 : 3,
      acts: [[42.6, 47.3, still({ ...REACH, lean: 18 })], [47.6, 52, still({ ...CAST, lean: 8, aF: 60, fF: 120 })], [52.4, 54.2, still(FEAR)]],
    })
    crew({ ...unarmed(SAMUEL), seed: 5 }, [[56.6, 57], [84, 57], [86, 62]], {
      from: 56.6, over: t < 71 ? 1 : 3, face: -1,
      acts: [[56.6, 60, still(REACH)], [60, 71, (now) => (now < 62.4 ? still(FEAR)(now, 1) : { ...BOWED, lean: 30 + Math.sin(now) * 2 })]],
    })
    // The captain, and two who take the key
    crew(CAPTAIN, [[49.6, -108], [52.6, -30], [57, 14], [66, 14], [68.4, -100]], {
      from: 49.4, to: 69, over: 5, acts: [[52.6, 54.6, still({ ...REACH, w: 92 })], [57.4, 60, still({ ...REACH, w: 92 })]],
    })
    SAILORS.forEach((look, i) => {
      crew(look, [[50 + i * 0.5, -112], [53.4 + i * 0.5, -44 + i * 16], [57.6, 22 + i * 12], [60.8, 34 + i * 7], [64.5, 34 + i * 7], [68 + i * 0.4, -96]], {
        from: 49.8 + i * 0.3, to: 69, over: 4 + i, acts: [[60.8, 63.4, (now) => ({ ...REACH, aF: 78 + Math.sin(now * 9 + i) * 14 })]],
      })
    })
    if (t > 62.6 && t < 66.4) {
      aboard(lerp(50, 38, ease(span(t, 62.6, 64))), (c) => {
        glow(c, 0, 0, 18, GOLD, 0.8)
        ink(c, (p) => {
          p.dot([0, -4], 3.6)
          p.limb([0, 0], [0, 9], 1.2, 1.2)
          p.cut([[0, 8], [4, 8]], 2)
        }, { gap: 1 })
      }, { y: 40 + 12 * ease(span(t, 62.6, 64)), over: 20, alpha: during(t, 62.6, 66.4, 0.3, 0.6) })
    }

    // The night Rellan came back
    crew(SAILORS[0], [[69, -6], [76, -6]], { from: 69.4, to: 85, over: 1, face: 1, acts: [[78.6, 99, falling(FEAR, 78.8, 0.5)]] })
    const leap = span(t, 78, 78.8)
    crew(FERAL, [[70.8, 104], [74.4, 40], [78, 40], [78.8, 12], [79.6, 22], [83, 22]], {
      from: 70.6, to: 91.8, face: -1, over: 5, y: Math.sin(leap * Math.PI) * 26,
      acts: [
        [74, 78, still({ ...STAND, lean: 26, head: -20, aF: 60, fF: 100, aB: 40, fB: 90 })],
        [78, 82.4, (now) => ({ ...STAND, lean: 24, tF: 40, tB: -30, sB: -44, aF: 100 + Math.sin(now * 13) * 40, fF: 110 + Math.sin(now * 13) * 30, aB: 90 - Math.sin(now * 13) * 40, fB: 100 })],
        [82.4, 99, falling(FEAR, 82.5, 0.6)],
      ],
    })
    if (t > 79.4 && t < 82.4) aboard(16, (c) => clash(c, 0, -30, ((t / 1.3 + 0.04) % 1) * 3 - 0.95), { over: 20 })
    if (t > 82.3 && t < 84) aboard(20, (c) => glow(c, 0, -26, 46, '255, 240, 200', during(t, 82.3, 84, 0.2, 1.2)), { over: 20 })

    // In the morning, and the morning after
    ;[[93, -14], [95.6, 20]].forEach(([when, x]) => {
      const over = ease(span(t, when + 4.2, when + 6))
      aboard(x, shroud, { up: pop(t, when), y: lerp(0, -FLOOR - 26, over ** 2), over: 6 + over * 20, alpha: 1 - span(t, when + 5.4, when + 6) })
    })

    // Not the one they found, but the one who left him there to be found
    aboard(-86, (c) => hunter(c, t), { y: 25, alpha: during(t, 97.6, 116, 2, 1.6) })
    aboard(12, (c) => table(c, 1 - ease(span(t, 122.6, 124.4))), { up: pop(t, 115.6, 131.6), over: 3 })
    if (t > 115.6 && t < 131.4) aboard(12, (c) => glow(c, 0, -30, 24, '142, 28, 20', 0.3 + 0.12 * Math.sin(t * 3)), { over: 2 })
    aboard(lerp(-96, 2, ease(span(t, 119, 122.4))), (c) => hunter(c, t), { alpha: during(t, 118.6, 127.6, 1.4, 2) * 0.94, over: 1 })
    // What you let in has a way of staying
    aboard(-86, (c) => hunter(c, t), { y: 25, alpha: during(t, 128.6, 137, 2, 1.4) * 0.8 })
    return { ash: ease(span(t, 136.6, 142)) }
  },
}
