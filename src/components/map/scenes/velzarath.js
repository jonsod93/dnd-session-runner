import { CHAMEL, FOREMAN, KESTRELL, LOVER, MARIGOLD, MORINES, ODD_LATER as ODD, SAMUEL, SCOUT, SHIPPER, VAMPIRES, WORKER, unarmed } from './cast'
import { INK, LIGHT, ink } from './figures'
import { BOWED, CAST, FEAR, KNEEL, LIE, REACH, STAND, blend, clamp, during, ease, hash, lerp, pop, span } from './motion'
import { BLOOD, DARK, GOLD, clash, crates, glow, heavenly, moth, ship, smoke, spire, warehouse, waves } from './props'
import { DAY, DUSK, NIGHT, falling, fighting, still } from './theatre'

// Times are seconds into the recording 18-velzarath

const CITY = [
  [-206, -72, 34, 74], [-168, -84, 28, 112], [-132, -70, 36, 80], [-92, -88, 28, 126], [-54, -78, 34, 88], [-14, -92, 30, 138],
  [28, -80, 36, 92], [70, -90, 28, 120], [108, -74, 36, 84], [148, -86, 28, 110], [188, -72, 36, 78],
]

const MOTHS = Array.from({ length: 130 }, (_, i) => {
  // Where each one ends up in the shape of a little girl: a dress, two arms, hair
  const k = hash(i + 7)
  const wide = lerp(2.5, 11, k) * (hash(i + 31) * 2 - 1)
  const head = i % 5 === 0
  const a = hash(i + 63) * Math.PI * 2
  return {
    x: head ? Math.cos(a) * 5 : wide,
    y: head ? 32 + Math.sin(a) * 5 : lerp(28, 2, k),
    size: 3 + hash(i + 11) * 3, seed: i, phase: hash(i + 97) * 7,
  }
})

function sign(ctx) {
  ink(ctx, (p) => {
    p.limb([-20, 0], [-20, -72], 1.8, 1.6)
    p.limb([-22, -68], [8, -68], 1.4, 1.2)
    p.poly([[-14, -62], [10, -62], [10, -38], [-14, -38]])
    // An anchor and a drop of ink
    p.carve('M-6,-58 L-6,-43 M-10,-55 L-2,-55 M-12,-47 Q-6,-40 0,-47', 1.3, LIGHT, 0.85)
    p.carve('M5,-55 Q1.6,-48 5,-47 Q8.4,-48 5,-55 Z', 1.2, LIGHT, 0.85)
  })
}

// The moths, on their way from everywhere into one shape, and out again
function drawMoths(ctx, t, gather, scatter, alpha) {
  const before = ctx.globalAlpha
  ctx.globalAlpha = before * alpha
  for (const m of MOTHS) {
    const own = clamp(gather * 1.5 - hash(m.seed + 5) * 0.5)
    const k = ease(own)
    const angle = t * (0.5 + hash(m.seed) * 0.5) + m.phase
    const reach = 60 + hash(m.seed + 3) * 150
    const wildX = Math.cos(angle) * reach
    const wildY = 56 + Math.sin(angle * 1.7) * 42 + hash(m.seed + 9) * 30
    const swirl = Math.sin(own * Math.PI) * 26
    let x = lerp(wildX, m.x, k) + Math.cos(t * 3 + m.phase) * (swirl + 1)
    let y = lerp(wildY, m.y, k) + Math.sin(t * 3.4 + m.phase) * (swirl * 0.6 + 1)
    if (scatter > 0) {
      const away = scatter ** 0.7 * (90 + hash(m.seed + 3) * 230)
      x = m.x + Math.cos(m.phase) * away
      y = m.y + Math.abs(Math.sin(m.phase * 1.3)) * away * 0.8 + scatter * 40
    }
    moth(ctx, x, -y, m.size, t * 11 + m.phase, m.seed % 4 ? BLOOD : '#5a120d')
  }
  ctx.globalAlpha = before
}

export const velzarath = {
  length: 153,
  portraits: { 'Kestrell - The Wraith in Red': 101.6 },
  draw(s, t) {
    const day = during(t, 48.8, 63.4, 2, 2)
    const night = ease(span(t, 63.4, 67)) * (1 - 0.35 * ease(span(t, 141, 145)))
    const dread = during(t, 91, 137.6, 5, 2)
    const inside = t > 67.2 && t < 141.6
    const grey = Math.max(0, 1 - day - night)
    if (grey > 0.01) s.backlight(DUSK, 0.42 * grey, { strength: 0.9 * grey, radius: 360 })
    if (day > 0) s.backlight(DAY, 0.26 * day, { strength: 0.95 * day, radius: 360 })
    if (night > 0) s.backlight(NIGHT, 0.66 * night + 0.1 * dread, { strength: 0.9 * night, radius: 330 - 70 * dread })

    // The land of the enemy, with paperwork
    CITY.forEach(([x, z, w, h], i) => {
      s.add(x, z, (c) => {
        spire(c, w, h * 0.8, i, t < 48 || t > 63 ? 1 : 0)
        if (i % 3 === 1) smoke(c, 0, -h * 0.8 - 36, t, i, { alpha: 0.4, rise: 90, size: 18 })
      }, { up: pop(t, 0.2 + Math.abs(i - 5) * 0.16, inside ? 67.2 + i * 0.03 : Infinity) || pop(t, 141.4 + i * 0.04) })
    })
    s.add(120, -72, (c) => heavenly(c, 150, 'sun', t), { up: pop(t, 49, 64) })
    s.add(-112, -72, (c) => heavenly(c, 158, 'moon', t), { up: pop(t, 65, 141) })

    // The Anchor and Ink
    s.add(96, -14, sign, { up: pop(t, 8.4, 32.6) })
    s.actor(t > 18.4 ? unarmed(SHIPPER) : SHIPPER, [[8.6, 66, 6]], {
      from: 8.8, to: 32.8, face: -1,
      acts: [[14.8, 18.8, still(REACH)], [18.8, 23.4, (now) => ({ ...REACH, aF: 60 + Math.sin(now * 3) * 20, fF: 110 + Math.sin(now * 3) * 25 })], [27.4, 30, still({ ...REACH, aF: 96 })]],
    })
    // The one who was sent before them
    s.actor(SCOUT, [[27.6, 40, 34], [32.4, 230, 26]], { from: 27.4, to: 32.6, alpha: 0.75 })

    // Harborcoil Storage: everything goes in, nothing comes out
    s.add(96, -46, (c) => warehouse(c, 176, 78), { up: pop(t, 33.4, 50) })
    if (t > 34.6 && t < 49.6) {
      for (let i = 0; i < 4; i++) {
        const k = ((t - 34.6) / 7.6 + i / 4) % 1
        s.actor({ ...WORKER, seed: 48 + i }, [[0, -190, 6], [1, 92, -34]].map(([at, x, z]) => [t - k * 7.6 + at * 7.6, x, z]), {
          from: 34.8, to: 49.4, alpha: 1 - span(k, 0.93, 1),
        })
      }
    }
    s.actor(FOREMAN, [[0, 150, 14]], { from: 36.4, to: 49.6, face: -1, acts: [[42.4, 46.4, (now) => ({ ...REACH, aF: 70 + Math.sin(now * 4) * 18 })]] })

    // A temple, and another true history
    s.add(66, -44, (c) => ink(c, (p) => {
      p.poly([[-66, 0], [-66, -8], [66, -8], [66, 0]])
      for (const x of [-52, -26, 0, 26, 52]) p.poly([[x - 6, -8], [x - 5, -74], [x + 5, -74], [x + 6, -8]])
      p.poly([[-68, -74], [0, -116], [68, -74]])
      p.dot([0, -88], 7)
      p.dot([0, -88], 3)
    }), { up: pop(t, 50.2, 64) })

    // Inside, at night
    const back = 141.2
    for (const [i, [x, z]] of [[-150, -46], [-108, -58], [-60, -66], [66, -66], [112, -58], [154, -46]].entries()) {
      s.add(x, z, (c) => crates(c, i), { up: pop(t, 67.4 + i * 0.06, back), size: 1.25 })
    }
    s.add(0, -70, (c) => warehouse(c, 150, 88, 1), { up: pop(t, 67.4, back) })
    s.add(0, -30, (c) => {
      const swing = Math.sin(t * 1.4) * 0.1
      c.translate(0, -170)
      c.rotate(swing)
      c.strokeStyle = INK
      c.lineWidth = 1.4
      c.beginPath()
      c.moveTo(0, -60)
      c.lineTo(0, 50)
      c.stroke()
      glow(c, 0, 58, 50, GOLD, 0.75 - 0.4 * dread)
      ink(c, (p) => {
        p.poly([[-4.5, 50], [0, 45], [4.5, 50], [5.5, 62], [-5.5, 62]])
        p.cut([[0, 52], [0, 60]], 5, '#ffe3a0', 0.95)
      }, { gap: 0 })
    }, { up: pop(t, 67.8, back) })

    // The party, through it all
    const armed = t > 66 && t < 100
    const keys = [
      [ODD, [[0.4, -230, 18], [7, -56, 20], [28.6, -56, 20], [33.4, -56, 34], [50, -56, 34], [52, -30, 34], [63.6, -30, 34], [64.4, -30, 34], [66.8, -40, 26], [73, -40, 26], [74, -30, 24], [89, -34, 24], [96, -70, 26], [141, -70, 26], [143.6, -20, 26]]],
      [SAMUEL, [[0.6, -250, -4], [7.4, -88, 0], [33.4, -92, 14], [50, -92, 14], [52, -66, 14], [64.4, -66, 14], [66.8, -72, 4], [89, -72, 4], [96, -102, 6], [141, -102, 6], [143.6, -50, 10]]],
      [MARIGOLD, [[0.8, -270, 30], [7.4, -20, 32], [14.8, -20, 32], [16, 32, 12], [20, 32, 12], [23, -20, 34], [33.4, -26, 44], [50, -26, 44], [52, 2, 42], [64.4, 2, 42], [66.8, -10, 40], [89, -14, 42], [96, -52, 46], [141, -52, 46], [143.6, 12, 34]]],
      [CHAMEL, [[1, -290, 8], [7.8, -118, 20], [33.4, -124, 32], [50, -124, 32], [52, -98, 34], [64.4, -98, 34], [66.8, -100, 28], [73, -100, 28], [74.4, 26, 38], [89, 26, 40], [96, -120, 32], [141, -120, 32], [143.8, -82, 28]]],
    ]
    keys.forEach(([look, path], i) => {
      const caster = i === 1 || i === 2
      s.actor(armed ? look : unarmed(look), path, {
        from: 0.3 + i * 0.12, face: t > 89 && t < 96.4 ? 1 : t > 73.6 && t < 89 ? (i === 1 ? -1 : 1) : t > 7.8 && t < 141 ? (i === 2 && t > 20 && t < 23 ? 0 : 1) : 0,
        acts: [
          ...(i === 2 ? [[16.2, 18.8, still(REACH)]] : []),
          [73.4, 88.4, caster ? still(CAST) : fighting(i, 1.4)],
          [88.6, 103, still(FEAR)],
          [105.6, 112.6, still(FEAR)],
          [130, 137.4, still({ ...STAND, lean: 8, head: 16 })],
        ],
      })
    })

    // Waiting in the dark
    s.actor(SCOUT, [[0, 58, -26]], { from: 68, to: 96, face: -1, acts: [[60, 97, still({ ...BOWED, bound: true })]] })
    s.actor(VAMPIRES[0], [[70.6, 8, -52], [73.4, 4, 24], [88, 4, 24], [94, 150, 10]], { from: 70.4, to: 97, face: t < 88 ? -1 : 1, acts: [[73.4, 87.8, fighting(0.6, 1.4)]] })
    s.actor(VAMPIRES[1], [[71, -150, -30], [73.6, -108, 4], [88, -108, 4], [94, -210, -8]], { from: 70.8, to: 95, face: t < 88 ? 1 : -1, acts: [[73.6, 87.8, fighting(0.2, 1.4)]] })
    if (t > 73.8 && t < 87.6) {
      s.add(-12, 25, (c) => clash(c, 0, -34, ((t / 1.4) % 1) * 3 - 0.95), { over: 20 })
      const k = (t % 1.1) / 1.1
      s.add(lerp(-82, -104, k), 5, (c) => glow(c, 0, -40, 11, DARK, Math.sin(k * Math.PI), 0.6), { over: 20 })
    }

    // A familiar monster, and the one he loves
    const slain = 107.4
    const dust = ease(span(t, 110.2, 113.4))
    s.actor(MORINES, [[75.4, 210, 10], [80.6, 74, 8], [89, 74, 8], [96, 84, 6]], {
      from: 75.2, face: -1, alpha: 1 - dust,
      acts: [[81, 89, still({ ...STAND, aF: 30, fF: 70, aB: 24, fB: 66, head: -6 })], [91, slain, still(FEAR)], [slain, 999, falling(FEAR, slain, 0.5)]],
    })
    if (dust > 0 && dust < 1) {
      s.add(96, 6, (c) => {
        c.fillStyle = INK
        for (let i = 0; i < 60; i++) {
          c.globalAlpha = Math.sin(clamp(dust * 1.3 - hash(i) * 0.3) * Math.PI)
          c.fillRect((hash(i + 5) - 0.3) * 54 + dust * 22, -hash(i + 8) * 14 - dust * 70 * hash(i + 21), 2.4, 2.4)
        }
      }, { over: 10 })
    }
    s.actor(LOVER, [[77, 240, 26], [82, 108, 26], [89, 108, 26], [96, 112, 24]], {
      from: 76.8, to: 141.4, face: -1,
      acts: [
        [91, slain + 0.5, still(FEAR)], [slain + 0.5, 113.4, falling(FEAR, slain + 0.5, 0.5)],
        [113.4, 141.5, (now) => blend(LIE, { ...KNEEL, lean: 40 + Math.sin(now * 1.5) * 4, head: -10, tF: 70, sF: -80, tB: 60, sB: -86, aF: 40, fF: 20 }, ease(span(now, 113.4, 116)))],
      ],
    })
    // Two strokes, too quick to see her move
    for (const [when, x, z] of [[slain - 0.1, 80, 9], [slain + 0.4, 110, 27]]) {
      const k = span(t, when, when + 0.7)
      if (k > 0 && k < 1) {
        s.add(x, z, (c) => {
          c.strokeStyle = `rgba(142, 28, 20, ${1 - k})`
          c.lineCap = 'round'
          c.lineWidth = 7 * (1 - k) + 1
          c.beginPath()
          c.moveTo(-46, -24)
          c.quadraticCurveTo(0, -2, 46, -20)
          c.stroke()
          glow(c, 0, -14, 44, '142, 28, 20', 0.6 * (1 - k))
        }, { over: 40 })
      }
    }

    // The red moths, one or two of them all along
    const swarm = span(t, 88.8, 92)
    const formed = span(t, 94.6, 100.8)
    const scatter = span(t, 135, 140.5)
    const few = Math.max(during(t, 24, 88.8, 3, 0.5), during(t, 101.4, 135, 2, 0.4))
    if (few > 0) {
      for (let i = 0; i < 4; i++) {
        const a = t * 0.55 + i * 1.8
        s.add(Math.cos(a) * 96 + 10, 10, (c) => moth(c, 0, 0, 4.4, t * 11 + i * 2), { y: 66 + Math.sin(a * 2.3) * 30, over: 60, alpha: few })
      }
    }
    if (swarm > 0 && scatter < 1) {
      s.add(20, 26, (c) => drawMoths(c, t, formed, scatter, swarm * (1 - span(t, 100.8, 102.4) * (scatter > 0 ? 0 : 1)) * (1 - ease(scatter))), { over: 30 })
    }
    const here = ease(span(t, 99.8, 101.8)) * (1 - ease(span(t, 134.9, 135.7)))
    if (here > 0) {
      s.actor(KESTRELL, [[0, 20, 26]], {
        face: t > 104.8 && t < 128 ? 1 : -1, alpha: here, size: 1.12,
        acts: [
          [106.8, 108.8, still({ ...REACH, aF: 96, fF: 104 })],
          [118.6, 123, still({ ...REACH, aF: 60, fF: 92, head: 10 })],
          [131.4, 134.4, still({ ...STAND, lean: 18, head: 16, tF: 26, sF: -8, tB: -26, sB: -40, aF: 52, fF: 70, aB: -46, fB: -60 })],
        ],
      })
    }

    // On to the capital
    s.add(150, 4, (c) => {
      c.scale(0.86, 0.86)
      c.translate(0, Math.sin(t * 1.3) * 2)
      ship(c, t, { lit: 1, furled: 0.7 * (1 - span(t, 145, 148)) })
    }, { up: pop(t, 142.4) })
    s.add(150, 14, (c) => waves(c, 140, t, 2, 0.6), { up: pop(t, 142.2) })
    s.add(150, 28, (c) => waves(c, 126, t, 4, 0.4), { up: pop(t, 142.3) })

    return { shake: 4 * during(t, slain - 0.1, slain + 1.4, 0.05, 1.2) }
  },
}
