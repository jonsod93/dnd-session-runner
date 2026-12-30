import { audience } from '../scenes/places'
import { follows } from './story'

// Shown at the last stop for as long as its own story has not been told: back to the one
// who tells it, and to those who listen.
const SIZE = 5.5
export const build = follows('final-stop', ({ beat }) => {
  const him = (b, how = {}) => b.who('idris', { size: SIZE, x: -1.9, y: -6.6, face: 1, z: -3.9, foot: [-0.4, 0.7], clean: false, bow: -0.2, nod: 0.12, do: [[-9, 'stand', { speed: 0.03 }]], hands: () => ({}), ...how })
  beat('«And that brings»', (b) => {
    b.shot(0.3, 1.85, 4.7).pan('«Or should i»-0.8', 0, 1.7, 5.2, 4).pan('«Choose well»-0.6', -0.6, 2.2, 4.2, 6)
    b.mood({ dim: 0.12 }).mood({ dim: 0.36 }, '«Choose well»-0.6', undefined, 5)
    b.grass(9, 0.2)
    const open = b.ramp([['«That part is»-0.8', 1, 1.6]])
    him(b, { hands: (t) => ({ r: [1.1, 2.9, -2.6, open(t) * (t < b.T('«Or should i»') + 3 ? 1 : 0.999), open(t), {}, 6] }), nod: [[0, 0.12, 0.01], ['«Or should i»', -0.04, 1.6]] })
    // Those on the stage turn to look at those who are watching
    const turn = { turns: [['«up to you»-0.2', -1]] }
    b.party({ odd: { x: 2.9, ...turn }, samuel: { x: 1.1, nod: [['«up to you»+0.6', 0.12]] }, marigold: { x: 2, nod: [['«up to you»+0.8', 0.15]] }, chamel: { x: 0.3 } }, { later: true })
    b.set((c, t) => audience(c, 300, t * 0.4), 0, { y: -0.75, w: 330, h: 50, below: 30, size: 0.85, on: 'near', live: true, fps: 12, in: '«Or should i»-0.4', takes: 2.4, z: 0 })
    b.light(0.4, 0.4, 3, 0.35, '«up to you»-0.4')
  }, { forms: 2.6 })
})
