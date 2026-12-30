// Timing and poses. Everything in a scene follows from the time alone, so it can be
// paused or restarted.

export const clamp = (v, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v))
export const lerp = (a, b, k) => a + (b - a) * k
export const ease = (k) => k * k * (3 - 2 * k)
export const span = (t, from, to) => clamp((t - from) / (to - from))
export const hash = (n) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453
  return s - Math.floor(s)
}

// 0 to 1 and back, for things that fade in and out
export const during = (t, from, to, fadeIn = 0.8, fadeOut = 0.8) =>
  Math.min(ease(span(t, from, from + fadeIn)), ease(1 - span(t, to - fadeOut, to)))

// How present something is while it is on stage: it blooms in and dissolves again
export const pop = (t, from, to = Infinity) => Math.min(ease(span(t, from, from + 1.1)), ease(clamp((to - t) / 0.7)))

// ── Poses ────────────────────────────────────────────────────────────────────
// Angles in degrees: 0 hangs straight down, 90 points forward, 180 up.
// t/s: thigh and shin, a/f: upper arm and forearm, F: the near side, B: the far
// side, w: what is held. `fall` lays the figure down on its back.

export const STAND = {
  lean: 1, head: 2, tF: 9, sF: 1, tB: -9, sB: -13, aF: 9, fF: 32, aB: -15, fB: 6, w: 52, fall: 0, wind: 0.1,
}
const pose = (changes) => ({ ...STAND, ...changes })

export const GUARD = pose({ lean: 8, tF: 34, sF: 2, tB: -24, sB: -40, aF: 48, fF: 104, aB: 30, fB: 88, w: 150 })
export const KNEEL = pose({ lean: 14, tF: 84, sF: 2, tB: -4, sB: -86, aF: 40, fF: 62, aB: 30, fB: 60, head: 14, w: 90 })
export const BOWED = pose({ lean: 26, head: 30, tF: 60, sF: -84, tB: 50, sB: -88, aF: -34, fF: -14, aB: -34, fB: -14 })
export const BOUND = pose({ lean: 10, head: 18, aF: -26, fF: 20, aB: -28, fB: 18 })
export const CAST = pose({ lean: -4, tF: 16, tB: -18, sB: -24, aF: 118, fF: 150, aB: 60, fB: 96, w: 176 })
export const REACH = pose({ lean: 10, tF: 18, tB: -14, sB: -22, aF: 74, fF: 88, aB: 10, fB: 30, w: 90 })
export const FEAR = pose({ lean: -12, head: -8, tF: 12, tB: -20, sB: -26, aF: 96, fF: 150, aB: 84, fB: 140, w: 170 })
export const LIE = pose({ fall: 1, aF: -12, fF: 4, aB: 14, fB: 18, tF: 3, tB: -3, sB: -3 })
export const CARRY = pose({ lean: -6, aF: 62, fF: 92, aB: 58, fB: 90, w: 90 })

export function blend(a, b, k) {
  const out = {}
  for (const key in STAND) out[key] = lerp(a[key], b[key], k)
  return out
}

export function walking(phase, energy = 1) {
  const s = Math.sin(phase)
  const c = Math.cos(phase)
  const tF = 27 * s * energy
  const tB = -27 * s * energy
  return pose({
    lean: 6 * energy,
    wind: energy,
    tF, sF: tF - 6 - 42 * Math.max(0, c) * energy,
    tB, sB: tB - 6 - 42 * Math.max(0, -c) * energy,
    aF: -22 * s * energy, fF: 20 - 16 * s * energy,
    aB: 22 * s * energy, fB: 22 + 16 * s * energy,
    w: 62 - 8 * s,
  })
}

const WINDUP = pose({ lean: -10, tF: 10, tB: -20, sB: -30, aF: 170, fF: 222, aB: 40, fB: 80, w: 250 })
const STRIKE = pose({ wind: 0.8, lean: 20, tF: 46, sF: 4, tB: -34, sB: -46, aF: 68, fF: 66, aB: -30, fB: -10, w: 58 })

// One blow: from guard, over the shoulder, down, and back
export function strike(k) {
  if (k <= 0 || k >= 1) return GUARD
  if (k < 0.4) return blend(GUARD, WINDUP, ease(k / 0.4))
  if (k < 0.55) return blend(WINDUP, STRIKE, ((k - 0.4) / 0.15) ** 2)
  return blend(STRIKE, GUARD, ease((k - 0.55) / 0.45))
}

// With a violin under the chin
export const playing = (t) => {
  const s = Math.sin(t * 4.2)
  return pose({ lean: -3 + Math.sin(t * 1.1) * 4, head: 12, tF: 12, tB: -12, sB: -18, aB: 66, fB: 104, aF: 40 + s * 9, fF: 128 - s * 16, wind: 0.35 })
}

// Alive while standing still
export function breathe(from, t, seed = 0) {
  const s = Math.sin(t * 1.7 + seed * 5)
  return { ...from, lean: from.lean + s * 1.2, aF: from.aF + s * 2, fF: from.fF + s * 2, head: from.head + s }
}
