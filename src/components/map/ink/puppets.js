import { Vector3 } from 'three'
import { ease, lerp } from './figure'
import { during } from './play'

// Puppets of ink, and the one who moves them. The narrator looms behind the stage, raises
// them out of the ground with an open hand, conducts them for a while and lets them go. Use
// it sparingly: at the beginning of a story, or when somebody leaves it.

const BELOW = -2.3 // where they wait
const a = new Vector3()

// How high above the stage somebody is who is raised at `up` and set down two seconds
// later. down: when they are taken away again.
export const height = (up, down = Infinity) => (t) => {
  const k = ease((t - up) / 1.8)
  return lerp(lerp(BELOW, 0.2, k), 0, ease((t - up - 1.85) / 0.6)) + (t > down ? lerp(0, BELOW, ease((t - down - 0.5) / 1.9)) : 0)
}

// Somebody he moves with his hand, from `up` until `free`. limp(t): how much of their life he
// has taken back, 0 to 1. He closes his hand around it. Only the left one does this: the other
// looked wrong, and hangs at his side. alone: when that hand is busy with somebody else.
export function raise(one, { alone = false, up, free, tall = 1.9, limp = () => 0 }) {
  const { figure } = one
  const stay = one.stays.find((s) => s.from <= up + 0.5 && s.to > up)
  const { path } = stay
  // He moves his fingers for a moment, rests, and does it again
  const beat = (t) => during(t, up + 2.1, free, 0.6, 0.6) * (0.5 - 0.5 * Math.cos((t - up - 2.1) * 1.9)) ** 1.5
  const { tweak } = figure
  const [to, pole] = [new Vector3(), new Vector3()]
  figure.tweak = (t, bones) => {
    tweak?.(t, bones)
    const k = during(t, up - 0.5, free + 0.6, 0.1, 0.9) * (1 - limp(t)) * 0.85
    if (k <= 0.01 || one.stay !== stay) return
    // Their arms have no will of their own yet
    figure.root.updateMatrixWorld(true)
    const way = Math.sign(Math.sin(figure.root.rotation.y)) || 1
    const lift = beat(t - 0.18)
    for (const [side, ahead, much] of [['l', 0.34, 0.3], ['r', 0.16, 0.12]]) {
      const shoulder = pole.setFromMatrixPosition(bones[`upperarm_${side}`].matrixWorld)
      to.setFromMatrixPosition(bones[`hand_${side}`].matrixWorld)
      // Hanging down beside them, until he lifts them a little
      a.set(shoulder.x + way * (0.04 + ahead * lift) * figure.size, shoulder.y + (much * lift - 0.53) * figure.size, shoulder.z)
      to.lerp(a, k)
      // Elbows behind them and a little out from the body, never through it
      pole.x -= way * 0.45
      pole.y -= 0.6
      pole.z += (Math.sign(to.z - figure.root.position.z) || 1) * 0.35
      figure.lead(side, to, pole)
    }
  }
  return {
    hand: alone ? null : 'l', from: up - 1.3, to: free + 0.5,
    // The tip of his middle finger, beside them and palm up. It only lifts a little as they
    // rise, and moves first.
    at(t) {
      const x = path(up)[0]
      const y = path(t + 0.2)[1]
      return [x - 0.8, y * 0.35 + tall * 0.85 + 0.1 * beat(t) + 0.12 * ease((t - free) / 1)]
    },
    lifts(t) {
      const k = beat(t)
      const shut = -limp(t) * during(t, up, free + 0.4, 0.5, 0.8)
      return Object.fromEntries(['index', 'middle', 'ring', 'pinky', 'thumb'].map((finger, i) => [finger, shut + [1.5, 1.1, 0.8, 0.5, 0][i] * k * (1 + shut)]))
    },
    down: (t) => lerp(12, -4, beat(t)),
  }
}

// Where his hands go: to whoever each of them moves, or to where they rest
export const conducting = (held, rest) => (t) => Object.fromEntries(['l', 'r'].map((side) => {
  let [x, y, z, k, open = 0, lifts = {}, down = 8] = rest(t)[side]
  for (const one of held) {
    if (one.hand !== side || t < one.from || t > one.to + 1.4) continue
    const grab = during(t, one.from, one.to + 1.4, 1.3, 1.5)
    const [hx, hy] = one.at(t)
    x = lerp(x, hx, grab)
    y = lerp(y, hy, grab)
    k = lerp(k, 1, grab)
    open = Math.max(open, grab)
    down = lerp(down, one.down(t), grab)
    for (const [finger, up] of Object.entries(one.lifts(t))) lifts = { ...lifts, [finger]: (lifts[finger] ?? 0) + up * grab }
  }
  return [side, [x, y, z, k, open, lifts, down]]
}))
