import { FAINT, INK, LIGHT, WASH, ink } from './figures'
import { clamp, hash, lerp } from './motion'

// Things that stand on the map around the figures, in map units with the ground at
// 0,0. All ink: the further away, the thinner. Colour is kept for what burns, for
// the stones that bring people back, for blood and for the red moths.

export const DARK = '17, 9, 5' // INK, for soft sprites
export const EMBER = '236, 122, 34'
export const GOLD = '244, 190, 92'
export const BLOOD = '#8e1c14'

const sprites = new Map()
function sprite(color, wide) {
  const key = color + wide
  if (!sprites.has(key)) {
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = wide ? 256 : 64
    const half = canvas.width / 2
    const ctx = canvas.getContext('2d')
    const fill = ctx.createRadialGradient(half, half, 0, half, half, half)
    const stops = wide ? [[0, 1], [0.45, 0.98], [0.66, 0.78], [0.84, 0.3], [1, 0]] : [[0, 1], [0.45, 0.45], [1, 0]]
    for (const [at, alpha] of stops) fill.addColorStop(at, `rgba(${color}, ${alpha})`)
    ctx.fillStyle = fill
    ctx.fillRect(0, 0, canvas.width, canvas.width)
    sprites.set(key, canvas)
  }
  return sprites.get(key)
}

// A soft round spot. `wide` ones are full until close to the edge.
export function glow(ctx, x, y, r, color, alpha, squash = 1, wide = false) {
  if (alpha <= 0.003) return
  const before = ctx.globalAlpha
  ctx.globalAlpha = before * clamp(alpha)
  ctx.drawImage(sprite(color, wide), x - r, y - r * squash, r * 2, r * 2 * squash)
  ctx.globalAlpha = before
}

// Lets the foot of something fade into the page
export function mist(ctx, half, height, strength = 0.85) {
  const fade = ctx.createLinearGradient(0, -height, 0, 0)
  fade.addColorStop(0, 'rgba(0, 0, 0, 0)')
  fade.addColorStop(1, `rgba(0, 0, 0, ${strength})`)
  ctx.globalCompositeOperation = 'destination-out'
  ctx.fillStyle = fade
  ctx.fillRect(-half, -height, half * 2, height + 4)
  ctx.globalCompositeOperation = 'source-over'
}

const FIRELIGHT = '#f0a040'

// Crooked, with an upper floor that leans out over the street
export function house(ctx, w, h, seed, burning = 0) {
  const skew = (hash(seed) - 0.5) * 7
  const roof = h * (0.75 + 0.2 * hash(seed + 3))
  const ridge = [skew - w * 0.22, skew + w * 0.24]
  ink(ctx, (p) => {
    p.poly([[-w * 0.43, 0], [-w * 0.42, -h * 0.5], [w * 0.42, -h * 0.5], [w * 0.44, 0]])
    p.poly([[-w * 0.5, -h * 0.46], [-w * 0.48 + skew * 0.4, -h], [w * 0.48 + skew * 0.4, -h], [w * 0.5, -h * 0.46]])
    // Roof with a sagging ridge, chimney and a dormer
    p.curve((path) => {
      path.moveTo(-w * 0.6, -h * 0.93)
      path.quadraticCurveTo(-w * 0.36, -h - roof * 0.36, ridge[0], -h - roof)
      path.quadraticCurveTo(skew, -h - roof + 4, ridge[1], -h - roof - 1)
      path.quadraticCurveTo(w * 0.38, -h - roof * 0.36, w * 0.6, -h * 0.93)
      path.lineTo(w * 0.46, -h * 0.98)
      path.lineTo(-w * 0.46, -h * 0.98)
      path.closePath()
    })
    const cx = seed % 2 ? w * 0.26 : -w * 0.24
    p.poly([[cx - 3.6, -h - roof * 0.4], [cx - 3.2, -h - roof * 1.2], [cx - 4.6, -h - roof * 1.24], [cx + 4.8, -h - roof * 1.26], [cx + 3.4, -h - roof * 1.2], [cx + 3.6, -h - roof * 0.4]])
    const light = burning > 0.1 ? FIRELIGHT : LIGHT
    const shine = burning > 0.1 ? 0.95 : 0.5
    p.cut([[-w * 0.24, -h * 0.66], [-w * 0.24, -h * 0.82]], w * 0.1, light, shine)
    p.cut([[w * 0.18, -h * 0.66], [w * 0.18, -h * 0.82]], w * 0.1, light, shine)
    p.cut([[w * 0.24, -h * 0.2], [w * 0.24, -h * 0.32]], w * 0.09, light, shine)
    p.cut([[-w * 0.47, -h * 0.48], [w * 0.47, -h * 0.48]], 0.8, LIGHT, 0.4)
    p.cut([[-w * 0.05, -h * 0.98], [-w * 0.05, -h * 0.5]], 0.6, LIGHT, 0.25)
  }, { tone: WASH, gap: 1 })
  mist(ctx, w * 0.6, h * 0.55)
}

// Narrow and steep, for a city that takes itself seriously
export function spire(ctx, w, h, seed, lit = 0) {
  const tip = h * (0.55 + 0.4 * hash(seed))
  const near = seed % 2
  ink(ctx, (p) => {
    p.poly([[-w * 0.52, 0], [-w * 0.47, -h * 0.5], [-w * 0.44, -h], [w * 0.44, -h], [w * 0.47, -h * 0.5], [w * 0.52, 0]])
    p.curve((path) => {
      path.moveTo(-w * 0.62, -h + 2)
      path.quadraticCurveTo(-w * 0.2, -h - tip * 0.25, 0, -h - tip)
      path.quadraticCurveTo(w * 0.2, -h - tip * 0.25, w * 0.62, -h + 2)
      path.closePath()
    })
    p.limb([0, -h - tip + 4], [0, -h - tip - 12], 0.9, 0.3)
    // Turrets at the corners
    for (const side of [-1, 1]) {
      p.poly([[side * w * 0.36, -h * 0.72], [side * w * 0.36, -h - 7], [side * w * 0.46, -h - 24 - 8 * hash(seed + side)], [side * w * 0.6, -h - 7], [side * w * 0.58, -h * 0.78]])
    }
    const rows = Math.floor(h / 21)
    for (let row = 0; row < rows; row++) {
      for (const side of [-0.2, 0.2]) {
        if (hash(seed * 7 + row * 3 + side * 5) > 0.62) continue
        const y = -20 - row * 20
        p.cut([[side * w, y], [side * w, y - 6]], 2.4, LIGHT, lit ? 0.85 : 0.3)
      }
    }
  }, { tone: near ? WASH : FAINT, gap: 1 })
  mist(ctx, w * 0.66, h * 0.7)
}

export function warehouse(ctx, w, h, open = 0) {
  ink(ctx, (p) => {
    p.poly([[-w * 0.5, 0], [-w * 0.49, -h], [w * 0.49, -h], [w * 0.5, 0]])
    p.poly([[-w * 0.54, -h + 5], [-w * 0.44, -h - 30], [-w * 0.1, -h - 33], [w * 0.2, -h - 31], [w * 0.43, -h - 34], [w * 0.54, -h + 5]])
    // The beam and hook of a hoist
    p.limb([0, -h - 14], [w * 0.17, -h - 17], 1.8, 1.4)
    for (let i = 1; i < 14; i++) p.cut([[-w / 2 + (w * i) / 14, -6], [-w / 2 + (w * i) / 14, -h + 5]], 0.6, LIGHT, 0.2 + 0.1 * hash(i))
  }, { tone: WASH, gap: 1 })
  ctx.fillStyle = open ? 'rgba(232, 214, 171, 0.8)' : INK
  ctx.fillRect(-w * 0.12, -h * 0.7, w * 0.24, h * 0.7)
  ctx.strokeStyle = INK
  ctx.lineWidth = 0.8
  ctx.beginPath()
  ctx.moveTo(w * 0.17, -h - 16)
  ctx.lineTo(w * 0.17, -h * 0.55)
  ctx.arc(w * 0.17 - 2.4, -h * 0.55, 2.4, 0, Math.PI)
  ctx.stroke()
  mist(ctx, w * 0.56, h * 0.4, 0.6)
}

export function crates(ctx, seed) {
  ink(ctx, (p) => {
    const box = (x, y, s, turn) => {
      p.poly([[x, y], [x + turn, y - s], [x + s + turn, y - s], [x + s, y]])
      p.cut([[x + 2.4, y - 2], [x + s - 2 + turn, y - s + 2.4]], 0.6, LIGHT, 0.35)
      p.cut([[x + 2, y - 3], [x + 2 + turn, y - s + 2.4], [x + s - 2 + turn, y - s + 2.4], [x + s - 2, y - 3]], 0.6, LIGHT, 0.35)
    }
    box(-24, 0, 22, 0)
    box(0, 0, 25, 0.8)
    if (seed % 2) box(-13, -25.6, 19, -1)
    p.dot([31, -9], 6.5, 9)
  }, { tone: '#34251a', gap: 1.2 })
}

export function tent(ctx, w, h) {
  ink(ctx, (p) => {
    p.curve((path) => {
      path.moveTo(-w * 0.5, 0)
      path.quadraticCurveTo(-w * 0.18, -h * 0.42, -w * 0.03, -h)
      path.lineTo(w * 0.05, -h * 0.98)
      path.quadraticCurveTo(w * 0.2, -h * 0.42, w * 0.5, 0)
      path.closePath()
    })
    p.limb([-w * 0.06, -h - 10], [w * 0.04, -h + 8], 0.8, 1)
    p.limb([w * 0.08, -h - 9], [-w * 0.02, -h + 8], 0.8, 1)
    p.cut([[0, -h * 0.72], [-w * 0.1, 0]], 1, LIGHT, 0.55)
    p.cut([[0, -h * 0.72], [w * 0.09, 0]], 1, LIGHT, 0.55)
  }, { tone: WASH })
  mist(ctx, w * 0.5, h * 0.3, 0.6)
}

export function palisade(ctx, count) {
  ink(ctx, (p) => {
    for (let i = 0; i < count; i++) {
      const x = (i - count / 2) * 9
      const h = 50 + hash(i + count) * 22
      const lean = (hash(i * 3 + count) - 0.5) * 5
      p.poly([[x, 0], [x + lean, -h], [x + 4.4 + lean, -h - 12], [x + 8.4 + lean, -h + 2], [x + 8.8, 0]])
    }
    p.cut([[(-count / 2) * 9, -25], [(count / 2) * 9, -27]], 1.1, LIGHT, 0.35)
  }, { tone: FAINT, gap: 0.6 })
  mist(ctx, count * 4.7, 44)
}

export function banner(ctx, h, t) {
  const wave = (k) => Math.sin(t * 2.6 - k * 3) * 3 * k
  ink(ctx, (p) => {
    p.limb([0, 0], [0.6, -h], 1.3, 0.9)
    p.curve((path) => {
      path.moveTo(0, -h + 2)
      path.quadraticCurveTo(14, -h - 1 + wave(0.5), 34, -h + 6 + wave(1))
      path.lineTo(25, -h + 15 + wave(0.8))
      path.lineTo(35, -h + 22 + wave(1.1))
      path.lineTo(22, -h + 27 + wave(0.7))
      path.lineTo(29, -h + 37 + wave(1.1))
      path.quadraticCurveTo(13, -h + 32 + wave(0.5), 0, -h + 33)
      path.closePath()
    })
  })
}

// Fire, as licks of light that rise and cool. Its foot is centred on x,y.
export function flames(ctx, x, y, w, h, t, seed) {
  if (h < 2) return
  const count = 15
  for (let i = 0; i < count; i++) {
    const k = (t * (0.85 + 0.5 * hash(seed + i)) + hash(seed * 3 + i)) % 1
    const place = hash(seed * 5 + i) - 0.5
    const tall = 1 - Math.abs(place) * 1.1
    const px = x + place * w * (1 - k * 0.55) + Math.sin(t * 5 + i * 2 + k * 5) * w * 0.05
    const size = (w * 0.13 + h * 0.1) * (1 - k * 0.72)
    const color = k < 0.2 ? '255, 200, 112' : k < 0.6 ? EMBER : '140, 40, 12'
    glow(ctx, px, y - k * h * tall, size, color, 0.95 * Math.sin(Math.min(1, k * 1.15 + 0.12) * Math.PI) ** 0.6, 1.9)
  }
}

export function campfire(ctx, t, size = 1) {
  if (size > 0.05) flames(ctx, 0, -3, 20, 34 * size, t, 5)
  ink(ctx, (p) => {
    p.limb([-12, -1], [10, -6], 1.9, 1.5)
    p.limb([-10, -6.5], [12, -1], 1.6, 1.9)
    p.limb([-3, -8], [2, -1], 1.4, 1.8)
  }, { gap: 0 })
}

export function smoke(ctx, x, y, t, seed, { rise = 110, size = 20, alpha = 0.35, count = 11, color = DARK } = {}) {
  for (let i = 0; i < count; i++) {
    const k = (t * 0.13 + i / count + hash(seed + i)) % 1
    const drift = Math.sin(k * 4 + seed + i) * 8 + k * 30
    glow(ctx, x + drift, y - k * rise, size * (0.45 + k * 1.4), color, alpha * Math.sin(k * Math.PI))
  }
}

export function sparks(ctx, x, y, t, seed, { count = 10, spread = 40, rise = 100, color = `rgb(${EMBER})`, size = 1.1 } = {}) {
  ctx.fillStyle = color
  const before = ctx.globalAlpha
  for (let i = 0; i < count; i++) {
    const k = (t * (0.22 + 0.2 * hash(seed + i)) + hash(seed * 3 + i)) % 1
    ctx.globalAlpha = before * (1 - k)
    ctx.beginPath()
    ctx.arc(x + (hash(i + seed * 5) - 0.5) * spread + Math.sin(t * 2 + i) * 6, y - k * rise, size * (1 - k * 0.5), 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.globalAlpha = before
}

// Steel meeting steel. k from 0 to 1.
export function clash(ctx, x, y, k) {
  if (k <= 0 || k >= 1) return
  glow(ctx, x, y, 15 * (1 - k * 0.5), GOLD, 0.9 * (1 - k))
  ctx.strokeStyle = '#ffe9b8'
  ctx.lineWidth = 1.1 * (1 - k)
  ctx.beginPath()
  for (let i = 0; i < 9; i++) {
    const a = hash(i) * Math.PI * 2
    const from = 3 + k * 12
    const to = from + 7 * (1 - k) * (0.4 + hash(i + 3))
    ctx.moveTo(x + Math.cos(a) * from, y + Math.sin(a) * from + k * k * 9)
    ctx.lineTo(x + Math.cos(a) * to, y + Math.sin(a) * to + k * k * 9)
  }
  ctx.stroke()
}

// Sun or moon: left bare, with the ink washed around it
export function heavenly(ctx, y, kind, t) {
  ctx.save()
  ctx.translate(0, -y)
  for (let i = 0; i < 7; i++) {
    const a = i * 0.9 + t * 0.05
    glow(ctx, Math.cos(a) * 17, Math.sin(a) * 12, 34, DARK, kind === 'sun' ? 0.24 : 0.3, 0.8)
  }
  const disc = (operation, color) => {
    ctx.globalCompositeOperation = operation
    ctx.fillStyle = color
    ctx.beginPath()
    if (kind === 'sun') ctx.arc(0, 0, 17, 0, Math.PI * 2)
    else {
      // A circle with another taken out of it
      ctx.arc(0, 0, 17, 0.437, 4.808)
      ctx.arc(7, -4, 14, -1.964, 0.926, true)
    }
    ctx.fill()
  }
  const alpha = ctx.globalAlpha
  ctx.globalAlpha = 1
  disc('destination-out', '#000')
  ctx.globalAlpha = alpha
  disc('source-over', '#f3e6c2')
  ctx.globalCompositeOperation = 'source-over'
  // A thread of cloud across it
  for (let i = 0; i < 5; i++) glow(ctx, -26 + i * 12 + Math.sin(t * 0.12) * 12, 6 + Math.sin(i) * 1.6, 13, DARK, 0.4, 0.16)
  ctx.restore()
}

export const DECK = 24 // height of the deck above the water, at the ship's own size

// A ship seen from the side, bow to the right. 200 units long.
export function ship(ctx, t, { lit = 0, furled = 0 } = {}) {
  const breath = Math.sin(t * 1.1) * 2
  const full = 1 - furled
  const flap = (k) => Math.sin(t * 5 - k * 4) * 2.4 * k

  // Sails, thin enough for the light to come through
  const sails = [[-60, -108, -87, 12], [-60, -84, -58, 17], [0, -138, -109, 16], [0, -105, -62, 24], [52, -112, -89, 13], [52, -86, -58, 19]]
  ink(ctx, (p) => {
    for (const [x, top, bottom, half] of sails) {
      const low = top + (bottom - top) * Math.max(0.13, full)
      const belly = (half * 0.55 + breath) * full
      p.curve((path) => {
        path.moveTo(x - half, top)
        path.lineTo(x + half, top)
        path.quadraticCurveTo(x + half + belly * 1.7, (top + low) / 2, x + half + belly * 0.8, low)
        path.quadraticCurveTo(x + belly * 0.4, low - 9 * full, x - half + belly * 0.2, low + 1)
        path.quadraticCurveTo(x - half + belly * 1.1, (top + low) / 2, x - half, top)
      })
      for (const k of [-0.5, 0, 0.5]) {
        p.cut(Array.from({ length: 9 }, (_, i) => {
          const down = i / 8
          return [x + half * k + belly * (0.55 * down + 1.1 * Math.sin(down * Math.PI) * 0.6), lerp(top + 2, low - 5 * full, down)]
        }), 0.6, LIGHT, 0.3)
      }
    }
    if (full > 0.2) {
      for (const [bx, by, tx, ty] of [[128, -53, 54, -108], [110, -44, 54, -88]]) {
        p.curve((path) => {
          path.moveTo(bx, by)
          path.quadraticCurveTo(lerp(bx, tx, 0.5) + 4, lerp(by, ty, 0.5) + 3, tx, ty)
          path.quadraticCurveTo(tx + 14, lerp(by, ty, 0.35), tx + 13, -52)
          path.quadraticCurveTo(lerp(bx, tx, 0.4), by + 2, bx, by)
        })
      }
    }
  }, { tone: '#806a49', gap: 1 })

  ink(ctx, (p) => {
    const mast = (x, h) => {
      p.limb([x, -DECK + 4], [x + 1, -h], 1.9, 0.7)
      p.curve((path) => {
        path.moveTo(x + 1, -h - 1)
        path.quadraticCurveTo(x - 12, -h - 6 + flap(0.5), x - 26, -h - 1 + flap(1))
        path.quadraticCurveTo(x - 12, -h + 1 + flap(0.5), x + 1, -h + 4)
      })
    }
    mast(-60, 120)
    mast(0, 150)
    mast(52, 124)
    for (const [x, top, , half] of sails) p.limb([x - half - 3, top + 1], [x + half + 3, top - 1], 0.8, 0.8, 1.3)
    p.limb([88, -36], [132, -55], 2, 0.6)
    // Hull with its castles and the figurehead
    p.curve((path) => {
      path.moveTo(-103, -66)
      path.quadraticCurveTo(-94, -30, -90, -8)
      path.quadraticCurveTo(-84, 10, -60, 12)
      path.lineTo(56, 12)
      path.quadraticCurveTo(84, 8, 97, -26)
      path.quadraticCurveTo(103, -36, 113, -43)
      path.quadraticCurveTo(100, -40, 92, -37)
      path.lineTo(76, -34)
      path.lineTo(75, -29)
      path.quadraticCurveTo(20, -20, -44, -25)
      path.lineTo(-46, -42)
      path.lineTo(-74, -46)
      path.lineTo(-76, -62)
      path.closePath()
    })
    p.limb([-99, -65], [-101, -76], 0.8, 0.8)
    p.dot([-101, -78], 2.6, 3.4)
    for (let i = 0; i < 8; i++) p.limb([-74 + i * 4 - 2, -45], [-74 + i * 4 - 2, -50], 0.5, 0.5)
    p.limb([-76, -50.5], [-44, -47], 0.7, 0.7)
    p.carve('M-94,-34 Q-20,-12 95,-28', 0.8, LIGHT, 0.4)
    p.carve('M-91,-18 Q-10,-2 88,-14', 0.7, LIGHT, 0.28)
    p.carve('M-86,-3 Q0,7 78,-2', 0.7, LIGHT, 0.2)
    const shine = lit > 0.1 ? 0.95 : 0.4
    for (const x of [-95, -87, -79]) p.cut([[x, -52 + (x + 95) * 0.1], [x + 0.6, -47 + (x + 95) * 0.1]], 3, LIGHT, shine)
    for (const x of [-50, -26, -2, 22, 46]) p.cut([[x - 1, -10], [x + 1, -10]], 2.6, LIGHT, shine * 0.7)
  }, { gap: 1.2 })

  // Rigging
  ctx.strokeStyle = INK
  ctx.lineWidth = 0.5
  ctx.beginPath()
  for (const [ax, ay, bx, by] of [[-60, -119, -99, -62], [-60, -119, -36, -25], [0, -148, -44, -30], [0, -148, 34, -24], [0, -148, 52, -100], [52, -122, 24, -24], [52, -122, 78, -34], [52, -122, 130, -54], [-60, -119, 0, -112], [0, -148, 128, -53]]) {
    ctx.moveTo(ax, ay)
    ctx.quadraticCurveTo((ax + bx) / 2, (ay + by) / 2 + 3, bx, by)
  }
  ctx.stroke()
  if (lit) {
    glow(ctx, -101, -78, 20, GOLD, 0.75 * lit)
    glow(ctx, -101, -78, 4, '255, 240, 200', lit)
  }
}

// One swell of the sea, from -half to half. `body`: how dark the water is.
export function waves(ctx, half, t, seed, body) {
  const crest = (x) => Math.sin(x * 0.045 + t * 1.1 + seed * 1.9) * 2.6
    + Math.sin(x * 0.11 - t * 1.6 + seed * 4.1) * 1.5 + Math.sin(x * 0.23 + t * 2.1 + seed) * 0.7
  const line = () => {
    for (let x = -half; x <= half; x += 5) {
      if (x === -half) ctx.moveTo(x, crest(x))
      else ctx.lineTo(x, crest(x))
    }
  }
  const deep = ctx.createLinearGradient(0, -4, 0, 26)
  deep.addColorStop(0, `rgba(${DARK}, ${body})`)
  deep.addColorStop(0.35, `rgba(${DARK}, ${body * 0.55})`)
  deep.addColorStop(1, `rgba(${DARK}, 0)`)
  ctx.beginPath()
  line()
  ctx.lineTo(half, 28)
  ctx.lineTo(-half, 28)
  ctx.closePath()
  ctx.fillStyle = deep
  ctx.fill()
  ctx.beginPath()
  line()
  ctx.strokeStyle = `rgba(${DARK}, ${Math.min(1, body + 0.3)})`
  ctx.lineWidth = 0.9
  ctx.stroke()
  // The sea has no edge
  ctx.globalCompositeOperation = 'destination-out'
  for (const side of [-1, 1]) {
    const away = ctx.createLinearGradient(side * half * 0.62, 0, side * half, 0)
    away.addColorStop(0, 'rgba(0, 0, 0, 0)')
    away.addColorStop(1, 'rgba(0, 0, 0, 1)')
    ctx.fillStyle = away
    ctx.fillRect(side > 0 ? half * 0.62 : -half - 2, -8, half * 0.38 + 2, 38)
  }
  ctx.globalCompositeOperation = 'source-over'
}

export function raccoon(ctx, phase, t) {
  const step = Math.sin(phase) * 3.6
  const wag = Math.sin(t * 2.6) * 2
  ink(ctx, (p) => {
    p.curve((path) => {
      path.moveTo(-8, -9)
      path.bezierCurveTo(-15, -14, -20, -13 + wag, -27, -7 + wag)
      path.bezierCurveTo(-22, -5 + wag, -14, -4, -8, -5)
    })
    p.soft([[-12, -4], [-11, -13], [-3, -15], [6, -13], [9, -8], [5, -4], [-4, -3]])
    p.poly([[6, -13], [8, -17], [8.6, -20.4], [11, -17], [13, -20], [13.6, -16], [18.6, -11.4], [13, -8.6], [7, -8]])
    for (const [x, s] of [[-8, step], [-5, -step], [4, -step], [7, step]]) p.limb([x, -6], [x + s * 0.8, -0.8], 1.8, 0.9)
    for (const k of [0.3, 0.55, 0.8]) p.cut([[lerp(-9, -26, k), -11.5 + 3 * k + wag * k], [lerp(-9, -26, k) + 0.6, -5.4 + wag * k]], 1, LIGHT, 0.6)
    p.cut([[12, -14.6], [15, -13]], 0.8, LIGHT, 0.7)
  }, { gap: 1 })
}

export function bird(ctx, t, seed) {
  const flap = Math.sin(t * 6 + seed) * 5
  ctx.fillStyle = INK
  ctx.beginPath()
  ctx.moveTo(-10, -flap)
  ctx.quadraticCurveTo(-4, -4.6, 0, -0.6)
  ctx.quadraticCurveTo(4, -4.6, 10, -flap)
  ctx.quadraticCurveTo(4, -2.4, 1.6, 1.2)
  ctx.lineTo(-1.6, 1.2)
  ctx.quadraticCurveTo(-4, -2.4, -10, -flap)
  ctx.fill()
}

export function chicken(ctx, t, down = 0) {
  ctx.save()
  if (down) ctx.rotate(-1.55 * down)
  const peck = down ? 0 : Math.max(0, Math.sin(t * 5)) * 5
  ink(ctx, (p) => {
    p.limb([-1, -4], [-1.6, 0], 0.5, 0.4)
    p.limb([1.6, -4], [2, 0], 0.5, 0.4)
    p.soft([[-13, -15], [-5, -10], [2, -11], [6, -14], [8, -8], [3, -2], [-5, -3], [-9, -8]])
    p.dot([6.6, -14 + peck], 2.2)
    p.poly([[8.4, -14.6 + peck], [11.4, -13.4 + peck], [8.4, -13 + peck]])
    p.poly([[5, -15.6 + peck], [5.4, -18 + peck], [6.6, -16.6 + peck], [7.6, -18 + peck], [8.2, -15.4 + peck]])
  }, { gap: 0.8 })
  ctx.restore()
}

// A red moth. Drawn by the hundred.
export function moth(ctx, x, y, size, flap, color = BLOOD) {
  const open = 0.2 + 0.8 * Math.abs(Math.sin(flap))
  ctx.fillStyle = color
  ctx.beginPath()
  for (const side of [-1, 1]) {
    ctx.moveTo(x, y - size * 0.15)
    ctx.quadraticCurveTo(x + side * size * 0.5 * open, y - size * 0.95, x + side * size * open, y - size * 0.7)
    ctx.quadraticCurveTo(x + side * size * 0.95 * open, y - size * 0.05, x + side * size * 0.45 * open, y + size * 0.1)
    ctx.quadraticCurveTo(x + side * size * 0.7 * open, y + size * 0.55, x + side * size * 0.32 * open, y + size * 0.62)
    ctx.quadraticCurveTo(x + side * size * 0.1, y + size * 0.4, x, y + size * 0.3)
  }
  ctx.fill()
}

export function shard(ctx, size, t) {
  for (let i = 0; i < 4; i++) {
    const a = t * 0.8 + i * 1.57
    glow(ctx, Math.cos(a) * size * 0.4, Math.sin(a) * size * 0.4, size * 1.5, DARK, 0.4)
  }
  ink(ctx, (p) => {
    p.poly([[0.02, -1.1], [0.3, -0.5], [0.44, -0.12], [0.24, 0.5], [0.1, 1.05], [-0.16, 0.6], [-0.4, 0.2], [-0.26, -0.5]].map(([x, y]) => [x * size, y * size]))
    p.cut([[0, -size * 0.95], [size * 0.06, 0], [size * 0.08, size * 0.85]], 0.7, LIGHT, 0.8)
    p.cut([[size * 0.06, 0], [-size * 0.34, size * 0.18]], 0.5, LIGHT, 0.6)
    p.cut([[size * 0.06, 0], [size * 0.38, -size * 0.12]], 0.5, LIGHT, 0.6)
  }, { gap: 0 })
}

// One of the stones that can bring somebody back. Dark once it has.
export function stone(ctx, size, light, t) {
  glow(ctx, 0, 0, size * (2.4 + 3 * light), GOLD, light * (0.85 + 0.1 * Math.sin(t * 9)))
  ink(ctx, (p) => {
    p.poly([[0.05, -1], [0.7, -0.45], [0.75, 0.3], [0.2, 0.9], [-0.5, 0.75], [-0.85, 0.05], [-0.55, -0.7]].map(([x, y]) => [x * size, y * size]))
    if (light > 0) p.cut([[-size * 0.1, -size * 0.3], [size * 0.1, size * 0.3]], size * 0.9, '#ffe3a0', Math.min(1, 0.3 + light))
  }, { gap: 0 })
}
