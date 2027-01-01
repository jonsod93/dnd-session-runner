import { room } from '../scenes/places'
import { house as home } from './art'
import { caveMouth } from './creatures'
import { ease, lerp } from './figure'
import { ribbon } from './props'
import { conducting, height, raise } from './puppets'
import { place, ruins, shelves, stands } from './sets'
import { follows } from './story'

// Uronas. The narrator himself: first as he is, then behind the stage with the puppets he
// tells it with. After that they manage without him.

const SIZE = 5.5
const LOW = -6.6 // how far down he stands behind the stage
const SPOT = 1.1 // where he raises them

export const build = follows('01-uronas', ({ beat }) => {
  beat('«Ah a visitor»', (b) => {
    b.shot(0.1, 1.02, 2.7).pan('«But come sit down»-2', 0.35, 1.06, 2.35, 4)
    // "But come, sit down"
    const come = b.ramp([['«But come sit down»', 1, 1.2]])
    b.who('idris', {
      hands: (t) => ({ l: [0.42 + 0.78, 1.0, 0.25, come(t), come(t), {}, -14], r: [0.42 + 0.3, 1.1, -0.2, come(t) * 0.8] }),
      x: -0.1, from: 0.9, face: -1, turns: [[3.4, 1]], go: [['«go down another path»', 0.42, 2.8]],
      do: [['«so much fun to share»', 'talk', { speed: 0.5 }], ['«then things might»', 'stand']], bow: [[4, 0.12], ['«But come sit down»', 0.24]], nod: [['«so much fun to share»', 0.1], ['«then things might»', 0]],
    })
  }, { forms: 3, melts: 1.3 })

  // "...let me tell you a story"
  beat('«let me tell you a story»', (b) => {
    const T = b.T
    b.shot(0.1, 1.85, 4.7).pan('«Regardless of what»', 0.5, 1.85, 4.6).pan('«grand events»', 0.9, 1.83, 4.5).pan('«died»-7', 0.5, 1.85, 4.6).pan('«a fine house»', 0.9, 1.85, 4.7).pan('«Samuel who cannot»', 0.9, 1.8, 4.4).pan('«who always»', 0.9, 1.82, 4.5).pan('«they fit my puzzle»-3', 1.1, 1.9, 4.85)
    b.grass(9).mood({ warm: 0.35, dim: 0.12 }).mood({ dim: 0.34 }, '«died»-0.6', '«died»+5')
    b.light(1.6, 1.4, 1.6, 0.24, 2)

    const held = []
    const puppet = (name, { up, free, down, x = SPOT, alone, limp: gone, tall, then = [], ...how }) => {
      const [rise, let2, sink] = [T(up), T(free), down === undefined ? undefined : T(down)]
      if (Number.isNaN(rise)) return null
      const limp = b.ramp(gone ?? [])
      const one = b.who(name, { x, face: 1, from: rise - 0.2 - b.from, to: sink === undefined ? undefined : sink + 2.5 - b.from, enter: 1.4, leave: false, y: (t) => height(rise, sink)(t + b.from), foot: [0, 0.03], limp: gone, go: then, ...how })
      held.push(raise(one, { alone, up: rise, free: let2, tall, limp }))
      b.drop(rise - 0.2 - b.from, x, 0.05, 0.035, -3.2, 1.7).drop(rise + 0.3 - b.from, x + 0.25, 0.05, 0.022, -2.4, 1.2)
      return one
    }
    // "Heroism, loss, deception, death and courage"
    puppet('famous_brother', { up: '«grand events»-0.6', free: '«small chapter»+1.4', down: '«small chapter»+0.4', x: 0.85, armed: true, do: [[0, 'guard'], ['«heroism»+0.4', 'strike'], ['«heroism»+3', 'guard']], strikes: [['«heroism»+0.4', 2]], limp: [['«small chapter»+0.3', 0.75]] })
    puppet('steward', { up: '«grand events»+0.2', free: '«death»+0.6', down: '«death»+0.2', x: 2.2, alone: true, face: -1, limp: [['«loss»', 1]] })
    b.hit('«heroism»+2', 2.1, 1.3, 7)
    // Aldric Thornvale of Uronas, and how he died
    puppet('aldric', { up: '«died»-8', free: '«died»+2.6', down: '«died»+1.2', nod: [['«died»-4.6', -0.12], ['«died»-1.6', 0.1]], limp: [['«died»', 0.55]] })

    // His house, and those who had no business being in the same room
    b.set((c) => home(c, 88, 52, 4), 2.9, { w: 150, h: 144, size: 1.2, hand: 0, in: '«a fine house»', takes: 2 })
    puppet('samuel', { up: '«Samuel who cannot»-1.6', free: '«Samuel who cannot»+2.6', then: [['«Samuel who cannot»+3.2', 4.05, 3.4]], turns: [['«Samuel who cannot»+7.4', -1]], z: -0.2 })
    puppet('marigold', { up: '«Marigold who hears»-1.4', free: '«Marigold who hears»+2', tall: 1.38, then: [['«Marigold who hears»+2.4', 3.2, 3.2]], turns: [['«Marigold who hears»+6.4', -1]], z: 0.3 })
    puppet('odd', { up: '«who dreamt of being»-0.9', free: '«who dreamt of being»+5.2', then: [['«who dreamt of being»+5.8', 2.4, 2.2]], turns: [['«who dreamt of being»+10.4', -1]], armed: ['«who dreamt of being»+1.2', '«who dreamt of being»+5.7'], do: [['«who dreamt of being»+1.2', 'guard'], ['«who dreamt of being»+2.4', 'strike'], ['«who dreamt of being»+4.8', 'stand']], strikes: [['«who dreamt of being»+2.4', 2]], limp: [['«who dreamt of being»+4.6', 0.4], ['«who dreamt of being»+5.6', 0]], z: 0.1 })
    puppet('chamel', { up: '«who always»-1.2', free: '«who always»+2.2', then: [['«who always»+2.6', 1.55, 1.4]], playing: [['«who always»+4.6']], z: 0.05 })

    // Two threads of ink that wind around each other
    for (const from of [0, Math.PI]) {
      const s0 = T('«this is a love story»') - b.from - 1.6
      const stroke = ribbon((s) => {
        const a = (s - s0) * 1.55 + from
        const wide = lerp(0.85, 0.1, ease((s - s0) / 8.4))
        return [1.75 + Math.cos(a) * wide, 1.65 + Math.sin(a) * wide * 0.85]
      }, { long: 1.9, thick: 0.055 })
      b.thing(stroke.object, (s) => { stroke.step(s) }, { in: s0, out: s0 + 8.6, takes: 1.2 })
    }

    const low = b.ramp([[0.1, 1, 3.6]])
    const shift = b.ramp([['«grand events»-1.4', 0.35, 2.6], ['«small chapter»+1', 0, 2.6]])
    const tale = b.ramp([['«this is a love story»-2.6', 1, 2], ['«this is a love story»+7', 0, 1.6]])
    const proud = b.ramp([['«they fit my puzzle»-3.4', 1, 2.6]])
    const up = b.ramp([[1.6, 1, 2]])
    // His right hand hangs at his side until he is proud of them
    const hands = conducting(held, (t) => ({
      r: [-0.2 + 1.3 * proud(t), 0.55 + 2.2 * proud(t), -2.6, 0.9 * proud(t), proud(t)],
      l: [0.1 + 1.6 * tale(t) + 2.5 * proud(t), 0.4 + 2.7 * tale(t) + 2.2 * proud(t), -4.9, 0.9 * up(t), Math.max(tale(t), proud(t))],
    }))
    b.who('idris', {
      x: -1.95, shift, y: (s) => LOW - 2 * (1 - low(s + b.from)), hands, size: SIZE, face: 1, z: -3.9, foot: [-0.4, 0.7], clean: false, from: 0.2, enter: 1.6,
      do: [[-9, 'stand', { speed: 0.03 }]], bow: -0.2, nod: [[1, 0.36], ['«died»', 0.44, 1.6], ['«a fine house»', 0.34]],
    })
  }, { forms: 2.4, melts: 1.4 })

  // "...a simple reading of a will"
  beat('«They came for a simple reading»', (b) => {
    b.shot(0.2, 1.65, 4.1).pan('«What they got instead»', 0.7, 1.5, 3.5)
    b.mood({ back: 1.5, dim: 0.1 })
    b.set((c) => room(c, 270, 132, { seed: 5, shelves: false }), 0.2, { w: 300, h: 150, size: 1.15 })
    stands(b, 1.75, { w: 60 })
    // The will
    place(b, 'inkwell', 1.2, 7, { y: 0.84, on: 'act', z: 0.6, res: 14 })
    place(b, 'bundle.0', 2.25, 7, { y: 0.84, on: 'act', z: 0.2, res: 14 })
    place(b, 'writ.3', 1.87, 13, { y: 0.97, on: 'act', z: 0.6, res: 16, in: 1.4, out: '«What they got instead»-0.4', takes: 0.6 })
    for (const [x, n] of [[-3.1, 0], [3.7, 2]]) place(b, `shelf.${n}`, x, 118, { z: -8.6, dark: 0.82 })
    b.who('notary', { x: 2.55, face: -1, do: [[1, 'hold'], ['«What they got instead»', 'stand']], armed: true, nod: [[0.4, 0.3], ['«What they got instead»', 0]] })
    b.party({ odd: 0.5, samuel: { x: -0.4, nod: [['«What they got instead»+0.6', -0.15]] }, marigold: -1.1, chamel: -2 })
  })
  // They began to pull on a thread, and it led down
  beat('«so they began to pull»', (b) => {
    b.shot(0.2, 1.9, 4.7).pan('«now inherited»', 0.6, 1.8, 4.3)
    b.mood({ back: 1.6, dim: 0.24, warm: 0.4 })
    b.set((c) => caveMouth(c, 0.0095), 0.2, { w: 660, h: 225, size: 1.1, hand: 0 })
    b.who('goblin_queen', { x: 2.9, face: -1, from: 0.5, do: [[1.6, 'talk'], [5, 'stand']] })
    b.crowd(['goblin.0', 'goblin.1', 'goblin.2'], [1.35, 2, 3.95], { from: 1, face: -1, as: 'guard', armed: true })
    b.party({ odd: { x: 0.2, do: [[3.6, 'guard']] }, samuel: -0.9, marigold: -1.6, chamel: -2.4 }, { walk: 1, takes: 3, armed: true })
  })
  // A tip from somebody who lived beneath the manor
  beat('«tip from a street»-1.4', (b) => {
    b.shot(0.5, 1.5, 3.9)
    b.mood({ dim: 0.16, warm: 0.3 })
    b.set((c) => home(c, 88, 52, 4), 2.9, { w: 150, h: 144, size: 1.2, hand: 0 })
    b.who('ash', { x: 1.6, face: -1, nod: [[1, -0.18], [2.2, 0.1], [3.4, -0.12]], turns: [['«beneath the manor»', 1]] })
    b.party({ odd: -1.1, samuel: { x: 0.3, bow: [[1, 0.16]] }, marigold: -0.4, chamel: -1.9 }, { face: 1 })
  })
  // What he had hidden there
  beat('«secret basement»-0.6', (b) => {
    b.shot(0.2, 1.7, 4.4).pan('«collection of illegal»-0.8', 1.7, 1.6, 2.9, 1.8).pan('«a letter to them»-0.8', 0.7, 1.45, 2.7)
    b.mood({ back: 1.7, dim: 0.2, warm: 0.4 })
    b.set((c) => room(c, 270, 132, { seed: 9, window: false, shelves: false }), 0.2, { w: 300, h: 150, size: 1.15 })
    shelves(b, [-3.6, 4.7], { kinds: [2, 1] })
    stands(b, 2.35, { w: 76 })
    // From the Age of Light: a diadem, an angel, a shard and an amulet
    ;[[0, 1.55, 0.92, 9], [3, 2.35, 0.84, 20], [1, 3.15, 0.95, 15], [2, 1.75, 1.62, 16]].forEach(([kind, x, y, high], n) => {
      place(b, `artifact.${kind}`, x, high, { y, on: 'act', z: 0.6, res: 14, move: kind === 3 ? undefined : (s) => [0, 0.02 * Math.sin(s * 0.9 + n * 2)] })
      b.light(x, y + high / 62, 0.42, 0.5, `«collection of illegal»+${(n * 0.35 - 0.3).toFixed(2)}`.replace('+-', '-'))
    })
    place(b, 'page', 0.98, 8.5, { y: 1.13, on: 'act', z: 0.7, res: 16, in: '«a letter to them»+0.75', takes: 0.5 })
    b.party({ odd: -1.1, samuel: { x: 0.35, do: [['«a letter to them»', 'hold']], nod: [['«a letter to them»+0.6', 0.3]] }, marigold: -0.5, chamel: { x: -1.9, turns: [['«his books»', -1]] } }, { walk: 1, takes: 3, face: 1 })
  })
  // He was desperate, and saw no other way
  beat('«found out that»|«In it he explained»', (b) => {
    b.shot(-0.4, 1.35, 3.2).pan('«saw no other way»', -0.3, 1.2, 2.6, 5)
    b.mood({ back: 1.7, dim: 0.25, warm: 0.3 })
    b.set((c) => room(c, 230, 124, { seed: 3, shelves: false }), -0.2, { w: 260, h: 145, size: 1.15 })
    place(b, 'armchair', 1.55, 38, { on: 'act', z: -0.5, res: 8, flip: true })
    for (const [x, n] of [[-2.9, 2], [2.7, 3]]) place(b, `shelf.${n}`, x, 116, { z: -8.6, dark: 0.82 })
    stands(b, 0.42, { w: 50, kind: 'desk', laid: true, flip: true })
    // Up and down the room, until he stands over what he has written
    b.who('aldric', { x: -1.5, go: [[0.4, -0.5, 3.6]], nod: [[4, 0.25], ['«saw no other way»-0.4', -0.1], ['«saw no other way»+2.4', 0.4]], bow: [['«saw no other way»+2.4', 0.16, 2.4]] })
    b.light(0.75, 0.98, 0.55, 0.7, 0.4, '«saw no other way»+3.4')
    b.smoke(0.75, 0.95, { size: 0.35, begin: '«saw no other way»+3', until: '«saw no other way»+6' })
  })
  beat('«Investigate the war»', (b) => {
    b.shot(0.3, 1.75, 4.2).pan('«Trust each other»', 0.1, 1.45, 3.3)
    ruins(b, [[3.4, 1, 80]])
    b.set((c) => home(c, 54, 46, 1), -3.4, { w: 92, h: 126, size: 1.3, hand: 0 })
    b.smoke(3.2, 1.6)
    b.party({ odd: { x: 0.9, turns: [['«Trust each other»', -1]] }, samuel: -0.1, marigold: 0.45, chamel: { x: -0.95 } }, { face: 1 })
  })
  // Sound advice. He would know.
  beat('«Sound advice for the journey»', (b) => {
    b.shot(0.3, 1.8, 4.6)
    b.mood({ dim: 0.2 }).grass(9)
    b.who('idris', { size: SIZE, x: -1.9, y: LOW, face: 1, z: -3.9, foot: [-0.4, 0.7], clean: false, bow: -0.2, nod: 0.34, hands: (t) => ({ l: [1.5 + 0.03 * Math.sin(t * 0.6), 2.9 + 0.04 * Math.sin(t * 0.8), -4.9, 1, 0.2] }), do: [[-9, 'stand', { speed: 0.03 }]] })
    b.party({ odd: { x: 1.9, go: [[0.2, 5.6, 4.4, 'walk']] }, samuel: { x: 1.1, go: [[0.3, 4.6, 4.4, 'walk']] }, marigold: { x: 0.5, go: [[0.4, 3.8, 4.4, 'walk']] }, chamel: { x: -0.2, go: [[0.5, 3, 4.4, 'walk']] } })
  })
})
