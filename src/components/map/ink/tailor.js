import { fur, limb, shape, soften, spline } from './art'
import { hash } from './hash'

// Draws somebody from their look in ../scenes/cast.js, as the parts of a shadow puppet: the
// same kind of silhouette as those that were drawn by hand (see cutout.js). Measures are
// those of the drawing: a grown person is 956 high and stands on 0, with up below it, in
// three quarters towards the right. Shapes are white here, for how dark they are.

const TALL = 1.84 // metres, for a look that is 57 high
const lerp = (a, b, k) => a + (b - a) * k
const INKED = '#fff'

// Lines where a little light gets through, and holes where all of it does
const cut = (c, make, alpha = 0.4) => { const before = c.globalAlpha; c.globalCompositeOperation = 'destination-out'; c.globalAlpha = alpha; make(); c.globalAlpha = before; c.globalCompositeOperation = 'source-over' }
const line = (c, points, wide) => { if (wide) c.lineWidth = wide; c.beginPath(); points.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke() }
const curve = (c, points, wide) => line(c, spline(points, { fine: 8 }), wide)
const blob = (c, points, fine = 8) => shape(c, spline(points, { closed: true, fine }))
// An edge of cloth: smooth along its length, with the folds that a body makes in it
const folded = (points, much, seed) => spline(points, { fine: 10 }).map(([x, y], i, all) => {
  const [a, b] = [all[Math.max(0, i - 1)], all[Math.min(all.length - 1, i + 1)]]
  const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1
  const off = much * (Math.sin(i * 0.72 + seed) * 0.6 + Math.sin(i * 1.63 + seed * 2.3) * 0.5 - 0.3)
  return [x - ((b[1] - a[1]) / d) * off, y + ((b[0] - a[0]) / d) * off]
})
// A hem that has seen some weather. much: how torn
const hem = (from, to, much, seed, n = 13) => { const out = []; for (let i = 0; i <= n; i++) { const k = i / n; const [x, y] = [lerp(from[0], to[0], k), lerp(from[1], to[1], k)]; const h = hash(seed + i * 1.7); out.push([x + (h - 0.5) * 5, y + 7 * Math.sin(k * Math.PI) + (i % 2 ? much * (0.35 + 0.9 * h) : -much * 0.35 * h)]) } return out }
// Lets what the flat scenes draw (with a brush of their own) be drawn here
const brushFor = (c, scale, x, y) => {
  const at = ([a, b]) => [x + a * scale, y + b * scale]
  return {
    use(tone) { c.globalAlpha = tone ? 0.45 : 1 }, cut() {}, carve() {}, shape() {},
    poly: (points) => shape(c, points.length > 3 ? soften(points.map(at)) : points.map(at)),
    soft: (points) => blob(c, points.map(at)),
    dot: (p, rx, ry = rx) => { const [a, b] = at(p); c.beginPath(); c.ellipse(a, b, rx * scale, ry * scale, 0, 0, 7); c.fill() },
    curve: (make) => { c.save(); c.translate(x, y); c.scale(scale, scale); c.beginPath(); make(c); c.fill(); c.restore() },
    limb: (a, b, from, to) => { const [p, q] = [at(a), at(b)]; limb(c, [p, q], (k) => lerp(from, to, k) * scale); for (const [[u, v], r] of [[p, from], [q, to]]) { c.beginPath(); c.arc(u, v, r * scale, 0, 7); c.fill() } },
  }
}

export function measure(look) {
  const [head, legs, trunk] = look.gnome ? [1.36, 0.6, 0.9] : look.child ? [1.28, 0.8, 0.84] : [1, 1, 1]
  const wide = (look.build ?? 1) * (look.woman ? 0.9 : 1) * (look.child ? 0.74 : look.gnome ? 0.88 : 1)
  const hip = -44 - 434 * legs
  const P = hip - 28 * trunk
  const C = P - 190 * trunk
  const N = C - 128 * trunk
  const top = N - 132 * head
  return { head, legs, trunk, b: wide, hip, P, C, N, top, metres: ((look.height / 57) * TALL) / -top, seed: look.seed ?? 1 }
}

// ── Heads ────────────────────────────────────────────────────────────────────

const MAN = [[-24, 26], [-23, 4], [-25, -18], [-31, -40], [-45, -58], [-54, -84], [-49, -110], [-30, -128], [-4, -134], [22, -129], [39, -114], [46, -98], [49.5, -90], [47, -82], [50, -76], [56, -66], [62.5, -57.5], [61, -53], [53, -50.5], [52, -47], [55.5, -44], [54.5, -40.4], [51.4, -39], [54, -35.6], [52, -31.4], [48.4, -29.6], [51, -23], [48, -15], [38, -10.6], [25, -14], [13, -13], [8, -3], [9, 10], [18, 26]]
const WOMAN = [[-19, 26], [-17, 4], [-19, -20], [-28, -42], [-44, -60], [-52, -86], [-46, -111], [-28, -127], [-4, -132], [20, -127], [36, -112], [43, -97], [45, -88], [44, -80], [47, -73], [52.6, -64], [56.6, -57.6], [54.4, -54], [48.4, -51.6], [48, -48], [52.4, -44.6], [51, -41], [48, -39.6], [50.6, -36], [48.4, -31.6], [44.6, -29.8], [45.6, -23], [41, -16.4], [32, -13.4], [20, -17], [9, -17], [4, -6], [5, 8], [13, 26]]
const CHILD = [[-15, 26], [-14, 6], [-18, -18], [-32, -38], [-49, -60], [-54, -88], [-46, -113], [-26, -129], [-2, -133], [23, -127], [40, -110], [46, -92], [44, -80], [46, -70], [52, -61], [53, -56], [47, -53], [48.6, -48.6], [48, -44.6], [45.4, -42.6], [47, -38.6], [44, -33.4], [42.6, -26], [34, -20.4], [20, -21], [8, -20], [4, -8], [5, 8], [11, 26]]

// Not everybody is human. Two horns or ears lie one behind the other.
const ORC = [[-34, 28], [-34, 0], [-42, -26], [-54, -52], [-57, -82], [-49, -108], [-28, -122], [0, -125], [26, -119], [42, -106], [53, -100], [57, -92], [51, -85], [50, -78], [56, -71], [64, -63], [66, -56], [60, -51], [55, -50], [60, -46], [68, -42], [71, -34], [69, -22], [62, -10], [48, -2], [32, -2], [22, 6], [24, 28]]
const DRAGON = [[-30, 30], [-28, 0], [-34, -30], [-46, -62], [-50, -92], [-38, -114], [-14, -122], [10, -116], [28, -103], [38, -95], [58, -88], [80, -79], [98, -72], [106, -63], [104, -54], [96, -50], [76, -48], [56, -47], [72, -42], [90, -38], [92, -30], [82, -24], [60, -20], [40, -15], [26, -4], [22, 12], [24, 30]]
const CAT = [[-28, 28], [-26, 0], [-38, -26], [-50, -54], [-52, -86], [-40, -110], [-16, -122], [10, -121], [30, -112], [42, -99], [48, -88], [60, -81], [70, -76], [73, -69], [68, -63], [66, -59], [71, -54], [69, -45], [60, -39], [48, -38], [58, -33], [56, -24], [44, -17], [28, -13], [18, -2], [18, 28]]
const GOBLIN = [[-24, 26], [-22, 2], [-34, -24], [-50, -52], [-54, -84], [-42, -106], [-18, -116], [10, -114], [32, -103], [42, -92], [44, -83], [56, -74], [74, -58], [84, -42], [82, -37], [70, -44], [56, -50], [48, -49], [58, -42], [60, -34], [52, -26], [46, -13], [32, -8], [20, -10], [10, 2], [12, 26]]
const thorn = (c, from, to, wide, way = 0) => { const [mx, my] = [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2]; const d = Math.hypot(to[0] - from[0], to[1] - from[1]); limb(c, spline([from, [mx - ((to[1] - from[1]) / d) * way, my + ((to[0] - from[0]) / d) * way], to], { fine: 9 }), (k) => wide * (1 - k) ** 0.8 + 0.4) }
const horn = (c, points, wide) => { const way = spline(points, { fine: 10 }); limb(c, way, (k) => wide * (1 - k) ** 0.75 + 0.6 + 0.9 * (1 - k) * Math.sin(k * 60)); cut(c, () => { for (let i = 1; i < 9; i++) { const n = Math.floor((i / 11) * way.length); const [[x, y], [u, v]] = [way[n], way[n + 1]]; const d = Math.hypot(u - x, v - y) || 1; const w = wide * (1 - n / way.length) ** 0.75; line(c, [[x - ((v - y) / d) * w, y + ((u - x) / d) * w], [x + ((v - y) / d) * w * 0.5, y - ((u - x) / d) * w * 0.5]], 1.6) } }, 0.42) }
function creature(c, look, rnd) {
  const { face } = look
  if (look.cat) {
    const slim = look.slender
    shape(c, spline(CAT, { closed: true, fine: 6 }))
    // Ears that listen, with tufts
    for (const [x, k] of [[-30, 1], [2, 0.84]]) { shape(c, spline([[x - 20 * k, -98], [x - 21 * k, -130 * (0.5 + 0.5 * k)], [x - 9 * k, -164 * (0.5 + 0.5 * k)], [x + 8 * k, -146 * (0.5 + 0.5 * k)], [x + 22 * k, -108]], { closed: true, fine: 6 })); for (let i = 0; i < 3; i++) lock(c, [[x - 9 * k + i * 2, -158 * (0.5 + 0.5 * k)], [x - 14 * k, -172 * (0.5 + 0.5 * k)], [x - 20 * k + i * 4, -184 * (0.5 + 0.5 * k)]], 1.6) }
    // A ruff around the face, and down the neck
    const n = slim ? 26 : 58
    for (let i = 0; i < n; i++) { const k = i / (n - 1); const a = lerp(4.0, 1.25, k); const [x, y] = [-6 + Math.cos(a) * 46, -62 + Math.sin(a) * 50]; const l = (slim ? 14 : 30) * (0.7 + 0.6 * rnd()); lock(c, [[x, y], [x + Math.cos(a + 0.2) * l * 0.5, y + Math.sin(a + 0.2) * l * 0.5 + 3], [x + Math.cos(a - 0.1) * l, y + Math.sin(a - 0.1) * l + 11]], slim ? 4.4 : 7) }
    if (!slim) for (let i = 0; i < 9; i++) lock(c, [[52 - i * 4, -26 + i], [52 - i * 4.6, -10], [46 - i * 5 + rnd() * 6, 8 + rnd() * 14]], 4.4)
    c.lineWidth = 0.9; for (const [y, d] of [[-58, -5], [-54, 3], [-50, 11]]) { c.globalAlpha = 0.8; curve(c, [[60, y], [82, y + d * 0.5], [103, y + d * 1.6]]); c.globalAlpha = 1 }
    cut(c, () => { curve(c, [[36, -84], [44, -80], [50, -81]], 2); curve(c, [[68, -60], [58, -52], [46, -46]], 1.6) }, 0.6)
  } else if (face === 'orc') {
    shape(c, spline(ORC, { closed: true, fine: 6 }))
    for (const [x, h] of [[59, 27], [47, 21]]) shape(c, spline([[x - 6, -36], [x - 3, -50], [x + 5, -46 - h * 0.7], [x + 9, -40 - h], [x + 8, -50], [x + 6, -36]], { closed: true, fine: 5 }))
    thorn(c, [-14, -72], [-86, -104], 15, -9)
    cut(c, () => { curve(c, [[34, -90], [44, -87], [52, -89]], 2.4); c.beginPath(); c.arc(-46, -82, 4, 0, 7); c.stroke() }, 0.6)
  } else if (face === 'dragon' || face === 'kobold') {
    const small = face === 'kobold'
    c.save(); if (small) { c.translate(0, 6); c.scale(0.94, 0.94) }
    shape(c, spline(DRAGON, { closed: true, fine: 6 }))
    horn(c, [[-6, -112], [-42, -136], [-84, -140], [-120, small ? -122 : -146]], small ? 9 : 14)
    horn(c, [[-24, -94], [-58, -104], [-90, -98], [-112, small ? -84 : -96]], small ? 6 : 10)
    // Spines down the neck and under the jaw
    for (let i = 0; i < 8; i++) thorn(c, [-40 + i * 1.6 + (i > 4 ? 4 : 0), -74 + i * 13], [-66 + i * 2.4, -78 + i * 14], 6 - i * 0.3, 2)
    for (const [x, y] of [[40, -18], [28, -8], [54, -22]]) thorn(c, [x, y], [x - 9, y + 17], 4, 2)
    for (const x of [64, 74, 84, 92]) shape(c, [[x, -50], [x + 5, -49], [x + 3, -41]])
    for (const [x, y] of [[36, -98], [58, -90], [92, -74]]) thorn(c, [x, y + 4], [x - 7, y - 9], 5)
    cut(c, () => { curve(c, [[24, -93], [34, -88], [44, -87]], 2.6); c.beginPath(); c.arc(98, -65, 2, 0, 7); c.fill() }, 0.65)
    c.restore()
  } else {
    shape(c, spline(GOBLIN, { closed: true, fine: 6 }))
    for (const [y, k] of [[-66, 1], [-76, 0.76]]) shape(c, spline([[-8, y - 4], [-40 * k, y - 26], [-84 * k, y - 48], [-128 * k, y - 84 * k], [-92 * k, y - 22], [-50 * k, y + 14], [-8, y + 20]], { closed: true, fine: 7 }))
    for (let i = 0; i < 5; i++) lock(c, [[-16 + i * 5, -112], [-22 + i * 5, -126], [-34 + i * 6, -138 - rnd() * 8]], 2)
    cut(c, () => curve(c, [[30, -82], [38, -80], [44, -82]], 2.4), 0.6)
  }
}

// One lock of hair
const lock = (c, points, wide) => limb(c, spline(points, { fine: 7 }), (k) => wide * (1 - k) ** 0.7 + 0.35)
const skull = (grow = 0) => [[-34 - grow, -34], [-48 - grow, -58], [-56 - grow, -86], [-50 - grow * 0.9, -114 - grow * 0.4], [-30 - grow * 0.5, -132 - grow], [-3, -138 - grow], [24 + grow * 0.3, -133 - grow], [42 + grow * 0.3, -116 - grow * 0.5]]

// Pale hair lets light through, but evenly, however many locks lie on top of each other
function faint(c, make) {
  const aside = document.createElement('canvas')
  aside.width = c.canvas.width; aside.height = c.canvas.height
  const g = aside.getContext('2d')
  g.setTransform(c.getTransform())
  g.fillStyle = g.strokeStyle = INKED
  g.lineCap = g.lineJoin = 'round'
  make(g)
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'destination-out'; c.drawImage(aside, 0, 0); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 0.5; c.drawImage(aside, 0, 0); c.restore()
}

function hair(c, look, rnd) {
  if (look.pale) { faint(c, (g) => hair(g, { ...look, pale: false, faded: true }, rnd)); return }
  const { hat } = look
  const cap = (front, grow = 3) => { blob(c, [...skull(grow), ...front]) }
  const HAIRLINE = [[44, -104], [36, -108], [22, -112], [10, -104], [2, -92], [-4, -78], [-9, -66], [-14, -52], [-22, -40]]
  const strands = (n, from, to, long, wide, way) => { for (let i = 0; i < n; i++) { const k = i / (n - 1); const h = rnd(); const a = lerp(from, to, k) + (h - 0.5) * 0.24; const [x, y] = [-4 + Math.cos(a) * 50, -86 + Math.sin(a) * 47]; const l = long * (0.6 + 0.8 * rnd()); const w = way(k, a); lock(c, [[x, y], [x + Math.cos(w) * l * 0.5 + Math.cos(a) * 4, y + Math.sin(w) * l * 0.5 + Math.sin(a) * 4], [x + Math.cos(w + 0.35) * l, y + Math.sin(w + 0.35) * l]], wide * (0.7 + 0.6 * rnd())) } }
  if (hat === 'short') {
    cap(HAIRLINE)
    // Combed over, with a fringe that never stays where it should
    strands(26, 3.3, 6.0, 17, 3.4, (k, a) => a + 1.2 - k * 0.5)
    for (let i = 0; i < 6; i++) lock(c, [[22 + i * 4, -126 + i * 2.6], [38 + i * 3, -122 + i * 4], [48 + i * 1.6, -108 + i * 3.4], [47 + i * 1.8 - rnd() * 7, -92 + rnd() * 9]], 3.6)
    strands(8, 2.5, 3.2, 13, 3, () => 2)
  } else if (hat === 'swept' || hat === 'mane') {
    const much = hat === 'mane' ? 1.7 : 1
    cap([[46, -108], [34, -112], [18, -110], [4, -98], [-4, -80], [-8, -62], [-16, -44]], 6)
    for (let i = 0; i < 34; i++) { const k = i / 33; const [x, y] = [lerp(42, -44, k) + rnd() * 5, -118 - 21 * Math.sin(Math.PI * Math.min(1, k * 1.05)) + 34 * Math.max(0, k - 0.55)]; const l = (30 + 26 * rnd()) * much; lock(c, [[x, y], [x - l * 0.45, y - 7 + 12 * k + rnd() * 5], [x - l * 0.85, y + 3 + 26 * k * much], [x - l * (1 + 0.2 * rnd()), y + 13 + 30 * k * much]], 3.8) }
    for (let i = 0; i < (hat === 'mane' ? 64 : 9); i++) { const x = (hat === 'mane' ? -8 : -26) - rnd() * (hat === 'mane' ? 44 : 24); lock(c, [[x, -66 + rnd() * 20], [x - 9 * much, -40], [x - 8 * much + rnd() * 8, -22 + 22 * (much - 1)], [x - 16 * much + rnd() * 14, -6 + 40 * (much - 1) * rnd()]], 3.8) }
    if (hat === 'mane') { for (let i = 0; i < 5; i++) lock(c, [[36 - i * 3, -122], [50 - i, -112], [55 - i * 2, -92], [50 - i * 3 + rnd() * 6, -66 + rnd() * 14]], 2.6); lock(c, [[-2, -70], [2, -52], [6, -36], [4, -26]], 7) }
  } else if (hat === 'curls') {
    cap(HAIRLINE, 5)
    c.lineWidth = 2.4; c.lineCap = 'round'
    for (let i = 0; i < 74; i++) { const a = 2.35 + (i / 73) * 4.1; const out = 0.9 + 0.24 * rnd(); const [x, y] = [-3 + Math.cos(a) * 55 * out, -90 + Math.sin(a) * 50 * out]; const r = 4 + 5 * rnd(); c.beginPath(); c.arc(x, y, r, rnd() * 6, rnd() * 6 + 4.6); c.stroke(); if (i % 2) { c.beginPath(); c.arc(x * 0.93, y * 0.96, r * 1.1, 0, 7); c.fill() } }
  } else if (hat === 'shaggy') {
    cap(HAIRLINE, 5)
    strands(34, 3.0, 6.1, 26, 4, (k, a) => a + 1.1 - k * 0.4)
    for (let i = 0; i < 26; i++) { const x = lerp(-50, -6, rnd()); lock(c, [[x, -70 + rnd() * 16], [x - 5, -40], [x - 2 + rnd() * 9, -14], [x - 10 + rnd() * 18, 12 + rnd() * 16]], 4.6) }
  } else if (hat === 'long' || hat === 'braids' || hat === 'tail' || hat === 'bun') {
    cap(HAIRLINE, 4)
    for (let i = 0; i < 22; i++) { const k = i / 21; const [x, y] = [lerp(40, -38, k), -116 - 22 * Math.sin(Math.PI * k * 0.95)]; lock(c, [[x, y], [x - 16, y + 2 + 10 * k], [x - 30, y + 14 + 26 * k], [x - 36 + rnd() * 5, y + 32 + 30 * k]], 3) }
    // Always some that have come loose
    if (!look.faded) for (let i = 0; i < 5; i++) lock(c, [[30 - i * 9, -120], [44 - i * 7, -104 + i * 4], [48 - i * 10, -78], [43 - i * 10 + rnd() * 10, -48 + rnd() * 12]], 1.4)
    if (hat === 'bun') {
      const [x, y] = look.woman ? [-54, -128] : [-58, -112]
      blob(c, [[x - 22, y - 6], [x - 14, y - 23], [x + 6, y - 25], [x + 22, y - 12], [x + 22, y + 8], [x + 6, y + 19], [x - 14, y + 14]])
      c.lineWidth = 2; for (let i = 0; i < 9; i++) { const a = rnd() * 6.3; c.beginPath(); c.ellipse(x + Math.cos(a) * 14, y + Math.sin(a) * 13, 11, 8, a, 0, 4.4); c.stroke() }
      for (let i = 0; i < 6; i++) lock(c, [[x + rnd() * 8, y + rnd() * 10], [x - 20 - rnd() * 10, y + 6], [x - 26 - rnd() * 8, y + 22 + rnd() * 12]], 1.5)
      cut(c, () => { curve(c, [[x - 14, y - 10], [x, y - 14], [x + 13, y - 2]], 1.6); curve(c, [[x - 12, y + 5], [x + 2, y + 8], [x + 14, y + 2]], 1.6) })
    }
  } else if (hat === 'wild') {
    cap(HAIRLINE, 6)
    for (let i = 0; i < 70; i++) { const a = 2.5 + (i / 69) * 3.6; const l = 34 + 42 * rnd(); const [x, y] = [-4 + Math.cos(a) * 48, -88 + Math.sin(a) * 46]; const w = a + (rnd() - 0.5) * 0.7; lock(c, [[x, y], [x + Math.cos(w) * l * 0.5, y + Math.sin(w) * l * 0.5], [x + Math.cos(w + 0.5) * l, y + Math.sin(w + 0.5) * l + 6]], 3) }
  }
}

function headwear(c, look, rnd) {
  const { hat } = look
  if (hat === 'hood') {
    // Heavy cloth, with only the face looking out of it
    blob(c, [[30, 34], [38, 12], [28, -6], [30, -30], [40, -56], [47, -84], [53, -106], [46, -126], [26, -146], [-4, -156], [-34, -150], [-58, -130], [-74, -100], [-80, -62], [-70, -28], [-58, 2], [-62, 30], [-20, 40]])
    blob(c, [[-40, -146], [-66, -138], [-84, -118], [-92, -92], [-93, -66], [-88, -52], [-82, -64], [-74, -78], [-60, -84]])
    c.lineCap = 'round'
    cut(c, () => { curve(c, [[44, -124], [38, -98], [26, -66], [16, -36], [20, -8], [32, 14]], 3.4); curve(c, [[-52, -120], [-62, -84], [-54, -40], [-34, -6]], 1.8); curve(c, [[-20, -140], [-34, -108], [-32, -70], [-18, -34]], 1.6); curve(c, [[-46, 8], [-14, 18], [22, 16]], 1.8) })
  } else if (hat === 'cap') {
    hair(c, { ...look, hat: 'short' }, rnd)
    blob(c, [[56, -110], [66, -106], [58, -101], [36, -106], [10, -112], [-22, -108], [-46, -98], [-60, -104], [-66, -120], [-52, -138], [-24, -148], [8, -148], [36, -138], [52, -122]])
    cut(c, () => { curve(c, [[-50, -104], [-20, -114], [14, -118], [44, -112]], 2.2); curve(c, [[-40, -132], [-8, -138], [22, -130]], 1.4) })
  } else if (hat === 'helm' || hat === 'greathelm') {
    const great = hat === 'greathelm'
    blob(c, great ? [[52, 4], [60, -30], [58, -70], [50, -106], [30, -134], [2, -146], [-30, -138], [-52, -112], [-60, -70], [-54, -24], [-40, 8], [0, 14]] : [[48, -92], [44, -118], [26, -138], [-2, -147], [-32, -139], [-54, -114], [-60, -80], [-58, -44], [-70, -20], [-38, -22], [-26, -46], [-12, -78], [8, -90], [30, -93]])
    if (!great) { shape(c, [[42, -98], [51, -98], [60, -58], [55, -55], [47, -78]]); blob(c, [[2, -84], [18, -78], [26, -48], [36, -22], [24, -12], [8, -26], [-8, -52]]) }
    // A comb of stiff hair, or a spike
    if (look.seed % 2 || great) { limb(c, [[0, -140], [3, -166], [5, -188]], (k) => 6 * (1 - k) + 0.6); c.beginPath(); c.arc(1, -150, 5.4, 0, 7); c.fill() } else { const crest = spline([[34, -138], [18, -160], [-12, -170], [-44, -160], [-70, -132], [-84, -94], [-88, -58], [-72, -70], [-58, -104], [-34, -134], [0, -145]], { closed: true }); shape(c, crest); fur(c, crest, { long: (k, x, y) => (y < -100 || x < -72 ? 12 : 1), every: 2.6, lean: 0.4, droop: 0.2, seed: look.seed }) }
    cut(c, () => { curve(c, [[-56, -86], [-30, -100], [10, -104], [46, -98]], 2.6); for (let i = 0; i < 8; i++) { c.beginPath(); c.arc(-48 + i * 13, -92 - 10 * Math.sin((i / 7) * Math.PI), 1.7, 0, 7); c.fill() } if (great) { line(c, [[20, -84], [58, -82]], 5); for (let i = 0; i < 6; i++) { c.beginPath(); c.arc(38 + (i % 3) * 7, -48 + Math.floor(i / 3) * 12, 2, 0, 7); c.fill() } curve(c, [[8, -140], [14, -70], [10, 8]], 2) } }, 0.6)
  } else if (hat === 'scarf') {
    blob(c, [[46, -104], [38, -128], [10, -142], [-26, -138], [-52, -114], [-58, -82], [-44, -52], [-30, -44], [-16, -66], [4, -92], [26, -102]])
    for (const [x, y] of [[-96, -92], [-88, -44]]) shape(c, spline([[-50, -76], [lerp(-50, x, 0.6), lerp(-76, y, 0.5) - 8], [x, y - 8], [x - 6, y + 10], [lerp(-50, x, 0.6), lerp(-76, y, 0.5) + 10], [-46, -64]], { closed: true }))
    for (let i = 0; i < 7; i++) lock(c, [[34 - i * 4, -108], [46 - i * 3, -92], [44 - i * 4, -70 + rnd() * 10]], 1.6)
  } else if (hat === 'feather') {
    hair(c, { ...look, hat: 'shaggy' }, rnd)
    blob(c, [[104, -112], [70, -114], [44, -122], [36, -150], [6, -162], [-28, -154], [-42, -126], [-86, -120], [-112, -104], [-70, -102], [-20, -108], [40, -104], [80, -104]])
    const quill = spline([[-20, -134], [-58, -178], [-104, -192], [-150, -172], [-176, -132]], { fine: 9 })
    limb(c, quill, (k) => 15 * Math.sin(Math.PI * (0.12 + 0.86 * k)) + 0.6)
    fur(c, [...quill, ...[...quill].reverse()], { long: 13, every: 2.4, lean: 1, droop: 0.4 })
  } else if (hat) hair(c, look, rnd)
}

// Everything is where the neck is: 0,0. size: of the head
function drawFace(c, look) {
  let n = (look.seed ?? 1) * 37
  const rnd = () => hash(n++ * 1.31)
  const special = look.face && !['shifter'].includes(look.face)
  c.fillStyle = c.strokeStyle = INKED
  c.lineCap = c.lineJoin = 'round'
  if (special || look.cat) {
    creature(c, look, rnd)
    if (['tail', 'braids', 'mane'].includes(look.hat) && look.face === 'orc') {
      // Bound up high, the sides shaved
      for (let i = 0; i < 24; i++) { const x = -26 + rnd() * 18; lock(c, [[x, -112], [x - 12, -150 - rnd() * 14], [x - 44 - rnd() * 14, -152 - rnd() * 12], [x - 78 - rnd() * 24, -108 + rnd() * 40]], 6) }
      blob(c, [[-34, -114], [-36, -134], [-22, -140], [-10, -132], [-8, -114]], 5)
    } else if (['hood', 'helm', 'cap', 'greathelm'].includes(look.hat)) headwear(c, look, rnd)
    const [up, on] = look.cat ? [6, 0] : [0, 0]
    look.crown?.(brushFor(c, 7.1, 3 + on, -74 + up), (q) => q, 0.4)
    return
  }
  // Nobody has quite the same nose
  const vary = (points) => points.map(([x, y]) => [x + (x > 44 ? (hash(look.seed ?? 1) - 0.5) * (y < -48 && y > -70 ? 9 : 3) : 0), y])
  shape(c, spline(vary(look.child ? CHILD : look.woman ? WOMAN : MAN), { closed: true, fine: 6 }))
  const ear = look.ears || look.gnome || look.face === 'shifter'
  headwear(c, look, rnd)
  if (ear && look.hat !== 'hood') blob(c, [[-10, -80], [-20, -72], [-18, -58], [-8, -52], [-26, -64], [-52, -84], [look.gnome ? -66 : -84, look.gnome ? -96 : -112], [-46, -106], [-22, -92]], 6)
  if (look.beard) {
    const long = 8 + look.beard * 6.4
    const chin = [[48, -42], [54, -30], [52, -14], [44, -4 + long * 0.35], [32, 2 + long * 0.7], [18, long * 0.5], [8, -6], [-2, -30], [-8, -56], [4, -50], [16, -34], [32, -30]]
    blob(c, chin)
    fur(c, spline(chin, { closed: true }), { long: (k, x, y) => (y > -26 ? Math.min(24, 5 + long * 0.34) : 2.4), every: 1.7, lean: 0.35, droop: 0.9, seed: look.seed })
    lock(c, [[50, -50], [58, -46], [62, -38], [60, -30]], 3.4)
  }
  if (look.horns) for (const [x, k] of [[-18, 0.86], [8, 1]]) horn(c, [[x, -116], [x - 4 * k, -152 * (0.6 + 0.4 * look.horns)], [x - 34 * k, -182 * (0.6 + 0.4 * look.horns)], [x - 82 * look.horns * k, -190 * (0.6 + 0.4 * look.horns)], [x - 122 * look.horns * k, -168 * (0.6 + 0.4 * look.horns)]], 13 * look.horns * k)
  if (look.noose) limb(c, spline([[-30, 4], [-14, 18], [10, 22], [34, 18]]), (k) => 7.4 + 1.5 * Math.sin(k * 40))
  look.crown?.(brushFor(c, 7.1, 3, -78), (q) => q, 0.4)
}

// ── Bodies ───────────────────────────────────────────────────────────────────

function drawTorso(c, look, m) {
  const { b, P, C, N } = m
  let n = m.seed * 53
  const rnd = () => hash(n++ * 1.57)
  c.fillStyle = c.strokeStyle = INKED
  c.lineCap = c.lineJoin = 'round'
  const slim = look.woman ? 37 : 46
  const left = folded([[-14, N - 8], [-34, N + 15], [-52 * b, N + 27], [-66 * b, N + 50], [-64 * b, N + 96], [-55 * b, C + 14], [-slim * b, P - 64], [-(look.woman ? 53 : 49) * b, P - 6], [-54 * b, P + 60]], 1.5, m.seed)
  const right = folded([[52 * b, P + 60], [50 * b, P - 6], [slim * 0.96 * b, P - 66], [(look.woman ? 50 : 52) * b, C + 26], [(look.woman ? 65 : 58) * b, C - 16], [61 * b, N + 88], [59 * b, N + 56], [44 * b, N + 31], [30, N + 17], [12, N - 4]], 1.5, m.seed + 4)
  shape(c, [...left, ...right])
  const fine = look.coat || look.sashes
  if (fine) {
    // A collar that stands up
    shape(c, soften([[-34, N + 22], [-46, N - 34], [-8, N - 22], [2, N + 16]], 1)); shape(c, soften([[4, N + 18], [14, N - 22], [56, N - 16], [34, N + 28]], 1))
    cut(c, () => { curve(c, [[-6, N - 20], [-10, N + 14], [6, C - 26], [14, P - 60]], 2); curve(c, [[16, N - 20], [26, N + 22], [30, C - 10], [24, P - 60]], 2); curve(c, [[-30, N + 28], [-26, C - 50], [2, C + 10]], 1.8); curve(c, [[38, N + 30], [42, C - 40], [30, C + 8]], 1.8); for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(19, C - 6 + i * 26, 2.2, 0, 7); c.fill() } })
  } else if (look.robe >= 0.75) {
    blob(c, [[-40, N + 26], [-36, N + 4], [-18, N - 12], [12, N - 12], [32, N + 4], [38, N + 26], [0, N + 46]])
    cut(c, () => { curve(c, [[-30, N + 12], [0, N + 34], [30, N + 12]], 2.2); for (let i = 0; i < 5; i++) { const x = -34 + i * 17; curve(c, [[x, N + 48 + rnd() * 20], [x * 0.8 + 3, C], [x * 0.9, P - 40 - rnd() * 20]], 1.5) } })
  } else {
    blob(c, [[-32, N + 22], [-26, N - 2], [0, N - 10], [22, N - 2], [28, N + 22], [0, N + 30]])
    cut(c, () => { curve(c, [[-22, N + 8], [2, N + 58], [22, N + 8]], 2); for (let i = 0; i < 4; i++) { line(c, [[-6 + i, N + 24 + i * 11], [9 - i, N + 30 + i * 11]], 1.5); line(c, [[9 - i, N + 24 + i * 11], [-6 + i, N + 30 + i * 11]], 1.5) } curve(c, [[-50 * b, N + 60], [-44 * b, C], [-38 * b, P - 60]], 1.6); curve(c, [[46 * b, N + 62], [44 * b, C], [38 * b, P - 60]], 1.6) })
  }
  // A belt, and what hangs from it
  const belt = P - 26
  blob(c, [[-52 * b, belt - 9], [0, belt - 3], [51 * b, belt - 9], [52 * b, belt + 9], [0, belt + 15], [-53 * b, belt + 9]])
  cut(c, () => { curve(c, [[-50 * b, belt - 10], [0, belt - 4], [50 * b, belt - 10]], 1.8); curve(c, [[-50 * b, belt + 10], [0, belt + 16], [50 * b, belt + 10]], 1.8); c.strokeRect(8, belt - 7, 20, 22) })
  if (!look.child && look.robe < 0.75) {
    blob(c, [[-60 * b, belt + 4], [-44 * b, belt + 2], [-38 * b, belt + 34], [-48 * b, belt + 44], [-64 * b, belt + 40], [-68 * b, belt + 20]])
    cut(c, () => { curve(c, [[-65 * b, belt + 18], [-52 * b, belt + 24], [-40 * b, belt + 16]], 1.6) })
    if (m.seed % 2) limb(c, spline([[46 * b, belt + 4], [56 * b, belt + 30], [54 * b, belt + 62]]), (k) => 5.5 - 2 * k)
  }
  if (look.sash) { for (const [x, l] of [[-50, 92], [-40, 70]]) shape(c, [[x * b - 6, belt], ...hem([x * b - 18, belt + l], [x * b + 6, belt + l + 8], 9, m.seed + l, 5), [x * b + 8, belt]]); cut(c, () => { curve(c, [[-60 * b, N + 60], [-10, C - 10], [44 * b, P - 50]], 2.4); curve(c, [[-60 * b, N + 86], [-14, C + 14], [40 * b, P - 32]], 2.4) }) }
  if (look.pack) {
    blob(c, [[-46 * b, N + 40], [-86 * b, N + 20], [-132 * b, N + 44], [-146 * b, C - 10], [-138 * b, P - 60], [-96 * b, P - 34], [-50 * b, P - 60]])
    limb(c, [[-154 * b, N + 22], [-100 * b, N + 8], [-46 * b, N + 20]], () => 21)
    for (const [x, y, r] of [[-150, -6, 15], [-140, 46, 12]]) { c.beginPath(); c.arc(x * b, C + y, r, 0, 7); c.fill(); limb(c, [[x * b, C + y], [x * b - 6, C + y + 40]], () => 3) }
    cut(c, () => { curve(c, [[-140 * b, C + 6], [-96 * b, C + 18], [-54 * b, C + 4]], 2.4); curve(c, [[-96 * b, N + 40], [-100 * b, C + 20], [-94 * b, P - 40]], 2.4) })
  }
  if (look.hump) {
    // Bent and overgrown
    const back = spline([[-6, N - 20], [-60 * b, N - 26], [-118 * b, N + 20], [-146 * b, N + 96], [-124 * b, C + 24], [-70 * b, P - 40], [-20, P - 20], [0, C]], { closed: true })
    shape(c, back)
    for (const [long, seed] of [[52, 1], [34, 5]]) fur(c, back, { long: (k, x) => (x < -24 ? long : 2), every: 3.2, lean: 0.5, droop: 0.9, seed: m.seed + seed })
  }
  if (look.leather || look.furs) {
    // A pelt across the shoulders
    const pelt = spline([[-74 * b, N + 60], [-82 * b, N + 34], [-50 * b, N + 8], [-6, N - 4], [34, N + 8], [68 * b, N + 38], [66 * b, N + 66], [30, N + 58], [-14, N + 72], [-50 * b, N + 86]], { closed: true })
    shape(c, pelt)
    fur(c, pelt, { long: 22, every: 2.6, lean: 0.7, droop: 0.7, seed: m.seed })
  }
}

function drawArm(c, look, m, { E, W, F }) {
  const { b } = m
  const thick = 0.55 + 0.45 * b
  c.fillStyle = c.strokeStyle = INKED
  c.lineCap = c.lineJoin = 'round'
  const wide = look.sleeves || look.robe >= 0.9
  const bone = spline([[0, 0], [lerp(0, E[0], 0.5) - 2, E[1] * 0.5], E, [lerp(E[0], W[0], 0.5), lerp(E[1], W[1], 0.5)], W], { fine: 12 })
  limb(c, bone, (k) => thick * (lerp(25, 15, k ** 0.8) + (0.5 + 1.5 * Math.exp(-(((k - 0.52) * 9) ** 2))) * Math.sin(k * 61 + m.seed) + 2.6 * Math.exp(-(((k - 0.24) * 5) ** 2)) + 2.2 * Math.exp(-(((k - 0.66) * 7) ** 2))))
  c.beginPath(); c.arc(0, 4, 24.5 * thick, 0, 7); c.fill()
  // The hand, at ease
  const s = 1 + 0.12 * (thick - 1)
  const [wx, wy] = W
  const l = (F[1] - W[1]) / 78
  blob(c, [[wx - 11 * s, wy - 6], [wx - 12 * s, wy + 14 * l], [wx - 9 * s, wy + 34 * l], [wx + 4, wy + 40 * l], [wx + 15 * s, wy + 31 * l], [wx + 14 * s, wy + 10 * l], [wx + 11 * s, wy - 6]])
  const claw = look.claws ? 12 : 0
  for (const [x, u, v, w] of [[-7, -6, 69, 5.4], [-1.5, 0, 76, 5.6], [4, 6, 75, 5.4], [9, 12, 67, 5]]) { limb(c, spline([[wx + x * s, wy + 28 * l], [wx + u * s - 2, wy + 50 * l], [wx + u * s + 3, wy + (v - 8) * l], [wx + u * s + 8, wy + v * l]], { fine: 6 }), (k) => w * s * (1 - 0.32 * k)); if (claw) lock(c, [[wx + u * s + 7, wy + v * l - 4], [wx + u * s + 11, wy + v * l + claw * 0.5], [wx + u * s + 10, wy + v * l + claw]], 3.4) }
  limb(c, spline([[wx + 12 * s, wy + 10 * l], [wx + 20 * s, wy + 22 * l], [wx + 22 * s, wy + 38 * l], [wx + 19 * s, wy + 49 * l]], { fine: 6 }), (k) => 5.4 * s * (1 - 0.35 * k))
  if (wide) {
    // Sleeves wide enough to hide something in
    const drop = 30 + 26 * hash(m.seed)
    shape(c, [...folded([[E[0] - 22 * thick, E[1] - 40], [E[0] - 30 * thick, lerp(E[1], W[1], 0.4)], [W[0] - 44 * thick, W[1] + drop * 0.4]], 2, m.seed), ...hem([W[0] - 46 * thick, W[1] + drop * 0.5], [W[0] + 26 * thick, W[1] + 10], 6, m.seed, 8), ...folded([[W[0] + 25 * thick, W[1] + 4], [E[0] + 24 * thick, lerp(E[1], W[1], 0.35)], [E[0] + 19 * thick, E[1] - 40]], 1.6, m.seed + 2)])
    cut(c, () => { curve(c, [[E[0] - 6, E[1] - 10], [E[0] - 14, lerp(E[1], W[1], 0.6)], [W[0] - 24, W[1] + drop * 0.3]], 1.6); curve(c, [[W[0] - 42 * thick, W[1] + drop * 0.24], [W[0] - 8, W[1] + 8], [W[0] + 23 * thick, W[1] - 4]], 2) })
  } else {
    // A cuff turned back
    blob(c, [[W[0] - 21 * thick, W[1] - 34], [W[0] + 20 * thick, W[1] - 38], [W[0] + 23 * thick, W[1] - 4], [W[0] + 18 * thick, W[1] + 2], [W[0] - 19 * thick, W[1] + 5], [W[0] - 24 * thick, W[1] - 4]], 5)
    cut(c, () => { curve(c, [[W[0] - 20 * thick, W[1] - 32], [W[0], W[1] - 28], [W[0] + 19 * thick, W[1] - 36]], 1.8) })
    if (look.leather || look.bracers || look.pads) { for (let i = 0; i < 3; i++) { const y = lerp(E[1], W[1], 0.3 + i * 0.17); const x = lerp(E[0], W[0], 0.3 + i * 0.17); blob(c, [[x - 25 * thick, y - 5], [x + 23 * thick, y - 7], [x + 24 * thick, y + 3], [x - 24 * thick, y + 6]], 4); cut(c, () => line(c, [[x - 20 * thick, y + 7], [x + 20 * thick, y + 5]], 1.5)) } }
  }
  cut(c, () => { for (const [x, y] of [[-8, 0], [6, 9], [-3, 18]]) curve(c, [[E[0] + x - 9, E[1] + y - 6], [E[0] + x, E[1] + y], [E[0] + x + 9, E[1] + y - 4]], 1.5) }, 0.35)
  if (look.pads) {
    // Plates over the shoulder, each under the one above
    for (let i = 3; i >= 0; i--) { const y = -28 + i * 20; const w = (39 - i * 3) * thick; shape(c, spline([[-w - 5, y + 22], [-w, y - 2], [-w * 0.5, y - 17], [w * 0.4, y - 17], [w + 1, y], [w + 7, y + 20], [w * 0.4, y + 15], [-w * 0.3, y + 17]], { closed: true, fine: 6 })); cut(c, () => { curve(c, [[-w, y + 18], [-w * 0.2, y + 14], [w * 0.5, y + 13], [w + 2, y + 16]], 1.8); for (const x of [-0.7, 0.7]) { c.beginPath(); c.arc(w * x, y + 8, 1.8, 0, 7); c.fill() } }) }
    if (m.seed % 3 === 0) for (const [x, a] of [[-22, -0.4], [2, 0], [24, 0.4]]) lock(c, [[x * thick, -40], [x * thick + a * 14, -56], [x * thick + a * 36, -74]], 6)
  }
}

function drawLeg(c, look, m) {
  const { b, legs } = m
  const t = 0.5 + 0.5 * b
  const [K, A] = [222 * legs, 434 * legs]
  c.fillStyle = c.strokeStyle = INKED
  c.lineCap = 'round'
  limb(c, spline([[0, -14], [1, K * 0.5], [5, K], [1, lerp(K, A, 0.4)], [0, A + 8]], { fine: 13 }), (k) => t * ((k < 0.5 ? lerp(39, 26, k / 0.5) - 19 * Math.max(0, 1 - k / 0.2) ** 1.6 : lerp(26, 17.5, (k - 0.5) / 0.5) + 5 * Math.sin(Math.PI * Math.min(1, (k - 0.5) / 0.34))) + 0.7 * Math.sin(k * 44 + m.seed)))
  if (look.barefoot) return
  // Boots, folded over below the knee
  const top = K + 46 * legs
  blob(c, [[-31 * t, top - 8], [0, top - 15], [31 * t, top - 9], [35 * t, top + 24], [24 * t, top + 33], [2, top + 24], [-22 * t, top + 34], [-36 * t, top + 22]], 5)
  limb(c, spline([[1, top + 10], [0, lerp(top, A, 0.5)], [0, A + 10]], { fine: 14 }), (k) => t * (lerp(27, 21, k) + 1.5 * Math.sin(k * 21 + m.seed * 2) * (0.4 + k)))
  cut(c, () => { curve(c, [[-32 * t, top + 24], [0, top + 18], [32 * t, top + 24]], 1.7); for (const y of [0.4, 0.62, 0.8]) curve(c, [[-19 * t, lerp(top, A, y)], [2, lerp(top, A, y) + 6], [19 * t, lerp(top, A, y) - 1]], 1.4) }, 0.35)
  if (m.seed % 2) { const y = lerp(top, A, 0.52); blob(c, [[-25 * t, y - 5], [25 * t, y - 3], [30 * t, y + 4], [-25 * t, y + 6]], 4); c.fillRect(20 * t, y - 7, 11, 13) }
}
function drawShoe(c, look, m) {
  const t = 0.62 + 0.38 * m.b
  c.fillStyle = c.strokeStyle = INKED
  c.lineCap = 'round'
  if (look.barefoot) {
    blob(c, [[-13 * t, -14], [13 * t, -12], [30 * t, 14], [58 * t, 30], [70 * t, 38], [62 * t, 44], [20, 43], [-10 * t, 44], [-19 * t, 34], [-16 * t, 12]])
    for (let i = 0; i < 4; i++) { c.beginPath(); c.ellipse((58 + i * 5) * t, 37 + i * 1.4, 7, 5, 0.3, 0, 7); c.fill(); if (look.claws) lock(c, [[(62 + i * 5) * t, 36 + i], [(74 + i * 4) * t, 37 + i], [(82 + i * 4) * t, 44]], 3.4) }
    return
  }
  blob(c, [[-20 * t, -20], [18 * t, -20], [24 * t, 2], [42 * t, 17], [66 * t, 24], [82 * t, 32], [84 * t, 41], [70 * t, 44], [40 * t, 43], [20 * t, 38], [8 * t, 37], [6 * t, 44], [-20 * t, 44], [-23 * t, 28], [-19 * t, 6]], 6)
  shape(c, [[-21 * t, 36], [7 * t, 36], [6 * t, 45], [-20 * t, 45]])
  cut(c, () => { curve(c, [[-20 * t, 30], [12 * t, 33], [46 * t, 38], [80 * t, 39]], 1.6); curve(c, [[-10 * t, 0], [10 * t, 6], [28 * t, 6]], 1.4); for (let i = 0; i < 3; i++) line(c, [[(14 + i * 9) * t, 6 + i * 5], [(26 + i * 9) * t, 2 + i * 6]], 1.4) }, 0.4)
}

// A robe or a skirt, from the belt to the hem
function drawRobe(c, look, m) {
  const { b, P } = m
  const long = lerp(60, -P - 8, Math.min(1, look.robe))
  const y = P - 24 + long + 22
  const w = 58 * b + 58 * look.robe * (look.woman ? 1.1 : 1)
  c.fillStyle = c.strokeStyle = INKED
  c.lineCap = 'round'
  const torn = /blight|SURV/.test(look.name ?? '') || look.torn ? 26 : look.robe > 0.75 ? 7 : 5
  shape(c, [...folded([[-38 * b, P - 54], [-51 * b, P + 4], [-lerp(56 * b, w, 0.55), lerp(P, y, 0.5)], [-w, y - 6]], 2.2, m.seed), ...hem([-w - 2, y - 3], [w, y - 5], torn, m.seed, 19), ...folded([[w, y - 8], [lerp(54 * b, w, 0.5), lerp(P, y, 0.5)], [50 * b, P + 4], [38 * b, P - 54]], 2.2, m.seed + 3)])
  cut(c, () => { for (let i = 0; i < 8; i++) { const k = (i + 0.5) / 8 - 0.5; curve(c, [[k * 74 * b, P + 12 + 40 * hash(m.seed + i)], [k * (74 * b + w * 0.6), lerp(P, y, 0.6)], [k * w * 1.9, y - 14 - 40 * hash(m.seed * 3 + i)]], 1.7) } if (torn < 20) { curve(c, [[-w + 5, y - 20], [0, y - 9], [w - 5, y - 22]], 1.8) } }, 0.34)
  if (look.apron) cut(c, () => { curve(c, [[-26 * b, P - 20], [-34 * b, lerp(P, y, 0.5)], [-40 * b, y - 60], [0, y - 52], [40 * b, y - 62], [32 * b, lerp(P, y, 0.5)], [24 * b, P - 20]], 2.4) }, 0.5)
}
// What a soldier wears instead: strips of leather
function drawStrips(c, look, m) {
  const { b, P } = m
  c.fillStyle = c.strokeStyle = INKED
  for (let i = 0; i < 9; i++) { const x = lerp(-42 * b, 40 * b, i / 8); const out = x * 1.42; const y = P + 66 + 18 * hash(m.seed + i) + (look.robe ?? 0) * 130; shape(c, [[x - 9 * b, P - 34], [x + 9 * b, P - 34], [out + 9 * b, y - 10], [out, y + 6], [out - 9 * b, y - 10]]) ; cut(c, () => { line(c, [[x + 8 * b, P], [out + 9 * b, y - 12]], 1.7); c.beginPath(); c.arc(out, y - 16, 2.4, 0, 7); c.fill() }) }
}
const hemOf = (look, m) => lerp(m.P + 60, -70, look.coat)
function drawCoatBack(c, look, m) {
  const { b, P } = m
  const y = hemOf(look, m)
  c.fillStyle = c.strokeStyle = INKED
  shape(c, [...folded([[-48 * b, P - 50], [-60 * b, P + 40], [-92 * b, lerp(P, y, 0.6)], [-124 * b, y - 6]], 2.4, m.seed), [-118 * b, y + 4], [-84 * b, y + 26], [-52 * b, y + 46], ...folded([[-49 * b, y + 30], [-40 * b, y - 40], [-26 * b, lerp(P, y, 0.5)], [10 * b, P + 20], [14, P - 50]], 1.6, m.seed + 5)])
  shape(c, [[-36 * b, P + 40], [4, P + 40], [-2, y - 60], [-10 * b, y - 8], [-32 * b, y + 2], [-26 * b, y - 60]])
  cut(c, () => { curve(c, [[-40 * b, P + 10], [-62 * b, lerp(P, y, 0.55)], [-84 * b, y + 10]], 1.8); if (look.pattern) for (let i = 0; i < 9; i++) { c.beginPath(); c.arc(-114 * b + i * 8 * b, y - 12 + i * 4.6, 2.6, 0, 7); c.fill() } })
}
function drawCoatFront(c, look, m) {
  const { b, P } = m
  const y = hemOf(look, m)
  c.fillStyle = c.strokeStyle = INKED
  shape(c, [...folded([[20 * b, P - 50], [26 * b, P + 40], [22 * b, lerp(P, y, 0.6)], [16 * b, y - 34]], 1.6, m.seed), [38 * b, y - 26], [66 * b, y + 2], [84 * b, y + 36], ...folded([[86 * b, y + 20], [78 * b, lerp(P, y, 0.6)], [62 * b, P + 40], [49 * b, P - 50]], 2, m.seed + 5)])
}
// long: how far down it goes from the shoulders
function drawCape(c, look, m) {
  const { b, N } = m
  const y = Math.min(-6, N + 44 + look.cape * 14.4 * m.trunk)
  c.fillStyle = c.strokeStyle = INKED
  shape(c, [...folded([[-20, N + 2], [-62 * b, N + 24], [-84 * b, N + 70], [-108 * b, lerp(N, y, 0.45)], [-142 * b, lerp(N, y, 0.75)], [-176 * b, y - 8]], 2.6, m.seed), ...hem([-178 * b, y - 6], [-22 * b, y - 26], 15, m.seed, 14), ...folded([[-18 * b, y - 50], [2 * b, lerp(N, y, 0.5)], [26, N + 60], [16, N + 4]], 2, m.seed + 3)])
  cut(c, () => { for (let i = 0; i < 6; i++) { const k = i / 5; curve(c, [[lerp(-70, 10, k) * b, N + 80 + 30 * hash(i)], [lerp(-104, -10, k) * b, lerp(N, y, 0.6)], [lerp(-154, -34, k) * b, y - 50]], 2) } }, 0.34)
}
// Hair that hangs free, from the crown of the head down the back
function drawLocks(c, look, m) {
  let n = m.seed * 71
  const rnd = () => hash(n++ * 1.43)
  const long = (look.hair ?? 27) * 15 * (look.child ? 0.8 : 1)
  c.fillStyle = c.strokeStyle = INKED
  if (look.hat === 'braids') for (let i = 0; i < 4; i++) {
    const x = -44 + i * 12
    const way = spline([[x + 6, -78], [x - 10, -20], [x - 16 + i * 4, long * 0.4], [x - 22 + i * 7, long * 0.86 - i * 18]], { fine: 12 })
    limb(c, way, (k) => 7.6 + 2.6 * Math.abs(Math.sin(k * 26)) - 3 * k)
    const [ex, ey] = way.at(-1); for (let j = 0; j < 5; j++) lock(c, [[ex, ey - 4], [ex + (j - 2) * 3, ey + 14], [ex + (j - 2) * 6, ey + 28]], 2.6)
  } else {
    const thin = look.hat === 'tail'
    const N1 = thin ? 14 : 46
    for (let i = 0; i < N1; i++) {
      const k = rnd()
      const x = thin ? -52 + k * 8 : lerp(-52, -14, k)
      const l = long * (0.7 + 0.42 * rnd()) * (thin ? 0.9 : 1)
      const drift = (rnd() - 0.5) * (thin ? 24 : 38)
      lock(c, [[x, -96 + rnd() * 20], [x - 12 + drift * 0.2, -40], [x - 16 + drift * 0.5, l * 0.36], [x - 22 + drift, l * 0.7], [x - 20 + drift * 1.4 + rnd() * 10, l]], thin ? 5 : 6.4)
    }
  }
}

// ── What they carry ──────────────────────────────────────────────────────────
// Upwards from the hand, which is at 0,0. 520 is a metre.

const wrapped = (c, from, to, w) => { c.fillRect(-w, Math.min(from, to), w * 2, Math.abs(to - from)); cut(c, () => { for (let y = Math.min(from, to) + 7; y < Math.max(from, to); y += 10) line(c, [[-w - 1, y + 4], [w + 1, y - 3]], 1.6) }, 0.45) }
const bladeOf = (c, long, w, { from = -34, point = 60 } = {}) => { shape(c, [[-w, from], [-w * 0.92, -long + point], [-w * 0.55, -long + point * 0.4], [0, -long], [w * 0.55, -long + point * 0.4], [w * 0.92, -long + point], [w, from]]); cut(c, () => line(c, [[0, from - 14], [0, -long + point * 1.6]], w * 0.34), 0.5) }
const pommel = (c, y, r = 9) => { c.beginPath(); c.ellipse(0, y, r, r * 0.86, 0, 0, 7); c.fill(); c.beginPath(); c.arc(0, y + r, r * 0.4, 0, 7); c.fill() }
const axeHead = (c, y, side, k) => {
  blob(c, [[0, y - 20 * k], [side * 22 * k, y - 26 * k], [side * 58 * k, y - 62 * k], [side * 84 * k, y - 84 * k], [side * 104 * k, y - 34 * k], [side * 108 * k, y + 16 * k], [side * 92 * k, y + 78 * k], [side * 76 * k, y + 88 * k], [side * 52 * k, y + 38 * k], [side * 22 * k, y + 22 * k], [0, y + 22 * k]], 6)
  cut(c, () => { curve(c, [[side * 82 * k, y - 66 * k], [side * 94 * k, y], [side * 78 * k, y + 70 * k]], 2.4); curve(c, [[side * 30 * k, y - 10 * k], [side * 48 * k, y], [side * 32 * k, y + 12 * k]], 2) }, 0.5)
}
const shaft = (c, from, to, w, seed, crook = 2) => limb(c, spline(Array.from({ length: 9 }, (_, i) => [(hash(seed + i) - 0.5) * crook, lerp(from, to, i / 8)]), { fine: 8 }), (k) => w * (1 - 0.12 * k) + 0.5 * Math.sin(k * 40 + seed))
const THINGS = {
  sword: { long: 500, box: [-66, -510, 66, 92], draw(c) { bladeOf(c, 500, 11.5); shape(c, spline([[-58, -40], [-50, -27], [-14, -24], [14, -24], [50, -27], [58, -40], [44, -36], [0, -38], [-44, -36]], { closed: true, fine: 5 })); wrapped(c, -26, 48, 6.6); pommel(c, 57) } },
  rapier: { long: 520, box: [-56, -530, 56, 92], draw(c) { bladeOf(c, 520, 4.6, { point: 90 }); c.lineWidth = 3.4; curve(c, [[-46, -30], [0, -26], [44, -34]]); curve(c, [[4, -30], [38, -14], [34, 26], [4, 46]]); curve(c, [[2, -44], [28, -34], [24, -8], [2, 4]]); curve(c, [[-2, -42], [-24, -32], [-20, -12], [-2, -6]]); wrapped(c, -26, 44, 5.2); pommel(c, 53, 8) } },
  falchion: { long: 700, box: [-120, -720, 110, 130], draw(c) { shape(c, spline([[-14, -40], [-18, -240], [-38, -470], [-90, -700], [-10, -640], [34, -520], [40, -360], [22, -180], [15, -40]], { closed: true, fine: 9 })); cut(c, () => curve(c, [[0, -70], [4, -300], [-14, -520], [-48, -640]], 4), 0.5); shape(c, [[-44, -46], [-34, -28], [34, -28], [44, -46], [0, -40]]); wrapped(c, -30, 90, 8.5); pommel(c, 100, 12) } },
  knife: { long: 190, box: [-34, -200, 34, 66], draw(c) { shape(c, spline([[-8, -20], [-9, -110], [-2, -190], [7, -130], [8, -20]], { closed: true, fine: 6 })); c.fillRect(-20, -26, 40, 7); wrapped(c, -20, 38, 6); pommel(c, 44, 7) } },
  axe: { long: 390, box: [-90, -430, 130, 150], draw(c, m) { shaft(c, 130, -385, 7.4, m.seed); axeHead(c, -322, 1, 1); shape(c, spline([[0, -338], [-46, -344], [-66, -322], [-46, -304], [0, -306]], { closed: true, fine: 5 })); for (const y of [-352, -292]) c.fillRect(-11, y, 22, 8); wrapped(c, 60, 116, 8.4) } },
  // A long haft, and a head that curves down to a point on both sides
  pickaxe: { long: 470, box: [-230, -520, 230, 190], draw(c, m) {
    shaft(c, 170, -462, 9, m.seed)
    shape(c, spline([[-212, -350], [-150, -418], [-70, -458], [0, -470], [70, -458], [146, -420], [204, -358], [134, -398], [62, -424], [0, -430], [-62, -424], [-138, -396]], { closed: true, fine: 7 }))
    blob(c, [[-17, -482], [17, -482], [20, -450], [15, -412], [-15, -412], [-20, -450]])
    cut(c, () => { curve(c, [[-150, -404], [-74, -440], [-26, -448]], 2); curve(c, [[150, -406], [74, -440], [26, -448]], 2) }, 0.5)
  } },
  // A smith's: short, with a heavy square face and a blunt peen
  hammer: { long: 300, box: [-90, -350, 90, 90], draw(c, m) {
    shaft(c, 78, -296, 8.4, m.seed, 1)
    shape(c, [[-62, -322], [-54, -330], [-18, -326], [18, -328], [40, -318], [66, -300], [68, -290], [40, -274], [18, -262], [-18, -264], [-54, -260], [-62, -268]])
    c.fillRect(-11, -338, 22, 14)
    cut(c, () => { line(c, [[-46, -324], [-46, -266]], 2.4); curve(c, [[-14, -318], [-12, -294], [-14, -270]], 2) }, 0.5)
    wrapped(c, 16, 70, 9.4)
  } },
  greataxe: { long: 560, box: [-190, -650, 190, 210], draw(c, m) { shaft(c, 190, -560, 10, m.seed); axeHead(c, -450, 1, 1.5); axeHead(c, -450, -1, 1.36); shape(c, [[-9, -556], [0, -632], [9, -556]]); for (const y of [-500, -402]) c.fillRect(-15, y, 30, 10); wrapped(c, 60, 150, 11) } },
  wand: { long: 150, box: [-16, -170, 16, 50], draw(c, m) { limb(c, spline([[0, 34], [2, -40], [-2, -100], [1, -156]]), (k) => 5 - 3.2 * k + 0.7 * Math.sin(k * 30 + m.seed)); c.beginPath(); c.arc(0, 32, 6.5, 0, 7); c.fill() } },
  letter: { long: 80, box: [-66, -120, 66, 40], draw(c) { shape(c, [[-52, 14], [-46, -96], [50, -104], [56, 6]]); cut(c, () => { for (let i = 0; i < 7; i++) line(c, [[-38, -80 + i * 11], [(i === 6 ? 4 : 38), -84 + i * 11]], 1.8) }, 0.6); c.beginPath(); c.arc(32, -2, 8, 0, 7); c.fill() } },
  vial: { long: 70, box: [-26, -84, 26, 34], draw(c) { blob(c, [[-6, -46], [-7, -26], [-17, -6], [-15, 14], [0, 20], [15, 14], [17, -6], [7, -26], [6, -46]]); c.fillRect(-9, -50, 18, 6); c.fillRect(-5.5, -62, 11, 13); cut(c, () => curve(c, [[-10, -4], [-9, 8], [-2, 14]], 2.4), 0.6) } },
  staff: { long: 460, upright: true, box: [-80, -580, 80, 560], draw(c, m) { shaft(c, 545, -440, 10, m.seed, 14); limb(c, spline([[0, -420], [-14, -470], [-34, -500], [-30, -544], [4, -558], [32, -536], [30, -506], [10, -498]], { fine: 8 }), (k) => 9.5 - 6 * k); limb(c, spline([[2, -400], [18, -440], [14, -470]]), (k) => 5 - 3 * k); cut(c, () => { for (let i = 0; i < 12; i++) { const y = 480 - i * 74; curve(c, [[-5, y], [1, y - 24], [-2, y - 46]], 1.5) } }, 0.45); wrapped(c, -30, 40, 11) } },
  spear: { long: 600, upright: true, box: [-60, -720, 60, 560], draw(c, m) { shaft(c, 545, -600, 6.6, m.seed); shape(c, spline([[-7, -598], [-21, -630], [-12, -672], [0, -712], [12, -672], [21, -630], [7, -598]], { closed: true, fine: 6 })); cut(c, () => line(c, [[0, -612], [0, -694]], 2.4), 0.5); wrapped(c, -600, -556, 8.6); for (let i = 0; i < 7; i++) limb(c, spline([[0, -566], [12 + i * 2, -550 + i * 3], [16 + i * 3, -520 + i * 4], [10 + i * 4, -490 + i * 5]]), (k) => 2.6 * (1 - k) + 0.4) } },
  rod: { long: 470, upright: true, box: [-80, -640, 80, 560], draw(c, m) { shaft(c, 545, -470, 8.4, m.seed, 3); for (const y of [-466, -420, 400, 536]) blob(c, [[-13, y - 6], [13, y - 6], [15, y], [13, y + 6], [-13, y + 6], [-15, y]], 4); for (const s of [-1, 1]) limb(c, spline([[s * 6, -468], [s * 36, -500], [s * 40, -550], [s * 20, -592]], { fine: 8 }), (k) => 6.4 - 5 * k); shape(c, [[0, -628], [17, -580], [13, -520], [0, -492], [-13, -520], [-17, -580]]); cut(c, () => { line(c, [[0, -624], [-3, -574], [0, -496]], 2); line(c, [[-16, -578], [-3, -574], [16, -580]], 2) }, 0.6) } },
  lantern: { long: 110, upright: true, hangs: true, box: [-60, -30, 60, 220], draw(c) { c.lineWidth = 4.4; curve(c, [[-3, 0], [-22, 18], [-24, 48]]); curve(c, [[3, 0], [22, 18], [24, 48]]); blob(c, [[-14, 40], [14, 40], [38, 62], [42, 72], [-42, 72], [-38, 62]], 4); c.fillRect(-38, 70, 76, 9); c.fillRect(-38, 172, 76, 12); for (const x of [-32, -11, 11, 32]) { c.lineWidth = 4; line(c, [[x, 74], [x, 176]]) } c.fillRect(-46, 182, 92, 8); shape(c, spline([[0, 112], [9, 138], [7, 158], [-7, 158], [-9, 138]], { closed: true, fine: 5 })) } },
}
function drawShield(c, m) {
  c.fillStyle = c.strokeStyle = INKED
  blob(c, Array.from({ length: 22 }, (_, i) => { const a = (i / 22) * Math.PI * 2; const r = 138 + 5 * (hash(m.seed + i) - 0.5); return [Math.cos(a) * r * 0.72, Math.sin(a) * r] }))
  cut(c, () => { c.lineWidth = 3; c.beginPath(); c.ellipse(0, 0, 88, 124, 0, 0, 7); c.stroke(); c.beginPath(); c.ellipse(0, 0, 26, 36, 0, 0, 7); c.stroke(); for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; c.beginPath(); c.arc(Math.cos(a) * 94, Math.sin(a) * 131, 2.6, 0, 7); c.fill() } for (const x of [-52, -18, 18, 52]) line(c, [[x, -Math.sqrt(1 - (x / 88) ** 2) * 118], [x, -44]], 1.6) }, 0.45)
}

// Only a weapon, for somebody whose own drawing has none. 520 of its units are a metre.
export function weaponSheet(kind, fine = 1.2) {
  const { long, box: [x0, y0, x1, y1], draw } = THINGS[kind]
  const picture = document.createElement('canvas')
  picture.width = Math.ceil((x1 - x0) * fine)
  picture.height = Math.ceil((y1 - y0) * fine)
  const c = picture.getContext('2d')
  c.scale(fine, fine); c.translate(-x0, -y0)
  c.fillStyle = c.strokeStyle = INKED
  c.lineCap = c.lineJoin = 'round'
  draw(c, { seed: 1 })
  return { size: [picture.width, picture.height], scale: fine, picture, parts: { weapon: { at: [0, 0], box: [x0, y0, x1 - x0, y1 - y0], joints: [[0, 0], [0, -long]] } } }
}

// All parts of somebody, on one canvas. fine: pixels to a unit.
const made = new WeakMap()
// only: the names of the parts that are needed, or how they begin.
export function tailor(look, stage, { fine = 1.2, only } = {}) {
  if (!made.has(stage)) made.set(stage, new Map())
  const known = made.get(stage)
  const key = `${JSON.stringify(look, (k, v) => (typeof v === 'function' ? v.toString().length + v.name : v))}${fine}${only ?? ''}`
  if (known.has(key)) return known.get(key)
  const m = measure(look)
  const { b, P, C, N, hip, legs, trunk } = m
  const reach = look.lanky ? 1.32 : look.child ? 0.84 : look.gnome ? 0.8 : 1
  const [E, W, F] = [[-9, 150 * reach], [10, 288 * reach], [20, 288 * reach + 78 * (look.lanky ? 1.4 : reach)]]
  const parts = {}
  // box: [x, y, wide, high] around what is drawn there, joints in the whole drawing
  const add = (name, joints, [x0, y0, x1, y1], draw, [ox, oy] = [0, 0]) => { if (only && !only.some((o) => name.startsWith(o))) return; parts[name] = { joints: joints.map(([x, y]) => [x + ox, y + oy]), box: [x0 + ox, y0 + oy, x1 - x0, y1 - y0], draw, from: [ox, oy] } }
  const h = m.head
  add('head', [[0, 0], [-2, -128 * h]], [-190 * h, -300 * h, 150 * h, (look.beard ? 130 : 50) * h], (c) => { c.scale(h, h); drawFace(c, look) }, [0, N])
  const bulk = look.hump ? 260 : look.pack ? 190 : 110
  add('torso', [[0, P], [2, C], [0, N]], [-bulk * b, N - 60, 105 * b, P + 120], (c) => drawTorso(c, look, m))
  add('arm', [[0, 0], E, W, F], [-75 * b, -84, 75 * b, F[1] + 60], (c) => drawArm(c, look, m, { E, W, F }))
  add('leg', [[0, 0], [5, 222 * legs], [0, 434 * legs]], [-56 * b, -58, 56 * b, 434 * legs + 26], (c) => drawLeg(c, look, m))
  add('shoe', [[0, 0], [62, 36]], [-34, -30, 120, 54], (c) => drawShoe(c, look, m))
  const tails = []
  const hang = (name, joints, box, draw, how, from) => { add(name, joints, box, draw, from); tails.push({ part: name, ...how }) }
  const down = (x0, y0, x1, y1, n = 3) => Array.from({ length: n + 1 }, (_, i) => [lerp(x0, x1, i / n), lerp(y0, y1, i / n)])
  if (look.cape) { const y = Math.min(-6, N + 44 + look.cape * 14.4 * trunk); hang('cape', down(-40 * b, N + 40, -100 * b, y - 20), [-215 * b, N - 14, 60 * b, Math.min(20, y + 50)], (c) => drawCape(c, look, m), { from: 'back', side: -1 }) }
  if (look.coat) { const y = hemOf(look, m); hang('back', down(-34 * b, P - 30, -82 * b, y), [-140 * b, P - 60, 30, y + 60], (c) => drawCoatBack(c, look, m), { side: -1 }); hang('front', down(40 * b, P - 30, 66 * b, y), [0, P - 60, 104 * b, y + 60], (c) => drawCoatFront(c, look, m), { side: 1 }) }
  else if (look.robe >= 0.28 && !look.strips) { const y = P - 2 + lerp(60, -P - 8, Math.min(1, look.robe)); const w = 58 * b + 58 * look.robe * 1.1 + 24; hang('robe', down(0, P - 24, 0, y - 10), [-w, P - 60, w, Math.min(24, y + 44)], (c) => drawRobe(c, look, m), { stiff: 1.6, half: [0, 1, 2, 3].map((i) => lerp(50 * b, w - 24, i / 3)) }) }
  else hang('strips', [[0, P - 30], [0, P + 60]], [-90 * b, P - 50, 90 * b, P + 130 + (look.robe ?? 0) * 130], (c) => drawStrips(c, look, m), { stiff: 3 })
  if (['long', 'braids', 'tail'].includes(look.hat)) { const l = (look.hair ?? 27) * 15; hang('locks', [[-30, -84], [-44, l * 0.25], [-52, l * 0.6], [-54, l * 0.95]].map(([x, y]) => [x * h, y]), [-130 * h, -130 * h, 50 * h, l * 1.3 + 40], (c) => { c.scale(h, 1); drawLocks(c, look, m) }, { from: 'head', thin: look.pale ? 0.5 : 1, stiff: 0.8 }, [0, N]) }
  if (look.lash) {
    // A tail, curled up behind them. barb: with a sting
    const { barb } = look.lash
    const long = look.lash.long * 0.62
    const way = [[-30 * b, P + 4]]
    for (let i = 0; i < 20; i++) { const a = 0.85 - 2.9 * (i / 20) ** 1.3; const [x, y] = way.at(-1); way.push([x - Math.cos(a) * long * 0.83, y + Math.sin(a) * long * 0.83]) }
    hang('lash', [0, 5, 10, 15, 20].map((i) => way[i]), [Math.min(...way.map(([x]) => x)) - 60, Math.min(...way.map(([, y]) => y)) - 60, 30, Math.max(...way.map(([, y]) => y)) + 60], (c) => {
      c.fillStyle = INKED
      limb(c, spline(way, { fine: 4 }), (k) => (barb ? 19 - 14 * k : 17 - 6 * k + 4 * k ** 6))
      if (barb) { const [x, y] = way[20]; const [u, v] = way[18]; const a = Math.atan2(y - v, x - u); const at = (l, w) => [x + Math.cos(a) * l - Math.sin(a) * w, y + Math.sin(a) * l + Math.cos(a) * w]; shape(c, spline([at(-10, 0), at(-22, 26), at(12, 13), at(52, 0), at(12, -13), at(-22, -26)], { closed: true, fine: 5 })) } else { const [x, y] = way[20]; c.beginPath(); c.arc(x, y, 14, 0, 7); c.fill(); if (look.cat) { const g = spline(way, { fine: 4 }); fur(c, [...g.map(([x, y]) => [x + 9, y + 3]), ...[...g].reverse().map(([x, y]) => [x - 9, y - 3])], { long: 9, every: 2.4, lean: 0.8, droop: 0.2, seed: m.seed }) } }
    }, { free: true, stiff: 0.7 })
  }
  for (let i = 0; i < (look.tendrils ?? 0); i++) {
    // What grew out of his back
    const h1 = hash(m.seed + i * 5)
    const way = [[(i - 2.5) * 9, N + 80]]
    let a = -2.95 + (i / (look.tendrils - 1)) * 2.75
    for (let k = 0; k < 20; k++) { const [x, y] = way.at(-1); a += (i % 2 ? 0.13 : -0.13) * Math.sin(k * 0.42 + h1 * 3) + 0.012 * k * (i % 2 ? -1 : 1); way.push([x + Math.cos(a) * 25, y + Math.sin(a) * 25]) }
    const [xs, ys] = [0, 1].map((n) => way.map((p) => p[n]))
    hang(`tendril${i}`, [0, 5, 10, 15, 20].map((k) => way[k]), [Math.min(...xs) - 40, Math.min(...ys) - 40, Math.max(...xs) + 40, Math.max(...ys) + 40], (c) => {
      c.fillStyle = INKED
      const smooth = spline(way, { fine: 4 })
      limb(c, smooth, (k) => 24 * (1 - k) ** 0.8 + 1.6 + 1.2 * Math.sin(k * 50))
      for (let k = 14; k < smooth.length - 6; k += 4) { const [[x, y], [u, v]] = [smooth[k], smooth[k + 1]]; const d = Math.hypot(u - x, v - y) || 1; const w = 24 * (1 - k / smooth.length) ** 0.8 + 2; const way2 = i % 2 ? 1 : -1; c.beginPath(); c.arc(x - ((v - y) / d) * w * way2, y + ((u - x) / d) * w * way2, w * 0.24 + 1, 0, 7); c.fill() }
    }, { free: true, stiff: 0.45 })
  }
  if (look.noose) hang('noose', down(58, N + 40, 96, N + 420), [0, N - 10, 150, N + 470], (c) => {
    // Still around his neck
    c.fillStyle = c.strokeStyle = INKED
    const way = spline([[24, N + 14], [66, N + 66], [82, N + 220], [96, N + 420]], { fine: 14 })
    limb(c, way, (k) => 7.4 + 1.5 * Math.sin(k * 130))
    for (let i = 0; i < 7; i++) limb(c, spline([[96, N + 416], [90 + i * 3, N + 436], [84 + i * 5, N + 452 + 6 * (i % 2)]]), (k) => 2.4 * (1 - k) + 0.5)
    for (let i = 0; i < 5; i++) { c.beginPath(); c.ellipse(64 + i * 2.4, N + 62 + i * 12, 13, 6.6, -0.25, 0, 7); c.fill() }
  }, { stiff: 0.8 })
  if (look.wings) {
    // Of skin, stretched between long fingers
    const w = look.wings
    add('wings', [[-20 * b, N + 60], [-20 * b, N - 80]], [-760 * w, N - 560 * w, 40, N + 520 * w], (c) => {
      c.fillStyle = c.strokeStyle = INKED
      for (const [k, dx] of [[0.86, 34], [1, 0]]) {
        const at = ([x, y]) => [-20 * b + dx + x * w * k, N + 60 + y * w * k]
        const [wrist, ...tips] = [[-120, -390], [-330, -545], [-610, -400], [-725, -90], [-640, 210], [-400, 400]].map(at)
        const root = at([0, 0])
        const edge = []
        const all = [...tips, at([-40, 300])]
        for (let i = 0; i < all.length - 1; i++) { const [p, q] = [all[i], all[i + 1]]; for (let j = 0; j <= 9; j++) { const u = j / 9; const sag = 0.17 * Math.sin(u * Math.PI); edge.push([lerp(lerp(p[0], q[0], u), wrist[0], sag), lerp(lerp(p[1], q[1], u), wrist[1], sag)]) } }
        c.globalAlpha = k < 1 ? 1 : 0.86
        shape(c, [root, wrist, ...edge, at([0, 200])])
        c.globalAlpha = 1
        for (const tip of tips) limb(c, spline([wrist, [(wrist[0] + tip[0]) / 2 - 10, (wrist[1] + tip[1]) / 2 - 16], tip], { fine: 8 }), (u) => 7.5 * (1 - u) + 1.4)
        limb(c, spline([root, at([-70, -190]), wrist], { fine: 8 }), (u) => 17 - 7 * u)
        horn(c, [wrist, [wrist[0] + 14, wrist[1] - 40], [wrist[0] + 44, wrist[1] - 62]], 8)
      }
    })
  }
  if (look.behind) add('behind', [[0, P], [0, N]], [-1100, -1500, 620, 120], (c) => { const s = 9.56; c.fillStyle = c.strokeStyle = INKED; look.behind(brushFor(c, s, 0, 0), { across: (k, w) => [w * (look.build ?? 1), (hip + (N - hip) * k) / s], hip: [0, hip / s], shoulder: [0, N / s], wind: 0, t: 0.4 }) })

  const fixed = []
  const thing = THINGS[look.held]
  if (thing) add('weapon', [[0, 0], [0, thing.hangs ? thing.long : -thing.long]], thing.box, (c) => { c.fillStyle = c.strokeStyle = INKED; c.lineCap = c.lineJoin = 'round'; thing.draw(c, m) })
  if (look.sheath && THINGS[look.sheath]) {
    const w = THINGS[look.sheath]
    const own = look.sheath === look.held ? 'weapon' : 'worn'
    if (own === 'worn') add('worn', [[0, 0], [0, -w.long]], w.box, (c) => { c.fillStyle = c.strokeStyle = INKED; c.lineCap = c.lineJoin = 'round'; w.draw(c, m) })
    const [x, y, a] = [44 * b, P - 30, 2.05]
    fixed.push({ part: own, at: [[x, y], [x + Math.cos(a) * w.long, y + Math.sin(a) * w.long]], when: own === 'weapon' ? ({ armed }) => 1 - armed : undefined, own: true })
  }
  if (look.shield) { add('shield', [[-9, -40], [9, 40]], [-150, -150, 150, 150], (c) => drawShield(c, m)); fixed.push({ part: 'shield', on: 'lower', side: 'l' }) }
  for (const name of ['behind', 'wings']) if (look[name]) fixed.push({ part: name })

  if (look.diadem) {
    // A crown for somebody with a head of their own: 100 across. diadem: how high its points are
    add('diadem', [[-50, 0], [50, 0]], [-70, -40 - 60 * look.diadem, 74, 30], (c) => {
      c.fillStyle = INKED
      const top = [-1, -0.5, 0, 0.5, 1].map((x) => [x * 50, -14 - 46 * look.diadem * (1.15 - 0.45 * Math.abs(x)), x * 58])
      const points = [[-52, 8], [-54, -10]]
      top.forEach(([x, y, lean], i) => { points.push([lean, y]); if (i < 4) points.push([x + 12.5, -9 - 5 * look.diadem]) })
      points.push([54, -10], [52, 10], [0, 17])
      shape(c, soften(points, 1))
      for (const [, y, lean] of top) { c.beginPath(); c.arc(lean, y, 3.4, 0, 7); c.fill() }
      cut(c, () => { curve(c, [[-51, 2], [0, 9], [51, 3]], 1.8); for (const x of [-30, 0, 30]) { c.beginPath(); c.arc(x, 0, 3.6, 0, 7); c.fill() } })
    })
  }

  // On shelves, the tallest first
  const GAP = 5
  const all = Object.values(parts).sort((p, q) => q.box[3] - p.box[3])
  let [x, y, row] = [0, 0, 0]
  if (!all.length) return { sheet: null, neck: [0, N], tails: [], fixed: [], stoop: ((look.stoop ?? 0) + (look.hunch ?? 0) * 0.6) / 57 }
  const wide = Math.max(1024, ...all.map((p) => Math.ceil(p.box[2] * fine) + GAP))
  for (const p of all) { const [w, t] = [Math.ceil(p.box[2] * fine) + GAP, Math.ceil(p.box[3] * fine) + GAP]; if (x + w > wide) { x = 0; y += row; row = 0 } p.at = [x, y]; x += w; row = Math.max(row, t) }
  const canvas = document.createElement('canvas')
  canvas.width = wide
  canvas.height = y + row
  const c = canvas.getContext('2d')
  for (const p of all) {
    c.save()
    c.beginPath(); c.rect(p.at[0], p.at[1], p.box[2] * fine, p.box[3] * fine); c.clip()
    c.translate(p.at[0], p.at[1]); c.scale(fine, fine); c.translate(p.from[0] - p.box[0], p.from[1] - p.box[1])
    p.draw(c)
    c.restore()
  }
  const sheet = { size: [canvas.width, canvas.height], scale: fine, picture: canvas, parts: Object.fromEntries(Object.entries(parts).map(([name, { at, box, joints }]) => [name, { at, box, joints }])) }
  const spread = look.robe >= 0.75 ? 26 : 34
  const stance = look.robe >= 0.75 ? 0.02 : 0.045 + 0.05 * hash(m.seed * 3)
  // Nobody stands quite like the next one: at ease, a hand on the hip, hands folded, a hand on
  // the belt. From the shoulder to the elbow, to the wrist, to the fingers.
  const EASE = { ease: [[-1.72, -1.44, -1.36], [-1.5, -1.24, -1.2]], hip: [[-2.42, -0.62, -0.95], [-1.5, -1.24, -1.2]], folded: [[-2.08, -0.44, -0.5], [-1.98, -0.32, -0.42]], belt: [[-1.75, -1.46, -1.4], [-1.95, -0.72, -1.3]] }
  const ease = EASE[look.ease ?? (look.child ? 'ease' : look.robe >= 0.75 ? ['folded', 'ease', 'folded'][Math.floor(hash(m.seed * 7) * 3)] : ['ease', 'hip', 'belt', 'ease'][Math.floor(hash(m.seed * 7) * 4)])]
  const grown = (look.height / 57) * (look.gnome || look.child ? 0.98 : 1)
  const spec = {
    sheet, neck: [0, N], metres: m.metres, size: grown, body: look.woman ? 'woman' : 'man', torso: 'torso', head: 'head',
    shoulders: { r: [-43 * b, N + 57], l: [39 * b, N + 60] }, hips: { r: [-spread * b, hip], l: [(spread - 4) * b, hip] },
    arms: { r: { moves: 'arm', rest: ease[0] }, l: { moves: 'arm', rest: ease[1] } }, legs: { r: { leg: 'leg', still: 'shoe', moves: 'shoe', stance: -stance }, l: { leg: 'leg', still: 'shoe', moves: 'shoe', stance: stance * 1.2 } },
    tails, fixed, held: thing && !thing.upright && { part: 'weapon', long: thing.long / 520 }, staff: thing?.upright && { part: 'weapon', hangs: thing.hangs, below: 545, scale: thing.hangs ? 1 : (-P * m.metres + 0.1 * grown) / (545 * m.metres) }, stoop: ((look.stoop ?? 0) + (look.hunch ?? 0) * 0.6) / 57,
  }
  known.set(key, spec)
  return spec
}
