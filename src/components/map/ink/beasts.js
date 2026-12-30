import { INK, drawHead } from '../scenes/figures'
import { PARTY } from '../scenes/cast'
import { fern, fur, limb, shape, soften, spline, tree } from './art'
import { hash } from './hash'

// Animals and things, drawn for a whole screen. In the units of the flat scenes, with the
// ground at 0,0 and facing right.

const lerp = (a, b, k) => a + (b - a) * k
const cut = (c, make, alpha = 1) => { const before = c.globalAlpha; c.globalCompositeOperation = 'destination-out'; c.globalAlpha = alpha; make(); c.globalAlpha = before; c.globalCompositeOperation = 'source-over' }
const line = (c, points) => { c.beginPath(); points.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke() }
const coat = (c, points, how) => { const o = spline(points, { closed: true }); shape(c, o); fur(c, o, how) }
const eye = (c, x, y, r) => cut(c, () => { c.beginPath(); c.ellipse(x, y, r, r * 0.62, 0.3, 0, 7); c.fill() }, 0.95)

// A cat that sits, and has done so for a very long time
export function cat(c, t) {
  c.fillStyle = c.strokeStyle = INK
  c.lineCap = 'round'
  const flick = Math.sin(t * 1.7)
  const tail = spline([[-8, -2], [-14, -0.6], [-19.6, -3], [-21.6, -9], [-19 + flick * 0.6, -14.6], [-20.6 + flick * 2, -19.4], [-18.6 + flick * 2.6, -22.6]], { fine: 8 })
  limb(c, tail, (k) => 1.75 - 0.5 * k - 0.6 * Math.max(0, k - 0.85) * 6)
  fur(c, [...tail, ...[...tail].reverse().map(([x, y]) => [x + 0.02, y + 0.02])], { long: 1.7, every: 0.55, lean: 1, seed: 3 })
  // Its back is a little too bony
  coat(c, [[9.4, 0.2], [10.4, -0.8], [9.4, -2.2], [6.8, -2.6], [6.2, -7], [7, -11.4], [8.3, -15], [8, -18.4], [4.4, -21.6], [0.6, -20.6], [-3, -16.6], [-6.8, -11.6], [-9.8, -6.4], [-10.6, -2.4], [-8.4, 0.3], [0, 0.4]], { long: (k, x, y) => (y > -1.4 ? 0.2 : x > 5 && y < -9 ? 1.5 : 1.15), every: 0.5, lean: 1.2, droop: 0.5, seed: 5 })
  for (let i = 0; i < 6; i++) { const k = i / 5; shape(c, [[lerp(-0.4, -8.6, k) - 0.8, lerp(-18.8, -8, k) + 0.7], [lerp(-0.4, -8.6, k) - 1.5, lerp(-18.8, -8, k) - 1], [lerp(-0.4, -8.6, k) + 0.6, lerp(-18.8, -8, k) - 0.8]]) }
  // The head, with ears that listen in two directions
  const turn = 0.05 * Math.sin(t * 0.6)
  c.save(); c.translate(6, -20); c.rotate(turn); c.translate(-6, 20)
  coat(c, [[1.2, -20], [0.8, -24], [3, -27.4], [6.4, -28.4], [9.4, -27.2], [11, -24.8], [13.1, -23.3], [13.3, -22.2], [12.2, -20.9], [10.2, -19.4], [6.6, -18.2], [3, -18.2]], { long: (k, x, y) => (x > 9.6 ? 0.25 : y > -21 ? 2 : 0.7), every: 0.5, lean: 1.1, droop: 0.4, seed: 8 })
  shape(c, spline([[1, -25.4], [0.8, -29.4], [1.7, -33.4], [4, -30.4], [5.4, -27.4]], { fine: 5 }))
  const ear = 0.12 * Math.max(0, Math.sin(t * 2.3)) ** 6
  shape(c, [[6, -27.6], [7.2 - ear * 9, -31], [9 - ear * 9, -34], [10 - ear * 4, -30], [10.1, -26.4]])
  c.lineWidth = 0.16
  for (const [y, d] of [[-22, -1.4], [-21.7, 0.2], [-21.4, 1.8]]) { line(c, spline([[12.4, y], [15.4, y + d * 0.5 - 0.3], [18.8, y + d + 0.4]])); line(c, spline([[11.6, y], [9.4, y + d * 0.6 + 0.6], [5.4, y + d + 1.4]])) }
  eye(c, 9.7, -24, 1.05)
  c.beginPath(); c.ellipse(9.9, -24, 0.2, 0.62, 0, 0, 7); c.fill()
  c.restore()
  cut(c, () => { c.lineWidth = 0.42; for (let i = 0; i < 4; i++) line(c, spline([[-1.6 - i * 1.5, -15 + i * 2.2], [1 - i * 1, -12.8 + i * 2.2], [1.6 - i * 0.7, -9.6 + i * 1.9]])); c.lineWidth = 0.3; line(c, spline([[-8, -1], [-6.6, -5], [-2.6, -7], [1, -5], [1.8, -1]])); line(c, [[8.4, -0.2], [8.7, -1.6]]); line(c, [[7.2, -0.2], [7.4, -1.6]]) }, 0.6)
}

// A troll asleep, more of a hill than anything
export function troll(c, t) {
  c.fillStyle = c.strokeStyle = '#1d130b'
  c.lineCap = 'round'
  const b = Math.sin(t * 1.1) * 1.5
  // Legs and the far arm
  limb(c, spline([[-34, -9], [-48, -13], [-58, -6], [-66, -3]]), (k) => 8 - 4 * k)
  coat(c, [[-62, 1], [-70, 0], [-73, -4], [-70, -8.4], [-66, -7.6], [-60, -5]], { long: 1, every: 0.8 })
  for (let i = 0; i < 4; i++) shape(c, spline([[-70 + i * 1.6, -7 + i * 0.4], [-73 + i, -9.4 + i], [-74.4 + i * 0.6, -7 + i * 1.7], [-70, -4 + i]]))
  coat(c, [[-50, 2], [-55, -10], [-47, -25], [-32, -34 - b * 0.6], [-14, -38 - b], [4, -35 - b], [17, -27], [25, -16], [26, -4], [22, 2]], { long: (k, x, y) => (y > -3 ? 1 : 5.6), every: 0.7, lean: 0.9, droop: 0.45, seed: 11 })
  // Things that have grown on its back
  for (const [x, y, s] of [[-28, -36, 1], [-24, -38, 0.7], [-6, -38, 1.1], [-40, -31, 0.8]]) { const yy = y - b * 0.8; limb(c, [[x, yy + 3], [x + 0.4, yy - 4 * s]], () => 0.9 * s); shape(c, spline([[x - 4 * s, yy - 4 * s], [x - 3 * s, yy - 6.4 * s], [x + 0.4, yy - 7.8 * s], [x + 3.8 * s, yy - 6.4 * s], [x + 4.6 * s, yy - 4 * s], [x + 0.4, yy - 4.7 * s]], { closed: true })) }
  for (const x of [-18, -33, 6]) fern(c, x, -35 - b * 0.8 + Math.abs(x + 12) * 0.12, x * 0.02, 8, { seed: x + 40 })
  // Its head on its fist
  coat(c, [[16, -2], [15, -14], [20, -23], [28, -27], [37, -26], [43, -21.4], [44, -17], [43, -12], [45, -6], [41, 0], [30, 2]], { long: (k, x, y) => (x < 30 && y < -4 ? 3.8 : x > 38 ? 0.3 : 1.6), every: 0.7, lean: 1, seed: 15 })
  shape(c, spline([[42, -17.6], [48, -18], [54, -14.4], [56.4, -9.6], [53, -6.6], [49, -7.4], [45, -8], [42, -9]], { closed: true }))
  shape(c, spline([[42.6, -7.6], [47.6, -6.6], [49, -4.6], [46, -2.6], [47.6, -0.4], [43, 1.6], [39, 0]], { closed: true }))
  // Tusks, a long torn ear, horns
  shape(c, spline([[46, -3.4], [48.6, -7], [48, -13.4], [50.4, -7.4], [48.6, -2.6]], { closed: true }))
  shape(c, spline([[27, -20], [17, -27], [5, -34], [9, -27], [6.6, -26.4], [11, -22], [10, -20.6], [17, -16.6], [24, -14]], { closed: true, fine: 5 }))
  for (const [x, s] of [[31, 1], [36, 0.8]]) limb(c, spline([[x, -24], [x - 2 * s, -32 * s - 1], [x - 9 * s, -38 * s], [x - 16 * s, -38 * s]]), (k) => 2.7 * s * (1 - k) + 0.2 + 0.25 * Math.sin(k * 30))
  limb(c, spline([[14, -8], [24, -4], [34, -1.4], [44, 0.4]]), (k) => 5.6 - 1.8 * k)
  for (let i = 0; i < 4; i++) limb(c, spline([[43, -0.6 + i * 0.5], [49 + i * 0.6, -2.6 + i * 1.4], [53 - i * 0.6, 0.4 + i * 0.6]]), (k) => 1.7 * (1 - k * 0.8))
  cut(c, () => { c.lineWidth = 0.5; line(c, spline([[37, -16.6], [39.6, -15.2], [42, -15.8]])); line(c, spline([[36, -18.8], [39.6, -18.6], [42, -19.4]])); line(c, spline([[52.4, -8.6], [54, -10], [53.4, -11.4]])); for (let i = 0; i < 16; i++) { const x = -44 + i * 3.9; const y = -14 - 9 * Math.sin((i / 15) * Math.PI) - b * 0.6 - 6 * hash(i); line(c, spline([[x, y], [x - 2, y + 4], [x - 1.4, y + 8]])) } }, 0.4)
  // It snores
  const k = (t * 0.16) % 1
  c.globalAlpha = 0.5 * Math.sin(Math.PI * k); c.lineWidth = 0.7
  line(c, spline([[57, -10], [61, -13 - k * 5], [59.4, -17 - k * 8], [64, -20 - k * 12]])); c.globalAlpha = 1
}

// Lion, goat and dragon on one body, up among the rafters. awake: 0 to 1
export function chimera(c, t, awake) {
  c.fillStyle = c.strokeStyle = INK
  c.lineCap = 'round'
  const breath = Math.sin(t * 1.2)
  shape(c, [[-152, -3], [-90, -5.4], [-20, -4], [60, -6], [152, -5], [151, 3.4], [80, 4.6], [0, 3.4], [-90, 5.4], [-152, 4]])
  const wing = 0.5 + 0.5 * awake
  // Wings of skin over long fingers, too large for the roof
  for (const side of [-1, 1]) {
    const at = ([x, y]) => [14 + side * x, y * wing - 24 * (1 - wing)]
    const bones = [[[6, -30], [24, -62], [44, -77]], [[44, -77], [74, -74], [97, -45]], [[44, -77], [62, -56], [69, -22]], [[44, -77], [46, -48], [45, -10]]]
    shape(c, spline([[6, -34], [24, -64], [44, -78], [72, -74], [98, -44], [80, -50], [70, -20], [58, -42], [45, -8], [32, -34], [14, -16]].map(at), { fine: 5 }))
    for (const b of bones) limb(c, spline(b.map(at), { fine: 8 }), (k) => 1.9 - 1.3 * k)
    shape(c, [at([42, -75]), at([46, -90]), at([49, -75])])
    cut(c, () => { c.lineWidth = 0.4; for (const b of bones.slice(1)) line(c, spline(b.map(([x, y]) => at([x - 1.8, y + 2])))); for (let i = 0; i < 6; i++) { const [x, y] = at([48 + i * 5, -44 + i * 1.6]); c.beginPath(); c.ellipse(x, y, 0.9 + hash(i), 0.6 + hash(i * 3) * 1.4, i, 0, 7); c.fill() } }, 0.55)
  }
  // Tail with a barb
  const lash = Math.sin(t * 1.7) * 5
  const tail = spline([[42, -16], [64, -12], [80, 6], [76, 28 + lash], [87, 42 + lash], [96, 34 + lash]], { fine: 9 })
  limb(c, tail, (k) => 4.6 * (1 - k) + 0.7 + 0.3 * Math.sin(k * 50))
  shape(c, spline([[94, 39 + lash], [90, 30 + lash], [99, 22 + lash], [101, 33 + lash], [106, 40 + lash], [97, 38 + lash]], { closed: true, fine: 4 }))
  // The body on its beam
  coat(c, [[-42, -3], [-45, -16], [-38, -29], [-20, -38 - breath * 1.6], [2, -36 - breath], [20, -38 - breath * 1.6], [40, -30], [50, -16], [48, -3], [0, 0]], { long: (k, x, y) => (y > -8 ? 1 : x < 6 ? 4.2 : 1.6), every: 0.8, lean: 1, droop: 0.5, seed: 21 })
  for (const [x, w] of [[-35, 5.2], [-21, 5], [22, 5], [35, 5.8]]) {
    coat(c, [[x - w, -15], [x - w * 0.9, -4], [x - w - 1.4, 2.4], [x + w * 0.9, 2.8], [x + w, -4], [x + w, -15]], { long: 1.1, every: 0.8 })
    for (const d of [-3.4, -0.4, 2.8]) shape(c, spline([[x + d - 1, 1.4], [x + d - 1.8, 5.6], [x + d - 2.6 + Math.sign(d) * 0.4, 10.4], [x + d + 0.8, 6], [x + d + 1.4, 1.4]], { closed: true, fine: 4 }))
  }
  // [root, how far out, how far down], and a sway of its own
  const heads = [[[-28, -20], [-66, 10 + 14 * awake]], [[-8, -28], [-22, 4 + 34 * awake]], [[18, -26], [36, 6 + 24 * awake]]]
    .map(([root, [x, y]], n) => [root, [x + Math.sin(t * 0.9 + n * 2) * 4, y + Math.sin(t * 1.3 + n) * 2.4]])
  const neck = ([root, to], wide) => { const n = spline([root, [(root[0] + to[0]) / 2 - 5, lerp(root[1], to[1], 0.3)], [lerp(root[0], to[0], 0.86), lerp(root[1], to[1], 0.72)], to], { fine: 8 }); limb(c, n, (k) => wide * (1 - 0.3 * k)); return n }
  const K = 1.45
  const on = ([x, y], points) => points.map(([a, b]) => [x + a * K, y + b * K])

  // The goat hangs in the middle
  neck(heads[1], 7.4)
  let at = heads[1][1]
  for (const s of [3.4, 0]) limb(c, spline(on(at, [[s - 1, -6], [s + 2, -20], [s + 13, -27], [s + 22, -20], [s + 21, -11]]), { fine: 9 }), (k) => 3.1 * (1 - k) + 0.3 + 0.5 * Math.sin(k * 44) * (1 - k))
  coat(c, on(at, [[8, -8], [3, -10.4], [-2.4, -9], [-6.4, -3], [-9.6, 3], [-12.8, 8.6], [-13.4, 12.4], [-11, 15.2], [-7.4, 15.4], [-4.6, 12.6], [0.4, 9.6], [6, 6], [9.4, 0]]), { long: (k, x) => (x < at[0] - 9 ? 0.3 : 1.6), every: 0.7, lean: 0.8, seed: 31 })
  coat(c, on(at, [[-8.6, 14], [-10.4, 19], [-10, 26], [-7, 20], [-4.6, 13.4]]), { long: 1.6, every: 0.6, lean: 1.2 })
  shape(c, spline(on(at, [[4, -5], [11, -5.4], [18, -1.4], [12, 1], [5, 1.4]]), { closed: true, fine: 5 }))
  cut(c, () => { c.lineWidth = 0.5; line(c, on(at, [[-12.6, 11.4], [-9, 12], [-6, 10.4]])); c.beginPath(); c.ellipse(...on(at, [[-12, 9.4]])[0], 0.7, 0.5, 0, 0, 7); c.fill() }, 0.7)
  cut(c, () => { const [x, y] = on(at, [[-3.6, -1]])[0]; c.beginPath(); c.ellipse(x, y, 2.1, 1.3, 0.3, 0, 7); c.fill() }); c.fillRect(on(at, [[-4.6, -1.2]])[0][0], on(at, [[-4.6, -1.2]])[0][1], 2.6, 0.7)

  // The lion, all mane
  neck(heads[0], 8.6)
  at = heads[0][1]
  const mane = Array.from({ length: 18 }, (_, i) => { const a = 0.9 + i * 0.29; const r = 14.5 + 1.6 * hash(i); return [5 + Math.cos(a) * r * (Math.cos(a) < 0 ? 0.62 : 1), 1 + Math.sin(a) * r * 1.05] })
  // Shorter in front, or nobody would find its face
  const flowing = (long) => (k, x) => long * Math.min(1, Math.max(0.12, (x - at[0] + 9 * K) / (9 * K)))
  coat(c, on(at, mane), { long: flowing(10), every: 0.7, lean: 0.55, droop: 0.4, seed: 41 })
  fur(c, spline(on(at, mane.map(([x, y]) => [2 + (x - 2) * 0.8, 1 + (y - 1) * 0.8])), { closed: true }), { long: flowing(9), every: 1.1, lean: 0.7, droop: 0.5, seed: 43 })
  coat(c, on(at, [[3, -10], [-3, -11], [-7.4, -9.4], [-9.6, -6.6], [-13, -5.4], [-17.4, -4], [-20, -2.2], [-20.6, 0.6], [-19.4, 2.8], [-15, 3.6], [-10.4, 3.4], [-6, 4], [4, 6]]), { long: 0.5, every: 0.7 })
  coat(c, on(at, [[-8.4, 4.4], [-13, 8.4], [-16.6, 10], [-16, 12.4], [-12, 13.6], [-7, 13.4], [-1, 10], [2, 4]]), { long: (k, x, y) => (y > at[1] + 16 ? 3.4 : 0.4), every: 0.6, droop: 0.8 })
  for (const [x, y, l] of [[-17.8, 2.6, 5], [-13.4, 3, 3.6]]) shape(c, spline(on(at, [[x - 1, y], [x - 0.2, y + l * 0.6], [x + 0.6, y + l], [x + 1.1, y]]), { fine: 4 }))
  for (const x of [-15.4, -12.4]) shape(c, on(at, [[x - 0.8, 10], [x, 6.8], [x + 0.8, 10]]))
  coat(c, on(at, [[0, -10], [-1, -14.4], [2.4, -16.4], [5.4, -14], [4.6, -9]]), { long: 1, every: 0.6 })
  eye(c, ...on(at, [[-9.4, -4.8]])[0], 1.8)
  cut(c, () => { c.lineWidth = 0.5; line(c, spline(on(at, [[-19.4, -1.4], [-17.6, -0.4], [-17.8, 1.4]]))); line(c, spline(on(at, [[-12, -8], [-9, -7.4], [-6, -7.8]]))) }, 0.6)

  // The dragon, on the other side, looks the other way
  neck(heads[2], 6.6)
  at = heads[2][1]
  for (let i = 0; i < 7; i++) { const k = i / 7; const [x, y] = [lerp(heads[2][0][0], at[0], k) + 7, lerp(heads[2][0][1], at[1], k) - 3]; shape(c, [[x - 3, y + 2], [x + 6, y - 5], [x + 2, y + 4]]) }
  shape(c, spline(on(at, [[-8, 2], [-9, -5], [-3, -9], [4, -9.6], [9, -7.6], [13, -8.4], [16, -5.6], [21, -4.4], [25.4, -4.6], [28.4, -2.6], [30.6, -0.6], [30, 1.8], [26, 2.4], [18, 2.2], [10, 3.4], [4, 7]]), { closed: true, fine: 5 }))
  shape(c, spline(on(at, [[2, 4], [10, 7.4], [17, 9.8], [24, 11.6], [27.6, 11.4], [26.4, 14], [20, 14.8], [11, 13.6], [2, 12], [-6, 8]]), { closed: true, fine: 5 }))
  for (let i = 0; i < 7; i++) { const x = 11 + i * 2.6; shape(c, on(at, [[x - 0.8, 2], [x + 0.2, 4.4 + (i % 3 === 2 ? 2 : 0.6)], [x + 0.9, 2]])); if (i < 6) shape(c, on(at, [[x + 0.4, 10 + i * 0.3], [x + 1.4, 7.4 + i * 0.3], [x + 2, 10.4 + i * 0.3]])) }
  for (const [x, y, l, d] of [[-4, -7.6, 19, 0], [0, -8.6, 13, 3], [-7, -3, 11, -3]]) limb(c, spline(on(at, [[x, y], [x - l * 0.5, y - 5 + d * 0.4], [x - l, y - 5 - l * 0.3 + d]]), { fine: 7 }), (k) => 2.5 * (1 - k) + 0.2)
  for (let i = 0; i < 4; i++) shape(c, on(at, [[-2 - i * 1.7, 8 - i * 1.4], [-7 - i * 2.4, 13 - i * 2.6], [-4.6 - i * 1.6, 5.6 - i * 1.4]]))
  shape(c, on(at, [[26, -4.4], [28.4, -8.6], [28.6, -3.4]]))
  eye(c, ...on(at, [[9.6, -4]])[0], 1.9)
  cut(c, () => { c.beginPath(); c.ellipse(...on(at, [[27, -1.8]])[0], 0.9, 0.6, 0.4, 0, 7); c.fill(); c.lineWidth = 0.4; for (let i = 0; i < 9; i++) { const [x, y] = on(at, [[-3 + (i % 5) * 3, -5 + Math.floor(i / 5) * 4 + (i % 2)]])[0]; line(c, spline([[x - 1.6, y + 0.8], [x, y - 0.8], [x + 1.6, y + 0.6]])) } }, 0.5)
}

// The one that howls, sitting, a hundred units high
export function wolf(c, t) {
  c.fillStyle = c.strokeStyle = INK
  c.lineCap = 'round'
  const b = Math.sin(t * 0.9) * 0.6
  const tail = [[-24, -6], [-36, -1.4], [-50, -2], [-62, -8], [-70, -17], [-64, -19.4], [-54, -14.6], [-42, -12.6], [-28, -14]]
  coat(c, tail, { long: 5.4, every: 0.8, lean: 1.2, droop: 0.3, seed: 51 })
  // The far foreleg
  coat(c, [[14, -34], [16.4, -16], [16, -5], [18.6, -2.6], [19.4, 0], [10, 0], [9.4, -6], [7, -22], [6, -34]], { long: 1, every: 0.8 })
  coat(c, [[29, -0.2], [30.4, -2], [27.6, -4.8], [23, -6.2], [22.6, -14], [24, -26], [23.6, -36], [27, -45 - b], [29, -55 - b], [28, -64], [30.4, -70], [24, -77], [12, -80], [4, -76], [-2, -67], [-9, -56], [-15, -44], [-21.6, -31], [-27, -19], [-29.6, -9], [-27, -1.4], [-17, 0.2], [-4, 0.4], [4, 0], [6.4, -2.4], [3, -5], [-3, -6.4], [1.4, -12], [6, -20], [10, -26], [13, -22], [15, -12], [14.6, -5], [18, 0]],
    { long: (k, x, y) => (y > -8 ? 0.5 : x > 20 && y < -36 ? 6 : x < 2 && y < -40 ? 5.4 : 2.4), every: 0.75, lean: 0.75, droop: 0.75, seed: 53 })
  // The head thrown back, its muzzle at the sky
  c.save(); c.translate(16, -72); c.rotate(0.03 * Math.sin(t * 1.4)); c.translate(-16, 72)
  coat(c, [[28, -64], [32, -72], [34.6, -79], [38.6, -87], [41.4, -93.4], [40, -95], [36.6, -92.4], [32.6, -87.4], [30.6, -84.4], [32.4, -91], [34.4, -98.4], [35.8, -104.4], [34, -107], [31.2, -106.4], [28.4, -102], [24.6, -97.4], [20, -94], [14, -92], [8, -87], [4, -80], [4, -70], [14, -62]], { long: (k, x, y) => (y < -84 && x > 24 ? 0.35 : x < 14 ? 3.4 : 1.5), every: 0.6, lean: 1.1, droop: 0.4, seed: 57 })
  for (const [x, y] of [[33.4, -95.4], [32.2, -91.6]]) shape(c, [[x - 0.6, y - 1.6], [x + 3.4, y + 0.4], [x - 0.3, y + 0.8]])
  for (const [x, y] of [[37.4, -92.6], [35.4, -90]]) shape(c, [[x + 0.4, y - 0.8], [x - 2.2, y - 2.8], [x - 0.8, y + 0.6]])
  coat(c, [[11, -88], [4, -92], [-5, -92.4], [-10, -89], [-3, -85], [5, -81]], { long: 1.1, every: 0.6 })
  coat(c, [[13, -84], [6, -85.4], [-2, -83.6], [-6, -79.4], [2, -78], [9, -77]], { long: 1.1, every: 0.6 })
  cut(c, () => { c.lineWidth = 0.7; line(c, spline([[21, -90], [23.4, -88.4], [25.4, -88.8]])); c.beginPath(); c.arc(33.4, -105, 0.7, 0, 7); c.fill() }, 0.9)
  c.restore()
  cut(c, () => { c.lineWidth = 0.5; line(c, spline([[-24, -4], [-20, -18], [-8, -24], [2, -18], [2, -8]])); for (let i = 0; i < 26; i++) { const [x, y] = [-14 + 34 * hash(i) - 10 * hash(i * 3), -24 - 44 * hash(i * 7)]; line(c, spline([[x, y], [x + 1.4, y + 4], [x + 0.6, y + 8]])) } for (const x of [24.6, 27]) line(c, [[x, -0.4], [x + 0.4, -3]]) }, 0.32)
}

// A raven, on the wing or not. flying: 1 to 0
export function raven(c, t, { flying = 1 } = {}) {
  c.fillStyle = c.strokeStyle = INK
  c.lineCap = 'round'
  const tilt = 0.32 * (1 - flying)
  c.save()
  c.translate(0, -7 * (1 - flying) - 2)
  // Legs
  if (flying < 0.6) for (const x of [-1, 4]) { limb(c, spline([[x, -2], [x + 1.4, 3], [x + 0.6, 8.6]]), (k) => 1.3 - 0.7 * k); for (const [dx, dy] of [[5.4, 0.6], [4, 1.6], [-3.6, 0.8], [2, 1.8]]) limb(c, spline([[x + 0.6, 8], [x + 0.6 + dx * 0.6, 8.2], [x + 0.6 + dx, 8.6 + dy]]), (k) => 0.7 * (1 - k) + 0.12) }
  c.rotate(-tilt)
  const beat = Math.sin(t * 7)
  // A wing: an arm, and feathers like fingers. far: the one behind
  const wing = (far) => {
    const a = (beat * (far ? 0.86 : 1) * 0.95 - 0.25) * flying
    c.save(); c.translate(far ? 2 : -1, -6); c.rotate(-a * 0.8)
    const up = -1
    for (let i = 0; i < 15; i++) {
      const k = i / 14
      const root = [lerp(4, -20, k), up * (3 + 11 * Math.sin(k * 2.2))]
      const way = lerp(1.2, -0.42, k ** 1.3) + 0.05 * Math.sin(i * 3)
      const l = lerp(9, 27, k ** 0.8) * (1 - 0.1 * hash(i))
      const tip = [root[0] - Math.cos(way) * l, root[1] + Math.sin(way) * l * 0.95 - 2 * k]
      limb(c, spline([root, [lerp(root[0], tip[0], 0.55), lerp(root[1], tip[1], 0.5) - 1], tip], { fine: 5 }), (u) => (i > 9 ? 1.45 : 2) * Math.sin(Math.PI * (0.2 + 0.78 * u)) + 0.15)
    }
    limb(c, spline([[5, 0], [-2, -9], [-12, -14], [-21, -13]], { fine: 6 }), (k) => 4.4 - 2.8 * k)
    c.restore()
  }
  if (flying > 0.25) wing(true)
  // Wedge of a tail
  for (let i = 0; i < 7; i++) { const a = (i - 3) * 0.075; limb(c, spline([[-14, -2], [-24, -1 + a * 14], [-34 + Math.abs(i - 3) * 1.6, 1.6 + a * 32]], { fine: 5 }), (k) => 1 + 1.1 * Math.sin(Math.PI * k * 0.9)) }
  const body = spline([[13, -13], [8.6, -17.4], [3, -14.6], [-4, -10.4], [-12, -6], [-18, -1.4], [-13, 1.4], [-5, 3.4], [3, 2.4], [9, -2], [12.6, -7]], { closed: true })
  shape(c, body)
  fur(c, body, { long: (k, x, y) => (x > 7 && y > -9 ? 3 : 1.1), every: 0.6, lean: 1.1, droop: 0.4, seed: 61 })
  c.save(); c.translate(12, -13); c.rotate(tilt * 0.8 + 0.05 * Math.sin(t * 1.3)); c.translate(-12, 13)
  const head = spline([[6, -11], [6, -16.6], [9.4, -20.4], [13.6, -20.8], [17, -18.8], [18.6, -16], [18, -12.6], [14, -9], [9, -8]], { closed: true })
  shape(c, head)
  fur(c, head, { long: (k, x, y) => (y > -12 ? 3.4 : 0.5), every: 0.6, lean: 0.9, droop: 0.8, seed: 63 })
  // Heavy beak, a little open: it talks
  const open = 1.1 + 0.9 * Math.max(0, Math.sin(t * 5)) * (1 - flying)
  shape(c, spline([[15.4, -18.8], [21, -19], [26.4, -17.2], [29.6, -13.8], [27, -14.8], [22, -14.8], [16, -14.4]], { closed: true, fine: 5 }))
  shape(c, spline([[15.6, -14.6], [21, -14.4 + open * 0.5], [26, -13.8 + open], [21, -12.2 + open * 0.6], [15.6, -12]], { closed: true, fine: 5 }))
  eye(c, 14, -17, 1.05); c.beginPath(); c.arc(14.2, -17, 0.45, 0, 7); c.fill()
  cut(c, () => { c.lineWidth = 0.35; line(c, spline([[18, -17.4], [21.4, -17.4], [24, -16.6]])) }, 0.7)
  c.restore()
  if (flying > 0.25) wing(false)
  else {
    // Folded, feather by feather
    for (let i = 0; i < 8; i++) limb(c, spline([[4 - i * 1.6, -9 + i * 0.5], [-8 - i * 1.6, -5.6 + i * 0.7], [-21 - i * 1.1, 0.4 + i * 0.1]], { fine: 5 }), (k) => 1.8 * Math.sin(Math.PI * (0.15 + 0.8 * k)))
    cut(c, () => { c.lineWidth = 0.34; for (let i = 0; i < 6; i++) line(c, spline([[3 - i * 1.8, -8 + i], [-7 - i * 1.7, -4.6 + i * 0.9], [-17 - i * 1.4, -0.4 + i * 0.4]])) }, 0.55)
  }
  c.restore()
}

// A treant, once a tree like any other. down: 0 to 1, falling
export function treant(c, t, { down = 0 } = {}) {
  c.save()
  c.rotate(down * -1.35)
  c.fillStyle = c.strokeStyle = '#1f150d'
  c.lineCap = 'round'
  const sway = Math.sin(t * 0.9)
  // Its crown is three old trees
  for (const [x, y, a, h, s] of [[-13, -88, -0.62, 56, 5], [2, -92, 0.05 + sway * 0.01, 62, 8], [14, -84, 0.7, 52, 11]]) { c.save(); c.translate(x, y); c.rotate(a + sway * 0.012); tree(c, h, s, { gnarl: 1.2, tone: '#1f150d' }); c.restore() }
  const side = (s) => Array.from({ length: 16 }, (_, i) => { const k = i / 15; return [s * (13 + 5 * Math.abs(k - 0.45) * 2.2 + 1.5 * Math.sin(i * 2.3 + s)) + 1.4 * Math.sin(k * 5), -12 - 86 * k] })
  shape(c, spline([...side(-1), [-6, -104], [2, -99], [9, -105], ...side(1).reverse()], { fine: 4 }))
  // It walks on its roots
  for (const [x, far, w] of [[-12, -34, 6], [-8, -20, 5], [-2, -6, 4.4], [4, 8, 4.4], [9, 22, 5], [12, 37, 6]]) { limb(c, spline([[x, -20], [lerp(x, far, 0.4), -13], [lerp(x, far, 0.78), -4], [far, 1.4], [far * 1.16, 3]], { fine: 8 }), (k) => w * (1 - 0.85 * k) + 0.4 * Math.sin(k * 24)); limb(c, spline([[lerp(x, far, 0.7), -6], [far * 0.9 + 3, 0], [far * 0.9 + 7, 3]]), (k) => 1.6 * (1 - k)) }
  // Arms, and hands of twigs
  for (const [way, bob] of [[[[-13, -66], [-28, -60], [-38, -46], [-35, -28], [-33, -20]], 0], [[[13, -66], [28, -62], [40, -54], [50, -64], [56, -70]], 1]]) {
    const arm = spline(way.map(([x, y], i) => [x, y + Math.sin(t + bob) * i * 0.7]), { fine: 9 })
    limb(c, arm, (k) => 5.8 - 3.4 * k + 0.6 * Math.sin(k * 26))
    const [hx, hy] = arm.at(-1)
    const [px, py] = arm.at(-6)
    const a = Math.atan2(hx - px, -(hy - py))
    for (const f of [-0.8, -0.35, 0.1, 0.6]) limb(c, spline([[hx, hy], [hx + Math.sin(a + f) * 8, hy - Math.cos(a + f) * 8], [hx + Math.sin(a + f * 1.5) * 16, hy - Math.cos(a + f * 1.5) * 15]]), (k) => 1.6 * (1 - k) + 0.15)
    for (const k of [0.3, 0.55]) { const [x, y] = arm[Math.floor(k * arm.length)]; limb(c, spline([[x, y], [x + 3, y - 7], [x + 1, y - 13]]), (u) => 1.1 * (1 - u)) }
  }
  // Moss that hangs like a beard, and a face that was always there
  const beard = spline([[-9, -66], [-6, -60], [2, -58], [9, -60], [11, -67], [6, -63], [0, -62], [-5, -63]], { closed: true })
  fur(c, beard, { long: 9, every: 0.8, lean: 0.1, droop: 1.3, seed: 71 })
  cut(c, () => {
    for (const s of [-1, 1]) shape(c, spline([[s * 9 + 1, -82 - s], [s * 5 + 1, -84], [s * 1.6 + 1, -79], [s * 5 + 1, -77], [s * 8.4 + 1, -78.6]], { closed: true, fine: 5 }))
    shape(c, spline([[-6, -67], [-1, -70], [5, -69.4], [9, -66.4], [4, -65], [-2, -64.4]], { closed: true, fine: 5 }))
    c.lineWidth = 0.55
    c.globalAlpha = 0.45
    for (let i = 0; i < 24; i++) { const x = (hash(i) - 0.5) * 24; const y = -14 - 46 * hash(i * 3); line(c, spline([[x, y], [x + hash(i * 5) * 2 - 1, y - 6], [x + hash(i * 7) * 3 - 1.5, y - 12]])) }
    line(c, spline([[-10, -87], [-4, -88], [0, -84]])); line(c, spline([[12, -86], [6, -88], [2, -84]]))
  }, 0.9)
  c.restore()
}

// ── Things ───────────────────────────────────────────────────────────────────

// A blade that points along x, its cross at 0. kind: which of them
export function blade(c, long, kind = 0) {
  const w = [1.5, 1.05, 2.1, 1.7][kind % 4]
  if (kind % 4 === 3) shape(c, spline([[0, -w], [long * 0.5, -w * 1.5 - 1.4], [long * 0.9, -w - 4.4], [long, -7.6], [long * 0.86, -1.8], [long * 0.5, w * 0.8], [0, w]], { fine: 5 }))
  else shape(c, [[0, -w], [long * 0.86, -w * 0.72], [long, 0], [long * 0.86, w * 0.72], [0, w]])
  const guard = [6, 7.4, 5, 5.4][kind % 4]
  shape(c, spline([[-0.9, -guard], [0.6 + (kind % 2) * 1.6, -guard - 0.6], [0.8, -1], [0.8, 1], [0.6 + (kind % 2) * 1.6, guard + 0.6], [-0.9, guard], [-1.2, 0]], { closed: true, fine: 4 }))
  limb(c, [[-1, 0], [-4, 0], [-8.6, 0]], (k) => 0.95 + 0.16 * Math.sin(k * 22))
  c.beginPath(); c.arc(-9.8, 0, 1.6, 0, 7); c.fill()
  cut(c, () => { c.lineWidth = 0.32; line(c, [[2, 0], [long * 0.72, 0]]) }, 0.5)
}
// One of three that no hand holds. Its middle at 0,0, its point upwards
export function floatingSpear(c) {
  c.fillStyle = INK
  limb(c, [[0, 34], [0, -24]], () => 0.72)
  shape(c, spline([[-0.8, -23], [-2.2, -27], [-1.6, -33], [0, -41], [1.6, -33], [2.2, -27], [0.8, -23]], { closed: true, fine: 5 }))
  for (const s of [-1, 1]) shape(c, spline([[s * 0.6, -21.4], [s * 3, -22.4], [s * 4.2, -26], [s * 3.2, -20.8], [s * 0.8, -19.4]], { closed: true, fine: 4 }))
  shape(c, [[-0.8, 33], [0, 39], [0.8, 33]])
  // Torn cloth below the point
  for (const [s, l] of [[-1, 11], [1, 15], [-0.4, 18]]) limb(c, spline([[0, -18], [s * 2.6, -13], [s * 1.6, -18 + l * 0.7], [s * 3.6, -18 + l]]), (k) => 0.7 * (1 - k * 0.8))
  cut(c, () => { c.lineWidth = 0.4; line(c, [[0, -24], [0, -38]]) }, 0.6)
}
const spear = (c, long) => { limb(c, [[0, 0], [long, 0]], () => 0.62); shape(c, [[long - 1, -1], [long + 3, -2.2], [long + 13, 0], [long + 3, 2.2], [long - 1, 1]]) }
const axe = (c, long) => { limb(c, [[0, 0], [long, 0]], () => 0.8); shape(c, spline([[long - 9, -0.6], [long - 13, -6], [long - 14, -11], [long - 5, -13], [long + 3, -10], [long, -5.4], [long - 1.6, -0.6]], { closed: true, fine: 5 })) }
const shield = (c, r) => { shape(c, spline([[-r, -r * 0.8], [0, -r], [r, -r * 0.8], [r * 0.86, r * 0.3], [0, r * 1.3], [-r * 0.86, r * 0.3]], { closed: true, fine: 6 })); cut(c, () => { c.lineWidth = 0.6; line(c, [[0, -r * 0.8], [0, r]]); line(c, spline([[-r * 0.8, -r * 0.2], [0, -r * 0.05], [r * 0.8, -r * 0.2]])) }, 0.6) }

// A bridge, and everything that it is made of: what the dead carried. w: from end to end
export function swordBridge(c, w) {
  c.fillStyle = c.strokeStyle = '#150c07'
  const arch = (k) => [-w / 2 + w * k, -112 * k * (1 - k)]
  const slope = (k) => Math.atan2(-112 * (1 - 2 * k), w)
  const put = (k, off, turn, draw) => { const [x, y] = arch(k); c.save(); c.translate(x, y + off); c.rotate(slope(k) + turn); draw(); c.restore() }
  // The deck: blades across blades, hilts out
  const n = 74
  for (let i = 0; i < n; i++) {
    const k = i / (n - 1)
    const h = hash(i * 3)
    const flip = i % 2 ? Math.PI : 0
    const long = 30 + 20 * hash(i)
    put(k, 1.5 + 6 * h, flip + (hash(i * 7) - 0.5) * 0.34, () => (i % 13 === 5 ? spear(c, long + 16) : i % 17 === 8 ? axe(c, 34) : blade(c, long, i)))
  }
  // Below, points hang down like icicles
  for (let i = 0; i < 40; i++) { const k = (i + 0.5) / 40; put(k, 5, Math.PI / 2 - slope(k) + (hash(i * 5) - 0.5) * 0.7, () => { c.scale(0.72, 0.72); blade(c, 12 + 26 * hash(i * 9) * (0.4 + Math.sin(k * Math.PI)), i + 1) }) }
  // Railings of swords, planted upright, with a spear across them
  for (let i = 0; i <= 26; i++) { const k = i / 26; put(k, 2, -Math.PI / 2 - slope(k) + Math.PI + (hash(i * 11) - 0.5) * 0.2, () => { c.translate(-(20 + 4 * hash(i)), 0); i % 9 === 4 ? spear(c, 18) : blade(c, 22, i) }) }
  for (let i = 0; i < 9; i++) put((i + 0.2) / 9, -20 + 2 * hash(i), 0.02, () => { c.scale(0.9, 0.9); spear(c, w / 9.4) })
  for (const k of [0.07, 0.22, 0.4, 0.63, 0.81, 0.94]) put(k, -3, 0.2 * (hash(k * 90) - 0.5), () => shield(c, 6.4))
}

// The fanged helm: a snake's head to wear, 40 wide
export function helm(c) {
  c.fillStyle = c.strokeStyle = INK
  c.lineCap = 'round'
  // The hood behind it
  shape(c, spline([[-7, 0], [-17, 0.4], [-21, -1.4], [-18.6, -8], [-20, -18], [-18.6, -28], [-12, -35.4], [-2, -38.4], [7, -37], [14, -31], [17.4, -23], [15, -16], [6, -13], [1, -7]], { closed: true }))
  for (let i = 0; i < 7; i++) { const a = -2.5 + i * 0.42; const [x, y] = [-3 + Math.cos(a) * 20, -20 + Math.sin(a) * 18]; shape(c, spline([[x - 2.6, y + 1.6], [x + Math.cos(a) * 7, y + Math.sin(a) * 7 - 1], [x + 2.6, y + 1.6]], { fine: 4 })) }
  // A brow with a snout, cheeks, and fangs that hang in front of whoever wears it
  shape(c, spline([[2, -30], [12, -30.6], [20, -27], [25.6, -22.4], [26, -19], [21, -18], [14, -19.4], [8, -18]], { closed: true, fine: 6 }))
  shape(c, spline([[2, -17], [11, -15], [15.6, -9], [16.6, -1], [11.4, 0.6], [8.6, -5], [3, -8]], { closed: true, fine: 6 }))
  for (const [x, l, w] of [[22.6, 13.6, 1.5], [18.2, 10, 1.3]]) shape(c, spline([[x - w, -19], [x - w * 0.2, -19 + l * 0.6], [x - 1.6, -19 + l], [x + w * 0.8, -19 + l * 0.5], [x + w, -19]], { fine: 5 }))
  cut(c, () => {
    shape(c, spline([[9.4, -24.6], [13.6, -27.2], [18, -25], [14, -23.2]], { closed: true, fine: 5 }))
    c.globalAlpha = 0.65; c.lineWidth = 0.55
    for (let r = 0; r < 4; r++) for (let i = 0; i < 6 - r; i++) { const [x, y] = [-15 + i * 4.4 + r * 2.4, -13 - r * 5.4]; line(c, spline([[x - 2, y - 1.4], [x, y + 1.6], [x + 2, y - 1.4]])) }
    line(c, spline([[3, -28], [4, -16], [1.6, -3]])); line(c, spline([[8, -9], [12.4, -8], [13, -3]])); c.beginPath(); c.arc(4.4, -15.6, 0.9, 0, 7); c.fill()
  })
}

// Where a dead admiral still sits: carved from the stern of a ship. Facing right
export function captainsChair(c) {
  c.fillStyle = c.strokeStyle = INK
  c.lineCap = 'round'
  // The seat, on legs like claws
  shape(c, spline([[-13, -13.6], [13, -14.4], [14.4, -12], [13, -10], [-13, -9.4]], { closed: true, fine: 4 }))
  for (const [x, s] of [[-11, -1], [11, 1]]) { limb(c, spline([[x, -11], [x + s * 2.4, -7], [x + s * 0.4, -3], [x + s * 3, 0]]), (k) => 1.9 - 0.7 * k); for (const d of [0, 2.4]) limb(c, [[x + s * 2, -1], [x + s * (4.6 + d), 0.4]], (k) => 1 - 0.6 * k) }
  limb(c, spline([[-11, -5], [0, -3.6], [11, -5]]), () => 0.8)
  // A high back that leans, with a carved rim and a skull at its top
  shape(c, spline([[-9.6, -12], [-10.6, -30], [-12, -48], [-14.6, -60], [-18.4, -64], [-19.6, -57], [-17, -40], [-15.4, -24], [-14, -11]], { closed: true, fine: 6 }))
  for (let i = 0; i < 6; i++) { const y = -20 - i * 6.6; const x = -15.6 - i * 0.62; shape(c, spline([[x + 1, y + 2.4], [x - 2.4, y + 0.6], [x - 2.8, y - 2], [x + 0.6, y - 2.4]], { closed: true, fine: 4 })) }
  c.beginPath(); c.ellipse(-17, -68, 4.6, 4.8, -0.2, 0, 7); c.fill()
  shape(c, spline([[-15.6, -65], [-12.4, -66.4], [-12, -63], [-14.8, -61.6]], { closed: true, fine: 4 }))
  // An arm to rest on, seen behind whoever sits there
  limb(c, spline([[-12.4, -27], [-4, -25.4], [5, -26], [9.4, -24]]), (k) => 1.3 + 0.3 * k)
  limb(c, spline([[9.4, -24], [11.8, -22.6], [10.4, -20.6], [8.8, -21.8]], { fine: 5 }), (k) => 1.3 - 0.7 * k)
  limb(c, spline([[7, -25], [8.6, -19], [7.4, -13]]), () => 0.9)
  cut(c, () => { c.beginPath(); c.arc(-15, -68.6, 1.2, 0, 7); c.fill(); c.lineWidth = 0.5; line(c, spline([[-12, -18], [-13.4, -36], [-16.4, -54]])) }, 0.8)
}

// A compass with somebody's finger for a needle. turn: which way it points
export function compass(c, turn) {
  c.fillStyle = c.strokeStyle = INK
  c.lineCap = 'round'
  // Lid and hinge
  c.lineWidth = 1.5; c.beginPath(); c.arc(0, -30.4, 3, 0, 7); c.stroke()
  shape(c, [[-3.4, -25.4], [-2.6, -29], [2.6, -29], [3.4, -25.4]])
  c.lineWidth = 2.3; c.beginPath(); c.arc(0, 0, 25, 0, 7); c.stroke()
  c.lineWidth = 0.5; c.beginPath(); c.arc(0, 0, 21.8, 0, 7); c.stroke(); c.beginPath(); c.arc(0, 0, 17.4, 0, 7); c.stroke()
  for (let i = 0; i < 60; i++) { const a = (i / 60) * Math.PI * 2; c.lineWidth = i % 5 ? 0.24 : 0.7; line(c, [[Math.cos(a) * 21.8, Math.sin(a) * 21.8], [Math.cos(a) * (i % 5 ? 20.4 : 19), Math.sin(a) * (i % 5 ? 20.4 : 19)]]) }
  c.globalAlpha = 0.34
  for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; const l = i % 2 ? 9.6 : 16.6; const w = i % 2 ? 1.6 : 2.6; shape(c, [[Math.cos(a) * l, Math.sin(a) * l], [Math.cos(a + 0.4) * w, Math.sin(a + 0.4) * w], [0, 0]]); c.lineWidth = 0.3; line(c, [[Math.cos(a) * l, Math.sin(a) * l], [Math.cos(a - 0.4) * w, Math.sin(a - 0.4) * w]]) }
  c.globalAlpha = 1
  c.save()
  c.rotate(turn)
  // Cut where it once joined a hand, two joints, and a nail that kept growing
  shape(c, spline([[-14.6, -2.4], [-13.2, -3.5], [-9.4, -3], [-5.6, -3.4], [-2.6, -3.9], [0.4, -3.4], [4, -2.7], [6.6, -3], [9.4, -2.8], [12.4, -2.3], [14.6, -1.5], [15.9, -0.3], [15.4, 1], [13.4, 1.9], [10.4, 2.5], [7, 2.3], [4.2, 2.1], [1.4, 2.8], [-1.8, 3.1], [-5, 2.7], [-9, 3], [-13, 3.5], [-15, 2.6]], { closed: true }))
  shape(c, [[-13.6, -3.2], [-15.9, -2.3], [-14.8, -1.5], [-17, -0.6], [-15.2, 0.3], [-16.6, 1.5], [-14.4, 1.7], [-13.4, 3.2]])
  shape(c, spline([[9.6, -2.9], [13, -2.9], [16.6, -1.9], [20.6, 0.5], [16.4, 0.1], [13.4, -0.7], [10.2, -1.1]], { closed: true, fine: 5 }))
  cut(c, () => { c.lineWidth = 0.34; line(c, spline([[9.4, -2.2], [9.9, -1], [13.4, -0.4], [16.2, 0.3]])); c.lineWidth = 0.26; for (const [x, h] of [[-3.4, 2.6], [-2.4, 3], [-1.4, 2.6], [6, 1.8], [7, 2]]) line(c, spline([[x, -h + 0.2], [x + 0.5, -h * 0.4], [x + 0.1, 0]])) }, 0.75)
  c.restore()
  c.beginPath(); c.arc(0, 0, 1.3, 0, 7); c.fill()
}

// Wanted: one of the four, as whoever drew it saw them
const SEEN = [
  // Odd: fur on his shoulders and a sword on his back
  (c) => { c.save(); c.translate(-7, -15); c.rotate(-0.62); limb(c, [[0, 8], [0, -11]], () => 0.7); c.fillRect(-3, -6.6, 6, 1.1); c.beginPath(); c.arc(0, -12, 1.1, 0, 7); c.fill(); c.restore(); coat(c, [[-10, -7], [-9.4, -13], [-4, -16.4], [2, -16], [7, -13], [9, -7]], { long: 2.8, every: 0.6, lean: 0.4, droop: 0.4 }) },
  // Samuel: a wide collar and a buttoned coat
  (c) => { shape(c, spline([[-10, -7], [-9, -13], [-4, -15.6], [2, -15.4], [7, -12.8], [8.6, -7]])); shape(c, [[-6.4, -13], [-7.6, -21], [-3, -18], [-1, -13]]); shape(c, [[1, -13], [4.8, -18.6], [6.6, -13]]); cut(c, () => { c.lineWidth = 0.5; line(c, [[2.4, -14], [3, -7]]); for (const y of [-12, -10, -8]) { c.beginPath(); c.arc(1.2, y, 0.4, 0, 7); c.fill() } }) },
  // Marigold: small, with her crook
  (c) => { shape(c, spline([[-8, -7], [-7, -11], [-3, -13.4], [3, -13], [6, -10.6], [7, -7]])); limb(c, spline([[10.6, -7], [10.4, -20], [10.2, -30], [12.4, -34], [14.4, -31.6], [12.6, -29.8]], { fine: 8 }), () => 0.62) },
  // Chámel: his violin
  (c) => { shape(c, spline([[-9, -7], [-8, -12.6], [-3, -15.4], [2, -15], [6.4, -12.4], [8, -7]])); shape(c, [[-5, -13], [-6.4, -18.6], [-1.6, -15.6]]); c.save(); c.translate(7.6, -12); c.rotate(0.9); shape(c, spline([[0, -4.6], [2.5, -3.6], [1.7, -0.6], [3, 2.4], [0, 4.4], [-3, 2.4], [-1.7, -0.6], [-2.5, -3.6]], { closed: true })); limb(c, [[0, -4], [0, -11.4]], () => 0.5); c.beginPath(); c.arc(0.6, -11.8, 0.9, 0, 7); c.fill(); cut(c, () => { c.lineWidth = 0.3; line(c, [[-1, -1.4], [-1, 1.4]]); line(c, [[1, -1.4], [1, 1.4]]) }); c.restore() },
]
export function poster(c, who) {
  c.fillStyle = '#d8c08e'
  shape(c, spline([[-16, 0.6], [-16.6, -14], [-15.8, -28], [-16.6, -41], [-6, -42], [4, -41], [16, -42.4], [16.8, -30], [16, -18], [16.6, -3], [12, -1.4], [8.4, 1.4], [2, -0.4], [-6, 1.2]], { closed: true, fine: 5 }))
  c.strokeStyle = INK; c.lineWidth = 0.5
  c.stroke()
  c.fillStyle = INK
  for (const x of [-14, 13.6]) { c.beginPath(); c.arc(x, -39.4, 0.7, 0, 7); c.fill() }
  SEEN[who](c)
  const look = { ...PARTY[who], collar: undefined, eyes: undefined }
  c.save()
  c.translate(who === 2 ? -0.6 : 0, [-23.6, -23.6, -20, -23.6][who])
  c.scale(who === 2 ? 0.72 : 0.92, who === 2 ? 0.72 : 0.92)
  const brush = { use() {}, cut() {}, carve() {}, shape() {}, soft: (points) => shape(c, spline(points, { closed: true })), poly: (points) => shape(c, points.length > 3 ? soften(points) : points), dot: ([x, y], rx, ry = rx) => { c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 7); c.fill() }, curve: (make) => { c.beginPath(); make(c); c.fill() }, limb: (a, b, from, to) => limb(c, [a, b], (k) => lerp(from, to, k)) }
  drawHead(brush, look, [0, 0], 0, 0, 0.3)
  limb(c, [[-1, 6], [-1.6, 12]], (k) => 3 + 0.6 * k)
  c.restore()
  // What it says, and what they are worth
  c.fillStyle = '#d8c08e'; c.fillRect(-15, -8.2, 30, 8)
  c.fillStyle = INK
  for (let i = 0; i < 9; i++) c.fillRect(-9.6 + i * 2.2, -7.4, 1.3 + 0.4 * hash(i + who), 2.4)
  for (let i = 0; i < 7; i++) c.fillRect(-10 + i * 3, -3.4, 2 + 0.6 * hash(i * 3 + who), 0.7)
  c.beginPath(); c.arc(12, -3.2, 1.7, 0, 7); c.fill()
}

// Four legs for something that hunts. y: its belly. gait: where it is in its stride
function hunting(c, y, gait, { front, back, thick = 1, long = 1 }) {
  const run = gait ? 1 : 0
  return (x, phase, hind) => {
    // Standing still, no two legs stand in the same place
    const a = run ? Math.sin(gait + phase) * 13 * long : (hind ? -1 : 1) * (phase ? 5 : -3)
    const lift = Math.max(0, Math.cos(gait + phase)) * 7 * run
    const foot = [x + a + (hind ? -2 : 1), -1.6 - lift]
    const way = hind
      ? [[x + 2, y - 8], [x + 5 + a * 0.3, y + 4], [x + 6 + a * 0.5, y * 0.62 - lift * 0.4], [x - 5 + a * 0.8, y * 0.34 - lift], [foot[0] - 2, -5 - lift], foot]
      : [[x, y - 8], [x - 1 + a * 0.2, y + 3], [x - 3 + a * 0.5, y * 0.56 - lift * 0.5], [x + a * 0.8, y * 0.26 - lift], foot]
    limb(c, spline(way, { fine: 6 }), (k) => thick * (k < 0.4 ? lerp(hind ? back : front, 3, k / 0.4) : lerp(3, 1.5, (k - 0.4) / 0.6)))
    shape(c, spline([[foot[0] - 2.2 * thick, foot[1] + 1.6], [foot[0] - 1.6 * thick, foot[1] - 1.6], [foot[0] + 2.4 * thick, foot[1] - 1.4], [foot[0] + 5.4 * thick, foot[1] + 0.4], [foot[0] + 5 * thick, foot[1] + 1.7]], { closed: true, fine: 4 }))
    for (const d of [2.6, 4, 5.2]) shape(c, [[foot[0] + d * thick, foot[1]], [foot[0] + (d + 1.8) * thick, foot[1] + 1.9], [foot[0] + (d - 0.6) * thick, foot[1] + 1.6]])
  }
}

// A jackal, lean and patient
export function jackal(c, t, { gait = 0, leap = 0 } = {}) {
  c.save()
  c.rotate(-leap * 0.35)
  c.fillStyle = c.strokeStyle = INK
  c.lineCap = 'round'
  const bob = gait ? Math.sin(gait * 2) * 1.6 : 0
  const breath = Math.sin(t * 1.5) * 0.4
  const leg = hunting(c, -27, gait, { front: 4.6, back: 7 })
  leg(-19, Math.PI, true); leg(19, 0, false)
  coat(c, [[-24, -38], [-34, -35], [-42, -26], [-46, -14 + Math.sin(t * 1.4) * 2], [-43, -11], [-37, -19], [-29, -28]].map(([x, y]) => [x, y + bob]), { long: 3.6, every: 0.7, lean: 1.1, droop: 0.5, seed: 81 })
  coat(c, [[-28, -36], [-25, -43], [-12, -44 - breath], [4, -43 - breath], [16, -47], [24, -45], [29, -37], [27, -27], [19, -21], [6, -25], [-8, -28], [-20, -27], [-28, -29]].map(([x, y]) => [x, y + bob]), { long: (k, x, y) => (y < -42 && x > 0 ? 3.4 : y > -26 ? 1.8 : 0.9), every: 0.65, lean: 1, droop: 0.35, seed: 83 })
  const nod = Math.sin(t * 1.1) * 0.9 + bob
  limb(c, spline([[18, -39 + bob], [26, -46 + bob], [33, -54 + nod]], { fine: 7 }), (k) => 8.6 - 3.8 * k)
  fur(c, spline([[14, -46], [22, -54], [30, -60], [35, -52], [30, -42], [24, -34]].map(([x, y]) => [x, y + bob]), { closed: true }), { long: 3, every: 0.7, lean: -0.7, droop: 0.4, seed: 85 })
  // Long ears, a long nose
  for (const [x, s] of [[29, 0.92], [34, 1]]) shape(c, spline([[x - 3, -58 + nod], [x - 4.6 * s, -68 + nod], [x - 3 * s, -78 * (0.985 + 0.015 * s) + nod], [x + 1.4, -69 + nod], [x + 3, -59 + nod]], { fine: 6 }))
  shape(c, spline([[27, -52], [28, -58], [33, -61.6], [38, -60.4], [41.4, -57], [47, -54.8], [53.6, -52.8], [55, -50.8], [53, -49.4], [46, -49.2], [50, -47.4], [48, -45.8], [41, -46], [34, -46.6]].map(([x, y]) => [x, y + nod]), { closed: true, fine: 6 }))
  for (const x of [44, 47, 50]) shape(c, [[x - 0.6, -49.6 + nod], [x, -47 + nod], [x + 0.6, -49.6 + nod]])
  eye(c, 39.4, -56.6 + nod, 1.2)
  cut(c, () => { c.lineWidth = 0.45; for (let i = 0; i < 5; i++) line(c, spline([[-4 + i * 3.6, -39 + bob], [-3 + i * 3.6, -33 + bob], [-5 + i * 3.6, -28.6 + bob]])) }, 0.4)
  leg(-14, 0, true); leg(24, Math.PI, false)
  c.restore()
}

// A great cat with something like a sun between its horns, and blades at the end of its tail
export function lightbender(c, t, { gait = 0, lying = 0, leap = 0 } = {}) {
  c.save()
  c.rotate(-leap * 0.35)
  c.fillStyle = c.strokeStyle = INK
  c.lineCap = 'round'
  const bob = (gait ? Math.sin(gait * 2) * 1.5 : Math.sin(t * 1.2) * 0.5) + 16 * lying
  if (!lying) { const leg = hunting(c, -27, gait, { front: 7, back: 9.4, thick: 1.4 }); leg(-19, Math.PI, true); leg(19, 0, false) }
  // Its tail
  const lash = Math.sin(t * 1.7) * 5
  const tail = spline([[-26, -36 + bob], [-42, -31 + bob], [-55, -38 + bob * 0.5], [-60, -52 + lash]], { fine: 9 })
  limb(c, tail, (k) => 2.9 - 1.2 * k)
  const [tx, ty] = tail.at(-1)
  for (const a of [-1.1, -0.55, 0, 0.5, 1]) shape(c, spline([[tx - 1.4, ty + 1], [tx + Math.sin(a) * 9 - 2, ty - Math.cos(a) * 9], [tx + Math.sin(a) * 19, ty - Math.cos(a) * 18], [tx + Math.sin(a) * 9 + 2, ty - Math.cos(a) * 8], [tx + 1.4, ty + 1]], { fine: 4 }))
  coat(c, [[-32, -34], [-29, -45], [-16, -48], [0, -45], [14, -50], [27, -48], [33, -38], [31, -25], [20, -18], [4, -22], [-12, -24], [-26, -21]].map(([x, y]) => [x, y + bob]), { long: (k, x, y) => (y > -26 ? 2.2 : 0.9), every: 0.7, lean: 1, droop: 0.4, seed: 91 })
  if (lying) for (const [x, l] of [[-22, 24], [22, 28]]) { limb(c, spline([[x, -10], [x + l * 0.5, -6], [x + l, -2.6]]), (k) => 7 - 3 * k); shape(c, spline([[x + l - 4, 0.6], [x + l - 3, -5.4], [x + l + 4, -4.6], [x + l + 6, 0.8]], { closed: true, fine: 4 })) }
  else { const leg = hunting(c, -27, gait, { front: 7, back: 9.4, thick: 1.4 }); leg(-13, 0, true); leg(25, Math.PI, false) }
  // A mane like rays
  const [hx, hy] = [41, -50 + bob + Math.sin(t * 1.3) * 0.8]
  limb(c, [[24, -38 + bob], [hx - 2, hy + 3]], (k) => 13 - 3 * k)
  const ring = spline(Array.from({ length: 14 }, (_, i) => { const a = 1.1 + i * 0.32; return [hx - 1 + Math.cos(a) * 12, hy + 1 + Math.sin(a) * 13] }), { closed: true, fine: 5 })
  shape(c, ring)
  fur(c, ring, { long: (k, x) => (x > hx + 6 ? 0.4 : 9.4), every: 0.75, lean: 0.3, droop: 0.25, seed: 93 })
  shape(c, spline([[-8, 7], [-8, -7], [-2, -10.6], [4.6, -9.4], [8, -5.6], [12.4, -3.4], [14.4, -0.8], [13.6, 1.8], [9.4, 3], [12, 5], [10.4, 8.4], [4, 10.4], [-3, 10]].map(([x, y]) => [hx + x, hy + y]), { closed: true, fine: 6 }))
  shape(c, spline([[-4, -8], [-6, -13], [-2.4, -14.6], [1, -9.6]].map(([x, y]) => [hx + x, hy + y]), { closed: true, fine: 5 }))
  for (const s of [-1, 1]) limb(c, spline([[s * 2.4 - 0.4, -9], [s * 12 - 2, -20], [s * 12 - 1, -32], [s * 6 + 1, -39]].map(([x, y]) => [hx + x, hy + y]), { fine: 9 }), (k) => 2.7 * (1 - k) + 0.25 + 0.3 * Math.sin(k * 46) * (1 - k))
  eye(c, hx + 5.4, hy - 4, 1.5)
  c.lineWidth = 0.18
  for (const d of [0.6, 2, 3.6]) line(c, spline([[hx + 11.4, hy + 1.4], [hx + 16, hy + 1.6 + d * 0.6], [hx + 20, hy + 2 + d]]))
  c.restore()
}
