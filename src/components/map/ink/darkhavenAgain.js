import { banner } from '../scenes/props'
import { ash, capital, spears } from './sets'
import { follows } from './story'

export const build = follows('21-darkhaven-once-more', ({ beat }) => {
  // The same gates, the same ash on the wind
  beat('«They came back to»', (b) => {
    capital(b, 0.4)
    ash(b)
    b.shot(-0.2, 3.5, 8.4).pan('«the same ash»', 0, 2, 5.2, 4)
    b.mood({ dim: 0.2, back: 1.3 })
    ;[-2.6, 2.8].forEach((x, i) => b.set((c, t) => banner(c, 124, t * 0.35 + i), x, { w: 90, h: 134, size: 1.1, on: 'act', z: -2, live: true, fps: 24, dark: 0.85 }))
    b.party({ odd: 0.6, samuel: -0.4, marigold: 0.1, chamel: -1.3 }, { later: true, walk: 1, takes: 6 })
  })
  // Hours earlier
  beat('«However death had»', (b) => {
    capital(b, -0.6)
    ash(b)
    b.shot(-0.4, 1.9, 5).pan('«many of their»-0.6', 0.2, 2.7, 5.8).pan('«his court was here»-1.6', 0.8, 1.9, 5).pan('«looking for quenlin»-0.4', 1.2, 1.7, 4.4)
    b.mood({ dim: 0.28 }).mood({ dim: 0.42 }, '«his court was here»-1.6', undefined, 3)
    b.party({ odd: { x: -1.6, nod: [['«many of their»', -0.25], ['«his court was here»-1', 0]] }, samuel: -2.5, marigold: { x: -2, nod: [['«many of their»', -0.3], ['«his court was here»-1', 0]] }, chamel: -3.2 }, { later: true })
    ;[-0.6, 0.9, 2.3, 3.8].forEach((x, i) => {
      const at = `«many of their»${i ? `+${(i * 0.4).toFixed(1)}` : '-0.2'}`
      b.who(`citizens.${1 + (i % 3)}#h${i}`, { x, y: 3.3, z: -2, light: true, from: at, as: 'hang', limp: 0.4, nod: 0.5, back: 0.55, clean: false, face: i % 2 ? 1 : -1, tilt: (s, t) => 0.04 * Math.sin(t * 0.8 + i) })
    })
    const king = b.who('hanged_king', { x: 5.4, enter: false, from: '«his court was here»-2.2', go: [['«his court was here»-2', 1.4, 4, 'formal']], face: -1, turns: [] })
    spears(b, king, { in: '«his court was here»-2.2', takes: 0.3 })
    ;[2.6, 3.4, 4.2].forEach((x, i) => b.who(`cultist#${i}`, { x: x + 4, enter: false, from: '«his court was here»-1.8', go: [[`«his court was here»-${(1.6 - i * 0.2).toFixed(1)}`, x, 4.2]], face: -1, turns: [], light: true, z: -0.8 - i * 0.2, back: 0.25 }))
  })
  // The one he is looking for
  beat('«the storyteller one»-0.8', (b) => {
    b.shot(0, 1.6, 3.4).pan('«Fathers stewards»', 0.4, 1.8, 4.6, 3)
    b.mood({ dim: 0.36 })
    b.who('quenlin', { x: -0.2, face: -1, playing: [[0, '«Fathers stewards»']], turns: [['«Fathers stewards»+0.4', 1]] })
    const king = b.who('hanged_king', { x: 2.2, face: -1, z: -1, back: 0.45, from: '«Fathers stewards»-0.4', enter: 2.4, nod: 0.15 })
    spears(b, king, { in: '«Fathers stewards»', takes: 2, dark: 0.75, z: -1.4 })
  })
})
