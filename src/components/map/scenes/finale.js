import { ODD_LATER } from './cast'
import { REACH, STAND, lerp } from './motion'
import { GOLD, glow } from './props'
import { audience, curtain } from './places'
import { by, mood, party } from './stagecraft'
import { DUSK, NIGHT, still } from './theatre'

// Times are seconds into the recording final-stop. Shown at the last stop for as long
// as its own story has not been told.

export const finale = {
  length: 29,
  portraits: 'none',
  draw(s, t) {
    mood(s, [[0, DUSK, 0.6, 290], [18, NIGHT, 0.72, 270]])
    s.prop(0, -26, [0.1, 90], (c) => curtain(c, 250, 150, lerp(1, 0.02, by(t, 22.6, 28)), t), { over: t > 21 ? 60 : 0 })
    // Those on the stage turn to look at those who are watching
    const turned = t > 10.6
    party(s, [0.3, 28.4], {
      at: { odd: [28, 0], samuel: [-24, -8], marigold: [2, 10], chamel: [-54, 2] }, looks: { odd: ODD_LATER },
      face: turned ? { odd: -1, samuel: 1, marigold: 1, chamel: 1 } : 1,
      acts: { all: [[6, 10.6, still({ ...STAND, head: -14 })], [11, 21, still({ ...STAND, lean: 4, head: 20 })]], marigold: [[12.4, 20, still({ ...REACH, w: 178 })]] },
    })
    s.prop(0, 54, [0.4, 90], (c) => audience(c, 250, t), { over: 80 })
    // And who might that be?
    s.prop(0, 60, [10.4, 90], (c) => glow(c, 0, -20, 150, GOLD, 0.5 + 0.06 * Math.sin(t * 3), 0.5), { over: 78 })
  },
}
