import { FAINT, INK, LIGHT, WASH, ink } from './figures'
import { clamp, hash, lerp } from './motion'
import { BLOOD, DARK, EMBER, GOLD, flames, glow, mist } from './props'

// Rooms, buildings and landscape, in map units with the ground at 0,0

const cached = new Map()
const once = (key, make) => {
  if (!cached.has(key)) cached.set(key, make())
  return cached.get(key)
}

const svg = (d) => once(d, () => new Path2D(d))

// ── What grows ───────────────────────────────────────────────────────────────

// A bare tree. gnarl: how twisted, leaves: how full.
export function tree(ctx, h, seed, { gnarl = 0.5, leaves = 0, tone = WASH, sway = 0 } = {}) {
  const { wood, crown } = once(`tree${h}${seed}${gnarl}${leaves}`, () => {
    const wood = new Path2D()
    const crown = new Path2D()
    let n = seed * 13
    const rnd = () => hash(n++)
    const branch = (x, y, angle, length, width, depth) => {
      const bend = (rnd() - 0.5) * gnarl
      const mx = x + Math.sin(angle + bend) * length * 0.5
      const my = y - Math.cos(angle + bend) * length * 0.5
      const ex = x + Math.sin(angle) * length
      const ey = y - Math.cos(angle) * length
      const nx = Math.cos(angle) * width
      const ny = Math.sin(angle) * width
      const thin = depth ? 0.62 : 0.1
      wood.moveTo(x - nx, y - ny)
      wood.quadraticCurveTo(mx - nx * 0.8, my - ny * 0.8, ex - nx * thin, ey - ny * thin)
      wood.lineTo(ex + nx * thin, ey + ny * thin)
      wood.quadraticCurveTo(mx + nx * 0.8, my + ny * 0.8, x + nx, y + ny)
      wood.closePath()
      if (leaves && depth < 3) {
        for (let i = 0; i < 3 * leaves; i++) {
          const r = 4 + rnd() * 7
          const lx = ex + (rnd() - 0.5) * 16
          const ly = ey + (rnd() - 0.5) * 12
          crown.moveTo(lx + r, ly)
          crown.ellipse(lx, ly, r, r * 0.6, rnd() * 3, 0, Math.PI * 2)
        }
      }
      if (!depth) return
      const count = depth > 3 ? 3 : 2
      for (let i = 0; i < count; i++) {
        branch(ex, ey, angle + (i - (count - 1) / 2) * (0.75 + rnd() * 0.5) + (rnd() - 0.5) * gnarl * 1.6, length * (0.62 + rnd() * 0.2), width * 0.62, depth - 1)
      }
    }
    branch(0, 0, (rnd() - 0.5) * 0.2, h * 0.36, h * 0.05, 5)
    return { wood, crown }
  })
  ctx.save()
  ctx.rotate(sway)
  ctx.fillStyle = tone
  ctx.fill(wood)
  if (leaves) {
    const before = ctx.globalAlpha
    ctx.globalAlpha = before * 0.85
    ctx.fill(crown)
    ctx.globalAlpha = before
  }
  ctx.restore()
}

// Fronds bursting from one point: undergrowth, or the top of a palm
function fronds(p, x, y, length, count, seed, t, { from = -1.5, to = 1.5, width = 0.13 } = {}) {
  for (let i = 0; i < count; i++) {
    const a = lerp(from, to, count > 1 ? i / (count - 1) : 0.5) + (hash(seed + i) - 0.5) * 0.3 + Math.sin(t * 0.9 + i + seed) * 0.03
    const l = length * (0.7 + 0.45 * hash(seed * 3 + i))
    const ex = x + Math.sin(a) * l
    const ey = y - Math.cos(a) * l * 0.8 + Math.abs(a) * l * 0.32
    const cx = x + Math.sin(a) * l * 0.5
    const cy = y - Math.cos(a) * l * 0.75 - l * 0.12
    const w = l * width
    p.curve((path) => {
      path.moveTo(x, y)
      path.quadraticCurveTo(cx - w, cy - w, ex, ey)
      path.quadraticCurveTo(cx + w, cy + w, x, y)
    })
  }
}

export function palm(ctx, h, seed, t, tone = WASH) {
  const lean = (hash(seed) - 0.5) * h * 0.4
  ink(ctx, (p) => {
    p.curve((path) => {
      path.moveTo(-3, 0)
      path.quadraticCurveTo(lean * 0.2 - 2, -h * 0.5, lean - 1.4, -h)
      path.lineTo(lean + 1.4, -h)
      path.quadraticCurveTo(lean * 0.2 + 2.4, -h * 0.5, 3.4, 0)
    })
    fronds(p, lean, -h, h * 0.42, 11, seed, t, { from: -2.3, to: 2.3, width: 0.11 })
  }, { tone, gap: 0.8 })
}

export function undergrowth(ctx, w, h, seed, t, tone = INK) {
  ink(ctx, (p) => {
    for (let i = 0; i < w / 13; i++) fronds(p, (i - w / 26) * 13 + hash(seed + i) * 8, 2, h * (0.6 + 0.5 * hash(seed * 7 + i)), 6, seed + i * 5, t, { from: -1.1, to: 1.1, width: 0.15 })
  }, { tone, gap: 0 })
}

// Trunks without tops and vines between them, for deep in the jungle
export function jungle(ctx, w, h, seed, t, tone = FAINT) {
  ink(ctx, (p) => {
    const count = Math.round(w / 34)
    for (let i = 0; i < count; i++) {
      const x = (i + 0.5) / count * w - w / 2 + (hash(seed + i) - 0.5) * 16
      const r = 4 + hash(seed * 3 + i) * 6
      p.curve((path) => {
        path.moveTo(x - r * 2.4, 2)
        path.quadraticCurveTo(x - r * 0.9, -h * 0.16, x - r * 0.8, -h)
        path.lineTo(x + r * 0.8, -h)
        path.quadraticCurveTo(x + r, -h * 0.16, x + r * 2.6, 2)
      })
      if (i) {
        const px = x - w / count
        const low = -h * (0.4 + 0.3 * hash(seed + i * 9)) + Math.sin(t * 0.7 + i) * 2
        p.curve((path) => {
          path.moveTo(px, -h * 0.94)
          path.quadraticCurveTo((px + x) / 2, low, x, -h * 0.88)
          path.quadraticCurveTo((px + x) / 2, low + 3, px, -h * 0.94)
        })
      }
      fronds(p, x, -h * (0.82 + 0.12 * hash(i)), h * 0.3, 7, seed + i, t, { from: -2.2, to: 2.2, width: 0.16 })
    }
  }, { tone, gap: 0.5 })
  mist(ctx, w * 0.6, h * 0.6, 0.8)
  mist(ctx, w * 0.6, h * 0.25, 0.5)
}

// ── Earth, sand and rock ─────────────────────────────────────────────────────

export function rocks(ctx, w, h, seed, tone = WASH, foot = 0.6) {
  ink(ctx, (p) => {
    const points = [[-w / 2, 3]]
    const count = Math.max(5, Math.round(w / 15))
    for (let i = 0; i <= count; i++) {
      const k = i / count
      points.push([(k - 0.5) * w * 0.94 + (hash(seed + i) - 0.5) * 9, -h * Math.sin(Math.PI * clamp(k, 0.04, 0.96)) ** 0.6 * (0.55 + 0.5 * hash(seed * 5 + i))])
    }
    points.push([w / 2, 3])
    p.poly(points)
    for (let i = 2; i < count; i += 2) p.cut([points[i + 1], [points[i + 1][0] + (hash(i) - 0.4) * 14, points[i + 1][1] * 0.35]], 0.6, LIGHT, 0.22)
  }, { tone, gap: 0.8 })
  if (foot) mist(ctx, w * 0.55, h * 0.7, foot)
}

export function dunes(ctx, w, h, seed, t, tone = FAINT) {
  const fade = ctx.createLinearGradient(0, -h, 0, 4)
  fade.addColorStop(0, tone)
  fade.addColorStop(1, 'rgba(143, 122, 88, 0)')
  ctx.fillStyle = fade
  for (let i = 0; i < 3; i++) {
    const x = (i - 1) * w * 0.36 + hash(seed + i) * 20
    const tall = h * (0.6 + 0.4 * hash(seed * 3 + i))
    ctx.beginPath()
    ctx.moveTo(x - w * 0.36, 4)
    ctx.quadraticCurveTo(x - w * 0.08, -tall * 0.5, x + w * 0.04, -tall)
    ctx.quadraticCurveTo(x + w * 0.08, -tall * 0.4, x + w * 0.34, 4)
    ctx.fill()
  }
  // Sand blowing off the crests
  for (let i = 0; i < 8; i++) glow(ctx, ((t * 30 + i * 61) % w) - w / 2, -h * 0.6 + Math.sin(i * 2) * 12, 16, '214, 186, 130', 0.3, 0.3)
}

// The inside of a cave, or of the earth: dark all round with a bright middle
export function cave(ctx, w, h, seed) {
  ctx.fillStyle = '#2a1c12'
  ctx.beginPath()
  ctx.rect(-w, -h * 1.5, w * 2, h * 1.5 + 6)
  const count = 26
  for (let i = count; i >= 0; i--) {
    const a = Math.PI * (i / count)
    const r = 1 + (hash(seed + i) - 0.5) * 0.18
    const x = Math.cos(a) * w * 0.5 * r
    const y = -Math.sin(a) * h * r
    if (i === count) ctx.moveTo(x, 6)
    ctx.lineTo(x, y)
  }
  ctx.lineTo(w * 0.5, 6)
  ctx.closePath()
  ctx.fill('evenodd')
  // Out towards the dark the edge of the drawing must not show
  ctx.globalCompositeOperation = 'destination-out'
  for (const side of [-1, 1]) {
    const away = ctx.createLinearGradient(side * w * 0.62, 0, side * w, 0)
    away.addColorStop(0, 'rgba(0, 0, 0, 0)')
    away.addColorStop(1, 'rgba(0, 0, 0, 1)')
    ctx.fillStyle = away
    ctx.fillRect(side > 0 ? w * 0.62 : -w - 2, -h * 1.5 - 2, w * 0.38 + 4, h * 1.5 + 12)
  }
  const above = ctx.createLinearGradient(0, -h * 1.1, 0, -h * 1.5)
  above.addColorStop(0, 'rgba(0, 0, 0, 0)')
  above.addColorStop(1, 'rgba(0, 0, 0, 1)')
  ctx.fillStyle = above
  ctx.fillRect(-w - 2, -h * 1.5 - 2, w * 2 + 4, h * 0.4 + 2)
  ctx.globalCompositeOperation = 'source-over'
}

// Things falling from the ceiling as it comes down
export function rubble(ctx, w, h, t, seed, amount) {
  if (amount <= 0) return
  ctx.fillStyle = INK
  for (let i = 0; i < 26 * amount; i++) {
    const k = (t * (0.9 + 0.5 * hash(seed + i)) + hash(seed * 2 + i)) % 1
    const size = 2 + 6 * hash(seed + i * 3)
    const x = (hash(seed * 4 + i) - 0.5) * w
    ctx.save()
    ctx.translate(x, -h * (1 - k * k))
    ctx.rotate(t * 3 + i)
    ctx.fillRect(-size / 2, -size / 2, size, size * 0.8)
    ctx.restore()
  }
  for (let i = 0; i < 6; i++) glow(ctx, (hash(i + seed) - 0.5) * w, -6, 34, '90, 70, 50', 0.35 * amount, 0.6)
}

export function rain(ctx, w, h, t, alpha = 0.5) {
  ctx.strokeStyle = `rgba(${DARK}, ${alpha})`
  ctx.lineWidth = 0.7
  ctx.beginPath()
  for (let i = 0; i < 80; i++) {
    const k = (t * (1.1 + 0.5 * hash(i)) + hash(i + 50)) % 1
    const x = (hash(i + 100) - 0.5) * w - k * 16
    const y = -h * (1 - k)
    ctx.moveTo(x, y)
    ctx.lineTo(x - 3.2, y + 14)
  }
  ctx.stroke()
}

export function sandstorm(ctx, w, h, t, alpha) {
  if (alpha <= 0) return
  for (let i = 0; i < 44; i++) {
    const k = (t * (0.35 + 0.4 * hash(i)) + hash(i + 9)) % 1
    glow(ctx, (k - 0.5) * w * 1.3, -hash(i + 20) * h + Math.sin(t * 2 + i) * 9, 34 + 34 * hash(i + 3), i % 3 ? '150, 118, 74' : '92, 68, 42', alpha * 0.55 * Math.sin(k * Math.PI), 0.4)
  }
}

export function fog(ctx, w, h, t, alpha, color = '226, 212, 176') {
  for (let i = 0; i < 12; i++) {
    const x = ((t * 7 * (0.6 + hash(i)) + i * w / 12) % w) - w / 2
    glow(ctx, x, -h * hash(i + 4), 60 + 30 * hash(i), color, alpha * 0.55, 0.32)
  }
}

// ── Houses and rooms ─────────────────────────────────────────────────────────

// A back wall with a tall window: night or day behind it
export function room(ctx, w, h, { window = true, shelves = true, seed = 1, tone = FAINT } = {}) {
  ink(ctx, (p) => {
    p.poly([[-w / 2, 0], [-w / 2, -h], [w / 2, -h], [w / 2, 0]])
    p.poly([[-w / 2 - 5, -h - 5], [w / 2 + 5, -h - 5], [w / 2 + 2, -h + 1], [-w / 2 - 2, -h + 1]])
  }, { tone, gap: 0.8 })
  if (shelves) for (const side of [-1, 1]) {
    ctx.save()
    ctx.translate(side * w * 0.34, 0)
    bookshelf(ctx, w * 0.24, h * 0.86, seed + side)
    ctx.restore()
  }
  if (window) {
    ctx.fillStyle = LIGHT
    ctx.beginPath()
    ctx.moveTo(-15, -h * 0.26)
    ctx.lineTo(-15, -h * 0.72)
    ctx.quadraticCurveTo(-15, -h * 0.9, 0, -h * 0.93)
    ctx.quadraticCurveTo(15, -h * 0.9, 15, -h * 0.72)
    ctx.lineTo(15, -h * 0.26)
    ctx.fill()
    ctx.strokeStyle = INK
    ctx.lineWidth = 1.3
    ctx.beginPath()
    ctx.moveTo(0, -h * 0.26)
    ctx.lineTo(0, -h * 0.93)
    for (const k of [0.42, 0.58, 0.74]) {
      ctx.moveTo(-15, -h * k)
      ctx.lineTo(15, -h * k)
    }
    ctx.stroke()
  }
}

export function bookshelf(ctx, w, h, seed) {
  ink(ctx, (p) => {
    p.poly([[-w / 2, 0], [-w / 2, -h], [w / 2, -h], [w / 2, 0]])
    const rows = Math.round(h / 17)
    for (let row = 0; row < rows; row++) {
      const y = -4 - row * (h - 6) / rows
      p.cut([[-w / 2 + 2, y], [w / 2 - 2, y]], 0.7, LIGHT, 0.45)
      for (let x = -w / 2 + 4; x < w / 2 - 3; x += 3.6) {
        if (hash(seed * 9 + row * 31 + x) < 0.8) p.cut([[x, y - 1.6], [x + (hash(x + row) - 0.5) * 1.6, y - 6 - 6 * hash(seed + x * 3 + row)]], 0.5, LIGHT, 0.35)
      }
    }
  }, { tone: WASH, gap: 0.6 })
}

export function table(ctx, w, { cloth = false, h = 23 } = {}) {
  ink(ctx, (p) => {
    p.poly([[-w / 2, -h], [-w / 2, -h - 3.4], [w / 2, -h - 3.4], [w / 2, -h]])
    for (const side of [-1, 1]) p.limb([side * w * 0.42, -h], [side * w * 0.45, 0], 1.6, 1.2)
    if (cloth) p.curve((path) => {
      path.moveTo(-w * 0.44, -h - 2)
      for (let i = 0; i <= 6; i++) path.quadraticCurveTo(-w * 0.44 + (i - 0.5) * w * 0.146, -h * 0.35, -w * 0.44 + i * w * 0.146, -h * 0.55)
      path.lineTo(w * 0.44, -h - 2)
    })
  })
}

export function chair(ctx, grand = 0) {
  ink(ctx, (p) => {
    p.poly([[-10, -25], [-10, -28], [10, -28], [10, -25]])
    p.limb([-9, -25], [-10, 0], 1.3, 1.1)
    p.limb([9, -25], [10, 0], 1.3, 1.1)
    p.poly([[-11, -25], [-13, -58], [-10, -60], [-8, -26]])
    if (grand) {
      p.poly([[-6, -25], [-7, -66], [-10, -88], [-16, -96], [-20, -86], [-17, -60], [-13, -25]])
      p.poly([[-10, -34], [9, -37], [10, -41], [-9, -39]])
      p.limb([9, -38], [9, -26], 1.2, 1.2)
    }
  }, { gap: 1 })
}

export function bed(ctx) {
  ink(ctx, (p) => {
    p.poly([[-29, 0], [-29, -9], [27, -9], [27, 0]])
    p.poly([[-31, 0], [-31, -20], [-27, -20], [-27, 0]])
    p.poly([[-26, -9], [-26, -15], [-14, -15], [-13, -9]])
  }, { gap: 1 })
}

// Goes in front of whoever lies in the bed
export function blanket(ctx) {
  ink(ctx, (p) => {
    p.soft([[-12, -8], [-13, -17], [0, -20], [16, -18], [28, -15], [30, -4], [22, -1], [8, -3], [-6, -1]])
    for (const x of [-4, 7, 18]) p.cut([[x, -17], [x + 2, -5]], 0.7, INK, 0.5)
  }, { tone: '#b39c6e', gap: 0.8 })
}

export function hearth(ctx, t, fire = 1) {
  ink(ctx, (p) => {
    p.poly([[-26, 0], [-25, -46], [-30, -48], [-30, -54], [30, -54], [30, -48], [25, -46], [26, 0]])
    p.poly([[-17, -52], [-14, -112], [14, -112], [17, -52]])
  }, { tone: WASH, gap: 0.8 })
  ctx.fillStyle = INK
  ctx.beginPath()
  ctx.moveTo(-16, 0)
  ctx.lineTo(-16, -26)
  ctx.quadraticCurveTo(0, -44, 16, -26)
  ctx.lineTo(16, 0)
  ctx.fill()
  flames(ctx, 0, -2, 20, 32 * fire, t, 8)
}

// A stone set up to remember people by
export function memorial(ctx, w, h, lit = 0) {
  ink(ctx, (p) => {
    p.poly([[-w * 0.62, 0], [-w * 0.58, -8], [w * 0.58, -8], [w * 0.62, 0]])
    p.curve((path) => {
      path.moveTo(-w / 2, -7)
      path.lineTo(-w * 0.46, -h * 0.84)
      path.quadraticCurveTo(0, -h * 1.12, w * 0.46, -h * 0.84)
      path.lineTo(w / 2, -7)
    })
    for (let i = 0; i < 7; i++) {
      const y = -h * 0.8 + i * h * 0.098
      const long = w * (0.24 + 0.1 * hash(i + 3))
      p.cut([[-w * 0.36, y], [-w * 0.36 + long, y]], 1, LIGHT, 0.5)
      p.cut([[w * 0.04, y], [w * 0.04 + long, y]], i === 3 ? 1.5 : 1, i === 3 && lit ? '#ffe3a0' : LIGHT, i === 3 ? 0.5 + lit * 0.5 : 0.5)
    }
  }, { tone: '#3a2a1c' })
  if (lit) glow(ctx, w * 0.17, -h * 0.8 + 3 * h * 0.098, 24, GOLD, 0.7 * lit, 0.5)
}

export function ruin(ctx, w, h, seed) {
  ink(ctx, (p) => {
    const points = [[-w / 2, 0]]
    for (let i = 0; i <= 9; i++) points.push([-w / 2 + (w * i) / 9, -h * (0.25 + 0.75 * hash(seed + i) * (i < 3 || i > 7 ? 1.2 : 0.55))])
    points.push([w / 2, 0])
    p.poly(points)
    p.limb([-w * 0.3, -h * 0.4], [w * 0.1, -h * 1.05], 1.8, 1.4)
    p.limb([w * 0.36, -h * 0.3], [w * 0.2, -h * 0.98], 1.6, 1.2)
    p.cut([[-w * 0.2, -3], [-w * 0.2, -h * 0.3]], w * 0.12, LIGHT, 0.35)
  }, { tone: WASH, gap: 0.8 })
  mist(ctx, w * 0.6, h * 0.5, 0.7)
}

// A cosy cottage, on the legs of a great bird
export function hut(ctx, t, { up = 1, step = 0 } = {}) {
  const rise = 44 * up + Math.sin(t * 1.3) * 1.6 * up
  const legs = (side) => {
    const s = Math.sin(step + (side > 0 ? 0 : Math.PI)) * 15
    const lift = Math.max(0, Math.cos(step + (side > 0 ? 0 : Math.PI))) * 12 * (step ? 1 : 0)
    return [[side * 15, -rise], [side * 15 - 15 + s * 0.4, -rise * 0.52 - lift * 0.4], [side * 15 + s, -2 - lift]]
  }
  ink(ctx, (p) => {
    if (up > 0.1) for (const side of [-1, 1]) {
      const [hip, knee, foot] = legs(side)
      p.limb(hip, knee, 5.5, 2.6, 5.5)
      p.limb(knee, foot, 2.6, 1.8)
      for (const [dx, dy] of [[15, 1.4], [9, 3], [-10, 1.4]]) p.limb(foot, [foot[0] + dx, foot[1] + dy], 1.7, 0.4)
    }
    const y = -rise
    p.poly([[-36, y + 3], [-34, y - 36], [33, y - 38], [36, y + 3]])
    p.poly([[-44, y + 6], [-44, y + 1], [44, y + 1], [44, y + 6]])
    p.curve((path) => {
      path.moveTo(-47, y - 30)
      path.quadraticCurveTo(-25, y - 50, -13, y - 84)
      path.quadraticCurveTo(0, y - 80, 10, y - 88)
      path.quadraticCurveTo(24, y - 52, 48, y - 33)
      path.closePath()
    })
    p.poly([[16, y - 60], [17, y - 92], [14, y - 95], [27, y - 95], [25, y - 58]])
    p.cut([[-17, y - 11], [-17, y - 24]], 9, '#ffc870', 0.9)
    p.cut([[20, y - 13], [20, y - 24]], 8, '#ffc870', 0.9)
    p.cut([[1, y], [1, y - 21]], 11, LIGHT, 0.4)
  }, { tone: '#241710' })
  glow(ctx, -17, -rise - 17, 24, GOLD, 0.35)
}

export function cauldron(ctx, t) {
  for (let i = 0; i < 6; i++) {
    const k = (t * 0.3 + i / 6) % 1
    glow(ctx, Math.sin(i * 2 + t) * 9, -27 - k * 46, 10 + k * 12, DARK, 0.45 * Math.sin(k * Math.PI))
  }
  flames(ctx, 0, 0, 24, 15, t, 3)
  ink(ctx, (p) => {
    p.curve((path) => {
      path.moveTo(-17, -29)
      path.bezierCurveTo(-26, -10, -14, -3, 0, -3)
      path.bezierCurveTo(14, -3, 26, -10, 17, -29)
    })
    p.limb([-20, -29], [20, -29], 1.8, 1.8)
    p.limb([-11, -5], [-14, 0], 1.6, 1.2)
    p.limb([11, -5], [14, 0], 1.6, 1.2)
  })
}

export function cage(ctx, w, h, open = 0) {
  ink(ctx, (p) => {
    p.poly([[-w / 2 - 2, 0], [-w / 2 - 2, -4], [w / 2 + 2, -4], [w / 2 + 2, 0]])
    p.poly([[-w / 2 - 2, -h], [-w * 0.2, -h - 9], [w * 0.2, -h - 9], [w / 2 + 2, -h]])
    const bars = Math.round(w / 8)
    for (let i = 0; i <= bars; i++) {
      if (open && i > bars * 0.35 && i < bars * 0.75) continue
      p.limb([-w / 2 + (w * i) / bars, -2], [-w / 2 + (w * i) / bars, -h], 0.9, 0.9)
    }
  }, { gap: 0.6 })
}

export function mill(ctx, t) {
  ink(ctx, (p) => {
    p.poly([[-19, 0], [-12, -74], [12, -74], [19, 0]])
    p.curve((path) => {
      path.moveTo(-15, -72)
      path.quadraticCurveTo(0, -104, 15, -72)
    })
    for (let i = 0; i < 4; i++) {
      const a = t * 0.5 + (i * Math.PI) / 2
      const q = (along, off) => [Math.cos(a) * along - Math.sin(a) * off, -80 + Math.sin(a) * along + Math.cos(a) * off]
      p.poly([q(0, -1), q(56, -1), q(56, 1), q(0, 1)])
      p.poly([q(13, 1), q(55, 1), q(54, 12), q(15, 9)])
    }
    p.cut([[0, -28], [0, -38]], 5, '#ffc870', 0.8)
  }, { tone: WASH })
  mist(ctx, 24, 40, 0.6)
}

export function docks(ctx, w) {
  ink(ctx, (p) => {
    p.poly([[-w / 2, -8], [-w / 2, -12], [w / 2, -12], [w / 2, -8]])
    for (let x = -w / 2 + 8; x < w / 2; x += 24) p.limb([x, -20], [x + 1, 6], 2, 2)
    for (let x = -w / 2 + 6; x < w / 2; x += 9) p.cut([[x, -8.4], [x, -11.6]], 0.5, LIGHT, 0.35)
  }, { gap: 0.8 })
}

// A city made of ships
export function shipCity(ctx, w, seed, t, tone = WASH) {
  ink(ctx, (p) => {
    for (let i = 0; i < 7; i++) {
      const x = (i / 6 - 0.5) * w * 0.86
      const y = -hash(seed + i) * 34 - 2 + Math.sin(t * 0.8 + i) * 1.4
      const l = 34 + hash(seed * 3 + i) * 22
      const side = i % 2 ? 1 : -1
      p.curve((path) => {
        path.moveTo(x - l * side, y - 22)
        path.quadraticCurveTo(x - l * 0.8 * side, y + 4, x, y + 6)
        path.quadraticCurveTo(x + l * 0.7 * side, y + 4, x + l * 1.1 * side, y - 18)
        path.quadraticCurveTo(x, y - 9, x - l * side, y - 22)
      })
      const mast = 62 + hash(seed + i * 5) * 60
      p.limb([x, y - 8], [x + 1, y - mast], 1.7, 0.6)
      for (const k of [0.5, 0.78]) p.limb([x - 17 * k, y - mast * k], [x + 17 * k, y - mast * k - 1], 0.8, 0.8)
      // Shacks and walkways on deck
      for (let j = 0; j < 3; j++) {
        const hx = x + (j - 1) * 15
        const hh = 12 + hash(seed + i * 7 + j) * 26
        p.poly([[hx - 7, y - 8], [hx - 7, y - 8 - hh], [hx - 9, y - 9 - hh], [hx, y - 17 - hh], [hx + 9, y - 9 - hh], [hx + 7, y - 8 - hh], [hx + 7, y - 8]])
        p.cut([[hx, y - 13 - hh * 0.4], [hx, y - 17 - hh * 0.4]], 3.2, '#ffc870', 0.8)
      }
      if (i) p.limb([x - w * 0.14, -40 - hash(i) * 22], [x, -44 - hash(i + 1) * 22], 0.6, 0.6)
    }
  }, { tone, gap: 0.8 })
}

export function poster(ctx, seed) {
  ctx.fillStyle = '#dcc695'
  ctx.strokeStyle = INK
  ctx.lineWidth = 1
  ctx.beginPath()
  ctx.moveTo(-15, 0)
  ctx.lineTo(-16, -40)
  ctx.lineTo(15, -41)
  ctx.lineTo(16, -2)
  ctx.lineTo(5, 1)
  ctx.closePath()
  ctx.fill()
  ctx.stroke()
  ctx.fillStyle = INK
  ctx.beginPath()
  ctx.ellipse(0, -27, 5, 6.4, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.beginPath()
  ctx.ellipse(0, -13, 10, 8, 0, Math.PI, 0)
  ctx.fill()
  if (seed === 0) { ctx.beginPath(); for (let i = 0; i < 9; i++) { const a = -2.6 + i * 0.65; ctx.moveTo(Math.sin(a - 0.3) * 5, -28 - Math.cos(a - 0.3) * 6); ctx.lineTo(Math.sin(a) * 10, -28 - Math.cos(a) * 11); ctx.lineTo(Math.sin(a + 0.3) * 5, -28 - Math.cos(a + 0.3) * 6) } ctx.fill() }
  if (seed === 1) { ctx.beginPath(); ctx.ellipse(1, -33, 6.4, 3, -0.25, 0, 7); ctx.fill(); ctx.beginPath(); ctx.moveTo(-9, -12); ctx.lineTo(-7, -23); ctx.lineTo(-1, -14); ctx.lineTo(6, -23); ctx.lineTo(9, -12); ctx.fill() }
  if (seed === 2) { ctx.beginPath(); ctx.ellipse(0, -30, 7, 5, 0, 0, 7); ctx.fill(); ctx.beginPath(); ctx.moveTo(-6, -29); ctx.lineTo(-13, -32); ctx.lineTo(-6, -24); ctx.moveTo(6, -29); ctx.lineTo(13, -32); ctx.lineTo(6, -24); ctx.fill() }
  if (seed === 3) { for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.arc(Math.sin(-2 + i * 0.5) * 6.4, -28 - Math.cos(-2 + i * 0.5) * 6.4, 3, 0, 7); ctx.fill() } ctx.beginPath(); ctx.moveTo(-5, -27); ctx.lineTo(-13, -33); ctx.lineTo(-5, -23); ctx.moveTo(5, -27); ctx.lineTo(13, -33); ctx.lineTo(5, -23); ctx.fill() }
  ctx.fillRect(-11, -8, 22, 2.4)
  ctx.fillRect(-7, -4, 14, 1.4)
}

export function skull(ctx, size, tone = '#e0cfa2') {
  ctx.save()
  ctx.scale(size, size)
  ctx.fillStyle = tone
  ctx.strokeStyle = INK
  ctx.lineWidth = 0.09
  ctx.beginPath()
  ctx.moveTo(-0.5, 0.45)
  ctx.bezierCurveTo(-1.15, 0.1, -1, -1.1, 0, -1.1)
  ctx.bezierCurveTo(1, -1.1, 1.15, 0.1, 0.5, 0.45)
  ctx.lineTo(0.42, 0.95)
  ctx.lineTo(-0.42, 0.95)
  ctx.closePath()
  ctx.fill()
  ctx.stroke()
  ctx.fillStyle = INK
  for (const x of [-0.4, 0.4]) { ctx.beginPath(); ctx.ellipse(x, -0.1, 0.25, 0.29, 0, 0, 7); ctx.fill() }
  ctx.beginPath()
  ctx.moveTo(0, 0.2)
  ctx.lineTo(-0.13, 0.48)
  ctx.lineTo(0.13, 0.48)
  ctx.fill()
  ctx.beginPath()
  for (const x of [-0.24, -0.08, 0.08, 0.24]) { ctx.moveTo(x, 0.62); ctx.lineTo(x, 0.93) }
  ctx.lineWidth = 0.06
  ctx.stroke()
  ctx.restore()
}

export function skullWall(ctx, w, h, seed, t, awake = 0) {
  ink(ctx, (p) => p.poly([[-w / 2, 0], [-w / 2, -h], [w / 2, -h], [w / 2, 0]]), { tone: '#33241a', gap: 0.8 })
  const cols = Math.round(w / 15)
  const rows = Math.round(h / 17)
  for (let row = 0; row < rows; row++) {
    const y = -6 - row * (h - 6) / rows
    ctx.fillStyle = FAINT
    ctx.fillRect(-w / 2, y + 1.2, w, 1.4)
    for (let col = 0; col < cols; col++) {
      const n = seed * 77 + row * 13 + col
      if (hash(n) < 0.08) continue
      ctx.save()
      ctx.translate(-w / 2 + (col + 0.5) * w / cols, y - 5)
      skull(ctx, 5 + hash(n + 1) * 1, '#b7a274')
      const speaks = awake * clamp(Math.sin(t * 1.4 + n) * 3 - 2)
      if (speaks) glow(ctx, 0, -1, 12, GOLD, speaks)
      ctx.restore()
    }
  }
}

// A great iron door with a hanged man on it. open: 0 to 1, blood: how full its lines are.
export function ironDoor(ctx, w, h, open, blood) {
  ink(ctx, (p) => {
    p.poly([[-w * 0.74, 0], [-w * 0.7, -h * 1.02], [-w * 0.3, -h * 1.22], [w * 0.3, -h * 1.22], [w * 0.7, -h * 1.02], [w * 0.74, 0]])
  }, { tone: WASH, gap: 0.8 })
  ctx.fillStyle = open > 0.02 ? '#050201' : INK
  const arch = () => {
    ctx.beginPath()
    ctx.moveTo(-w / 2, 0)
    ctx.lineTo(-w / 2, -h * 0.74)
    ctx.quadraticCurveTo(0, -h * 1.28, w / 2, -h * 0.74)
    ctx.lineTo(w / 2, 0)
    ctx.closePath()
  }
  arch()
  ctx.fill()
  ctx.save()
  arch()
  ctx.clip()
  for (const side of [-1, 1]) {
    ctx.save()
    ctx.translate(side * open * w * 0.46, 0)
    ctx.fillStyle = '#2b1d13'
    ctx.fillRect(side > 0 ? 0.4 : -w / 2, -h * 1.2, w / 2 - 0.4, h * 1.2)
    ctx.restore()
  }
  const lines = new Path2D(`M0,${-h * 0.98} L0,${-h * 0.72} M${-w * 0.07},${-h * 0.64} A${w * 0.07},${w * 0.08} 0 1 1 ${w * 0.07},${-h * 0.64} A${w * 0.07},${w * 0.08} 0 1 1 ${-w * 0.07},${-h * 0.64} M0,${-h * 0.56} L0,${-h * 0.28} M0,${-h * 0.52} L${-w * 0.11},${-h * 0.36} M0,${-h * 0.52} L${w * 0.11},${-h * 0.36} M0,${-h * 0.28} L${-w * 0.07},${-h * 0.06} M0,${-h * 0.28} L${w * 0.07},${-h * 0.06}`)
  ctx.lineWidth = 2.2
  ctx.lineCap = 'round'
  if (open < 0.4) {
    ctx.strokeStyle = `rgba(232, 214, 171, ${0.45 * (1 - open * 2.5)})`
    ctx.stroke(lines)
    if (blood > 0) {
      ctx.save()
      ctx.beginPath()
      ctx.rect(-w, -h * blood * 1.05, w * 2, h * 1.1)
      ctx.clip()
      ctx.strokeStyle = BLOOD
      ctx.lineWidth = 2.8
      ctx.stroke(lines)
      ctx.restore()
    }
  }
  ctx.restore()
  mist(ctx, w * 0.8, h * 0.2, 0.5)
}

export function rope(ctx, length, t, seed) {
  const sway = Math.sin(t * 0.9 + seed * 2.1) * 0.07
  ctx.save()
  ctx.rotate(sway)
  ctx.strokeStyle = INK
  ctx.lineWidth = 1.1
  ctx.beginPath()
  ctx.moveTo(0, 0)
  ctx.lineTo(0, length)
  ctx.stroke()
  ctx.beginPath()
  ctx.ellipse(0, length + 7, 4, 7, 0, 0, Math.PI * 2)
  ctx.stroke()
  ctx.fillStyle = INK
  ctx.fillRect(-1.6, length - 7, 3.2, 8)
  ctx.restore()
}

// ── The desert and its cities ────────────────────────────────────────────────

export function domes(ctx, w, h, seed, tone = WASH, foot = 0.8) {
  const round = seed % 3 !== 0
  ink(ctx, (p) => {
    p.poly([[-w / 2, 0], [-w * 0.48, -h], [w * 0.48, -h], [w / 2, 0]])
    if (round) {
      p.curve((path) => {
        path.moveTo(-w * 0.44, -h + 1)
        path.bezierCurveTo(-w * 0.62, -h - w * 0.5, -w * 0.12, -h - w * 0.62, 0, -h - w * 0.95)
        path.bezierCurveTo(w * 0.12, -h - w * 0.62, w * 0.62, -h - w * 0.5, w * 0.44, -h + 1)
      })
    } else {
      for (let i = 0; i < 5; i++) p.poly([[-w * 0.5 + i * w * 0.22, -h], [-w * 0.5 + i * w * 0.22, -h - 7], [-w * 0.37 + i * w * 0.22, -h - 7], [-w * 0.37 + i * w * 0.22, -h]])
    }
    for (let y = -16; y > -h + 8; y -= 22) {
      for (const x of [-0.24, 0.24]) if (hash(seed + y + x) < 0.7) p.cut([[x * w, y], [x * w, y - 7]], 3.4, LIGHT, 0.55)
    }
  }, { tone, gap: 0.8 })
  if (foot) mist(ctx, w * 0.6, h * 0.6, foot)
}

// Glass, with somebody still inside
export function glassTomb(ctx, h, seed) {
  ctx.fillStyle = 'rgba(250, 242, 214, 0.75)'
  ctx.strokeStyle = 'rgba(43, 28, 16, 0.7)'
  ctx.lineWidth = 0.9
  const points = Array.from({ length: 7 }, (_, i) => {
    const k = i / 6
    return [(k - 0.5) * h * 0.62, -h * Math.sin(k * Math.PI) ** 0.5 * (0.6 + 0.55 * hash(seed + i))]
  })
  ctx.beginPath()
  ctx.moveTo(-h * 0.34, 2)
  points.forEach(([x, y]) => ctx.lineTo(x, y))
  ctx.lineTo(h * 0.34, 2)
  ctx.closePath()
  ctx.fill()
  ctx.stroke()
  ctx.beginPath()
  for (let i = 1; i < 6; i += 2) {
    ctx.moveTo(...points[i])
    ctx.lineTo((hash(seed * 3 + i) - 0.5) * h * 0.4, 0)
  }
  ctx.stroke()
}

export function arena(ctx, w, h) {
  ink(ctx, (p) => {
    p.poly([[-w / 2, 0], [-w / 2, -h], [w / 2, -h], [w / 2, 0]])
    p.poly([[-w / 2 - 5, -h], [-w / 2 - 5, -h - 6], [w / 2 + 5, -h - 6], [w / 2 + 5, -h]])
    for (let row = 0; row < 2; row++) {
      for (let x = -w / 2 + 15; x < w / 2 - 6; x += 25) p.cut([[x, -8 - row * h * 0.46], [x, -h * 0.3 - row * h * 0.46]], 12, LIGHT, 0.5)
    }
  }, { tone: FAINT, gap: 0.8 })
  mist(ctx, w * 0.55, h * 0.5, 0.8)
}

export function wagon(ctx, t, rolling = 0) {
  const turn = t * 3 * rolling
  ink(ctx, (p) => {
    p.poly([[-36, -14], [-38, -24], [38, -24], [35, -14]])
    p.curve((path) => {
      path.moveTo(-34, -23)
      path.bezierCurveTo(-42, -66, -20, -62, 0, -60)
      path.bezierCurveTo(20, -62, 42, -66, 34, -23)
    })
    for (const x of [-17, 0, 17]) p.cut([[x, -25], [x * 1.08, -60]], 0.7, LIGHT, 0.35)
    p.limb([36, -19], [56, -12], 1.2, 1)
  }, { tone: '#33241a' })
  ctx.strokeStyle = INK
  ctx.lineWidth = 2
  for (const x of [-23, 23]) {
    ctx.beginPath()
    ctx.arc(x, -10, 10, 0, Math.PI * 2)
    for (let i = 0; i < 4; i++) {
      const a = turn + (i * Math.PI) / 4
      ctx.moveTo(x - Math.cos(a) * 10, -10 - Math.sin(a) * 10)
      ctx.lineTo(x + Math.cos(a) * 10, -10 + Math.sin(a) * 10)
    }
    ctx.stroke()
    ctx.lineWidth = 1.4
  }
}

// Steps and a low block of stone, with something on it
export function altar(ctx, w) {
  ink(ctx, (p) => {
    p.poly([[-w * 0.7, 0], [-w * 0.7, -5], [w * 0.7, -5], [w * 0.7, 0]])
    p.poly([[-w / 2, -4], [-w * 0.46, -22], [-w * 0.54, -22], [-w * 0.54, -28], [w * 0.54, -28], [w * 0.54, -22], [w * 0.46, -22], [w / 2, -4]])
    for (const x of [-0.24, 0, 0.24]) p.cut([[x * w, -8], [x * w, -19]], 1, LIGHT, 0.3)
  }, { tone: '#33241a' })
}

export function crystal(ctx, h, t, seed, light) {
  if (light > 0) glow(ctx, 0, -h * 0.5, h * 0.9, GOLD, light * (0.5 + 0.2 * Math.sin(t * 3 + seed)))
  ink(ctx, (p) => {
    p.poly([[-h * 0.16, 0], [-h * 0.2, -h * 0.55], [-h * 0.02, -h], [h * 0.18, -h * 0.62], [h * 0.14, 0]])
    p.poly([[h * 0.04, 0], [h * 0.2, -h * 0.4], [h * 0.36, -h * 0.52], [h * 0.34, 0]])
    p.cut([[-h * 0.02, -h * 0.94], [h * 0.02, -2]], 1.2, light > 0 ? '#ffe3a0' : LIGHT, 0.4 + 0.6 * light)
  })
}

export function pillar(ctx, h, { broken = 0, tone = WASH, snake = false } = {}) {
  ink(ctx, (p) => {
    const top = h * (1 - broken * 0.45)
    p.poly([[-9, 0], [-8, -top], [-3, -top - 5 * broken], [2, -top + 6 * broken], [8, -top], [9, 0]])
    p.poly([[-13, 0], [-12, -6], [12, -6], [13, 0]])
    if (!broken) p.poly([[-9, -top], [-14, -top - 7], [14, -top - 7], [9, -top]])
    if (snake) {
      const wind = Array.from({ length: 28 }, (_, i) => [Math.sin(i * 0.72) * 8, -8 - i * (top - 14) / 28])
      p.cut(wind, 2.2, LIGHT, 0.4)
    } else for (const x of [-3.4, 0, 3.4]) p.cut([[x, -9], [x, -top + 5]], 0.6, LIGHT, 0.3)
  }, { tone, gap: 0.8 })
}

// ── Mírgorûn ─────────────────────────────────────────────────────────────────

// Seen from the front: horns, brow, sockets, and teeth hanging over whoever sits there
const DRAGON_SKULL = 'M0,-118 C14,-120 26,-116 34,-108 C52,-122 60,-146 56,-172 C78,-152 84,-122 70,-100 C88,-102 104,-114 112,-132 C118,-106 104,-84 80,-78 C82,-62 76,-50 66,-42 C72,-28 70,-12 60,2 L54,-14 L49,3 L43,-16 L37,-1 L32,-20 C26,-30 14,-33 0,-33 C-14,-33 -26,-30 -32,-20 L-37,-1 L-43,-16 L-49,3 L-54,-14 L-60,2 C-70,-12 -72,-28 -66,-42 C-76,-50 -82,-62 -80,-78 C-104,-84 -118,-106 -112,-132 C-104,-114 -88,-102 -70,-100 C-84,-122 -78,-152 -56,-172 C-60,-146 -52,-122 -34,-108 C-26,-116 -14,-120 0,-118 Z'

// The throne in the jaws of a dragon
export function dragonThrone(ctx) {
  ctx.save()
  ctx.scale(1.18, 1.18)
  ctx.fillStyle = '#3a2b20'
  ctx.fill(svg(DRAGON_SKULL))
  const before = ctx.globalAlpha
  ctx.globalAlpha = before * 0.72
  ctx.fillStyle = LIGHT
  ctx.fill(svg('M20,-76 C32,-90 52,-92 64,-84 C58,-70 42,-64 28,-66 Z M-20,-76 C-32,-90 -52,-92 -64,-84 C-58,-70 -42,-64 -28,-66 Z'))
  ctx.fill(svg('M5,-50 C12,-54 16,-48 13,-41 C8,-40 5,-44 5,-50 Z M-5,-50 C-12,-54 -16,-48 -13,-41 C-8,-40 -5,-44 -5,-50 Z'))
  ctx.globalAlpha = before * 0.3
  ctx.strokeStyle = LIGHT
  ctx.lineWidth = 1
  ctx.stroke(svg('M0,-114 L0,-62 M14,-100 C10,-84 10,-72 16,-60 M-14,-100 C-10,-84 -10,-72 -16,-60 M58,-160 C62,-138 58,-118 46,-104 M-58,-160 C-62,-138 -58,-118 -46,-104'))
  ctx.globalAlpha = before
  ctx.restore()
}

// One of the giants of stone that hold the city together. Faces right.
export function holdfast(ctx, h) {
  ink(ctx, (p) => {
    p.poly([[-46, 6], [-42, -h * 0.5], [-34, -h * 0.72], [-14, -h * 0.8], [6, -h * 0.76], [20, -h * 0.6], [24, -h * 0.3], [34, 6]])
    p.poly([[-14, -h * 0.76], [-17, -h * 0.9], [-8, -h * 1.0], [5, -h * 0.98], [9, -h * 0.9], [13, -h * 0.86], [8, -h * 0.82], [5, -h * 0.76]])
    // The arm, held out over the gap
    p.poly([[0, -h * 0.74], [44, -h * 0.72], [96, -h * 0.63], [100, -h * 0.58], [92, -h * 0.55], [44, -h * 0.6], [2, -h * 0.6]])
    p.poly([[92, -h * 0.65], [112, -h * 0.66], [128, -h * 0.62], [124, -h * 0.57], [104, -h * 0.55], [92, -h * 0.55]])
    p.cut([[-30, -h * 0.5], [-8, -h * 0.44], [14, -h * 0.5]], 0.9, LIGHT, 0.3)
    p.cut([[-34, -h * 0.26], [-4, -h * 0.2], [22, -h * 0.28]], 0.9, LIGHT, 0.25)
  }, { tone: WASH, gap: 0.8 })
  mist(ctx, 60, h * 0.4, 0.8)
}

export function chain(ctx, [ax, ay], [bx, by], sag, t) {
  const count = Math.round(Math.hypot(bx - ax, by - ay) / 6)
  ctx.strokeStyle = INK
  ctx.lineWidth = 1.2
  for (let i = 0; i <= count; i++) {
    const k = i / count
    const x = lerp(ax, bx, k)
    const y = lerp(ay, by, k) + Math.sin(k * Math.PI) * (sag + Math.sin(t * 0.8) * 1.5)
    ctx.beginPath()
    ctx.ellipse(x, y, 3.3, i % 2 ? 1 : 2.1, 0, 0, Math.PI * 2)
    ctx.stroke()
  }
}

// A flower that is fed on blood. open: 0 to 1.
export function blossom(ctx, size, open, t, seed) {
  if (open <= 0) return
  const sway = Math.sin(t * 1.2 + seed) * 0.1
  ctx.save()
  ctx.rotate(sway)
  for (let ring = 0; ring < 2; ring++) {
    ctx.fillStyle = ring ? '#a82a1e' : BLOOD
    for (let i = 0; i < 6; i++) {
      ctx.save()
      ctx.rotate((i / 6) * Math.PI * 2 + ring * 0.5)
      ctx.beginPath()
      ctx.moveTo(0, 0)
      const l = size * open * (ring ? 0.66 : 1)
      ctx.bezierCurveTo(l * 0.5, -l * 0.4, l * 0.4, -l, 0, -l)
      ctx.bezierCurveTo(-l * 0.4, -l, -l * 0.5, -l * 0.4, 0, 0)
      ctx.fill()
      ctx.restore()
    }
  }
  ctx.fillStyle = INK
  ctx.beginPath()
  ctx.arc(0, 0, size * 0.16, 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()
}

// A map with a needle that always finds the one it is threaded for
export function huntersMap(ctx, t, aim) {
  ctx.fillStyle = '#dcc695'
  ctx.strokeStyle = INK
  ctx.lineWidth = 1.2
  ctx.beginPath()
  ctx.moveTo(-42, 26)
  ctx.quadraticCurveTo(-46, 0, -41, -27)
  ctx.quadraticCurveTo(0, -31, 42, -26)
  ctx.quadraticCurveTo(46, 0, 41, 27)
  ctx.quadraticCurveTo(0, 23, -42, 26)
  ctx.fill()
  ctx.stroke()
  ctx.lineWidth = 0.8
  ctx.beginPath()
  ctx.moveTo(-34, -9)
  ctx.bezierCurveTo(-20, -20, -8, -2, 6, -13)
  ctx.bezierCurveTo(16, -21, 26, -14, 34, -17)
  ctx.moveTo(-30, 15)
  ctx.bezierCurveTo(-12, 6, 4, 19, 32, 9)
  for (const x of [-24, -17, 17, 24]) {
    ctx.moveTo(x - 4, 4)
    ctx.lineTo(x, -4)
    ctx.lineTo(x + 4, 4)
  }
  ctx.stroke()
  ctx.save()
  ctx.rotate(aim + Math.sin(t * 7) * 0.05)
  ctx.fillStyle = INK
  ctx.beginPath()
  ctx.moveTo(23, 0)
  ctx.lineTo(-13, 2.4)
  ctx.lineTo(-13, -2.4)
  ctx.fill()
  ctx.strokeStyle = BLOOD
  ctx.lineWidth = 0.9
  ctx.beginPath()
  ctx.moveTo(-13, 0)
  ctx.quadraticCurveTo(-20, 5 + Math.sin(t * 3) * 2, -27, 1)
  ctx.stroke()
  ctx.restore()
}

// Woven long ago: people on their knees before somebody
export function tapestry(ctx, w, h) {
  ink(ctx, (p) => {
    p.poly([[-w / 2, -h], [w / 2, -h], [w / 2, 0], ...Array.from({ length: 13 }, (_, i) => [w / 2 - (i + 0.5) * w / 13, i % 2 ? 0 : 6]), [-w / 2, 0]])
    p.limb([-w / 2 - 6, -h], [w / 2 + 6, -h], 2, 2)
    p.cut([[-w / 2 + 5, -h + 6], [w / 2 - 5, -h + 6], [w / 2 - 5, -5], [-w / 2 + 5, -5], [-w / 2 + 5, -h + 6]], 1, LIGHT, 0.5)
    p.cut([[0, -h * 0.4], [0, -h * 0.72]], 6, LIGHT, 0.6)
    p.cut([[0, -h * 0.82], [0.1, -h * 0.82]], 7, LIGHT, 0.7)
    for (const x of [-0.34, -0.21, 0.21, 0.34]) {
      const side = Math.sign(x)
      p.cut([[x * w, -h * 0.4], [x * w + 0.1, -h * 0.4]], 6, LIGHT, 0.6)
      p.cut([[x * w + side * 1.5, -h * 0.33], [x * w + side * 3, -h * 0.2], [x * w - side * 3, -h * 0.16]], 4, LIGHT, 0.5)
    }
  }, { tone: '#4a2f22' })
}

export function bottle(ctx, size, t) {
  for (let i = 0; i < 5; i++) glow(ctx, Math.cos(t + i * 1.3) * size * 0.5, Math.sin(t * 1.2 + i) * size * 0.6, size, DARK, 0.4)
  ctx.save()
  ctx.scale(size, size)
  ctx.fillStyle = 'rgba(238, 226, 190, 0.85)'
  ctx.strokeStyle = INK
  ctx.lineWidth = 0.09
  const body = new Path2D('M-0.18,-1.1 L-0.18,-0.55 C-0.75,-0.35 -0.75,0.95 -0.45,1 L0.45,1 C0.75,0.95 0.75,-0.35 0.18,-0.55 L0.18,-1.1 Z')
  ctx.fill(body)
  ctx.save()
  ctx.clip(body)
  for (let i = 0; i < 7; i++) glow(ctx, Math.sin(t * 1.3 + i * 2) * 0.3, 0.45 + Math.cos(t + i) * 0.3, 0.5, DARK, 0.8)
  ctx.restore()
  ctx.stroke(body)
  ctx.fillStyle = INK
  ctx.fillRect(-0.24, -1.36, 0.48, 0.32)
  ctx.restore()
}

// An open book or a letter, big enough to see that it matters
export function pages(ctx, t) {
  glow(ctx, 0, 0, 60, GOLD, 0.35)
  ctx.fillStyle = '#ead9ae'
  ctx.strokeStyle = INK
  ctx.lineWidth = 1.2
  for (const side of [-1, 1]) {
    ctx.beginPath()
    ctx.moveTo(0, 14)
    ctx.quadraticCurveTo(side * 16, 4, side * 36, 11)
    ctx.lineTo(side * 36, -25)
    ctx.quadraticCurveTo(side * 16, -32, 0, -22)
    ctx.closePath()
    ctx.fill()
    ctx.stroke()
    ctx.lineWidth = 0.7
    for (let i = 0; i < 6; i++) {
      ctx.beginPath()
      ctx.moveTo(side * 5, -16 + i * 5)
      ctx.quadraticCurveTo(side * 16, -21 + i * 5, side * (30 - 8 * hash(i + side)), -18 + i * 5)
      ctx.stroke()
    }
    ctx.lineWidth = 1.2
  }
}

export function bridge(ctx, w) {
  ink(ctx, (p) => {
    p.curve((path) => {
      path.moveTo(-w / 2, 0)
      path.quadraticCurveTo(0, -46, w / 2, 0)
      path.lineTo(w / 2, 6)
      path.quadraticCurveTo(0, -36, -w / 2, 6)
    })
    for (let i = 1; i < 10; i++) {
      const k = i / 10
      const y = -92 * k * (1 - k)
      p.limb([-w / 2 + w * k, y], [-w / 2 + w * k, y - 13], 0.8, 0.8)
    }
    p.curve((path) => {
      path.moveTo(-w / 2, -13)
      path.quadraticCurveTo(0, -59, w / 2, -13)
      path.lineTo(w / 2, -11)
      path.quadraticCurveTo(0, -57, -w / 2, -11)
    })
  }, { tone: '#3a2a1c' })
}

export const fireGlow = (ctx, x, y, r, alpha) => glow(ctx, x, y, r, EMBER, alpha)

// ── The theatre itself ───────────────────────────────────────────────────────

// Curtains on both sides of the stage. open: 0 closed to 1.
export function curtain(ctx, w, h, open, t) {
  ink(ctx, (p) => {
    for (const side of [-1, 1]) {
      const inner = side * w * 0.5 * open
      const outer = side * w * 0.62
      p.curve((path) => {
        path.moveTo(outer, -h)
        path.lineTo(outer, 4)
        for (let i = 0; i <= 6; i++) {
          const x = lerp(outer, inner, i / 6)
          path.quadraticCurveTo(x - side * 3, i % 2 ? 9 : 1, x, i % 2 ? 1 : 6)
        }
        path.bezierCurveTo(inner + side * (3 + Math.sin(t) * 2), -h * 0.3, inner + side * 26 * open, -h * 0.6, inner * 0.86, -h)
      })
      for (let i = 1; i < 6; i++) p.cut([[lerp(outer, inner * 0.9, i / 6), -h + 4], [lerp(outer, inner, i / 6) + side * 4 * Math.sin(i), -h * 0.45], [lerp(outer, inner, i / 6), -3]], 0.8, LIGHT, 0.22)
    }
    p.poly([[-w * 0.66, -h - 16], [w * 0.66, -h - 16], [w * 0.66, -h], ...Array.from({ length: 23 }, (_, i) => [w * 0.66 - (i + 0.5) * w * 1.32 / 23, -h + (i % 2 ? 0 : 11)]), [-w * 0.66, -h]])
  }, { tone: '#2a1912', gap: 0 })
}

// The backs of those who came to listen
export function audience(ctx, w, t, seed = 1) {
  ink(ctx, (p) => {
    const count = Math.round(w / 23)
    for (let i = 0; i < count; i++) {
      const x = (i + 0.5) / count * w - w / 2 + (hash(seed + i) - 0.5) * 6
      const y = -11 - hash(seed * 3 + i) * 7 + Math.sin(t * 0.8 + i * 1.9) * 1.1
      p.dot([x, y - 7], 6, 7.4)
      p.soft([[x - 15, 12], [x - 13, y + 1], [x - 4, y - 2], [x + 4, y - 2], [x + 13, y + 1], [x + 15, 12]])
      if (hash(seed + i * 5) > 0.7) p.poly([[x - 9, y - 10], [x, y - 23], [x + 9, y - 10]])
    }
  }, { gap: 0.8 })
}
