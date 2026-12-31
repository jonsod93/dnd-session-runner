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

export function blend(a, b, k) {
  const out = {}
  for (const key in STAND) out[key] = lerp(a[key], b[key], k)
  return out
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

