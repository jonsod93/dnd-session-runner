// The air that moves coat tails, robes and hair (see Tail in cutout.js).

// Slow swirls that carry everything along, with a gust now and then
function windAt(x, y, t, out) {
  const gust = 0.65 + 0.35 * Math.sin(t * 0.7) + 0.3 * Math.sin(t * 1.9 + 1)
  out[0] = gust * (0.55 + 0.9 * Math.sin(y * 2.3 + t * 1.1) + 0.5 * Math.sin(x * 3.1 - t * 1.7 + y * 4.2))
  out[1] = gust * (0.25 + 0.55 * Math.sin(x * 2.7 + t * 1.3) + 0.35 * Math.sin(y * 3.7 - t * 2.1 + x))
}
const wind = [0, 0]
// How much of it there is. Without any, what hangs comes to rest: then only what moves is
// seen to move.
let breeze = 1
export const setBreeze = (k) => { breeze = k }
export const breezeAt = (x, y, t) => { windAt(x, y, t, wind); return [wind[0] * breeze, wind[1] * breeze] }
