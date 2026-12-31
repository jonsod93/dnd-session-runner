import { hut } from './art'
import { homes, place, ruins, woods } from './sets'
import { nonna, nonnaRoused } from './creatures'
import { follows } from './story'

export const build = follows('03-graymire', ({ beat }) => {
  const TOWN = [[-3.9, 0, 1.35], [-2.2, 4, 1.25, 50, 52], [-0.5, 2, 1.35, 56, 46], [1.2, 3, 1.3, 54, 50], [2.9, 1, 1.3], [4.5, 5, 1.35, 56, 50]]
  // A quiet town, and then the night it ended
  beat('«Graymire»', (b) => {
    b.shot(0, 2, 5).pan('«came in the night»-1', 0.6, 1.8, 4.5, 3).pan('«everyone knows the story»-1', 0, 2.1, 5.2, 5)
    b.mood({ night: 0.45, dim: 0.1 }, 0, '«left nothing»', 2).mood({ warm: 0.7 }, '«left nothing»-1.4').grass(4)
    homes(b, TOWN, { burn: ['«left nothing»', -1.4] })
    b.crowd(['raider.0', 'raider.1', 'raider.2', 'raider.3'], [6, 7, 8.1, 5], { face: -1, from: '«came in the night»-0.8', enter: false, armed: true, each: (n, x) => ({ go: [[`«came in the night»-${[0.6, 0.4, 0.2, 0.7][n]}`, x - 5.2, 4.2, 'walk']], do: [['«left nothing»', 'guard']] }) })
    b.crowd(['citizens.1', 'citizens.2', 'citizens.3'], [-0.6, 0.3, -1.5], { from: 1.4, face: 1, each: (n, x) => ({ go: [[`«monsters that»+${0.2 + n * 0.3}`, x - 6, 3, 'run']], leave: false, to: '«monsters that»+4.4' }) })
  })

  beat('«By the time our»', (b) => {
    b.shot(0, 1.8, 4.6).pan('«tidy list of names»', 0.6, 1.7, 4.2).pan('«not worth the»', 1.6, 1.6, 4).pan('«Odd has such eyes»-0.4', 0.6, 1.5, 3.3, 2).pan('«Rose Goldleaf»-1.5', 1.2, 1.15, 2.7)
    homes(b, [[-3.6, 1], [3.9, 4], [5.4, 3]])
    place(b, 'memorial', 2.1, 82, { in: '«lovely memorial»-0.8', on: 'act', z: -3, dark: 0.64, res: 6 })
    b.crowd(['blighted.0', 'blighted.2'], [4, 4.6], { from: '«not worth the»-0.6', to: '«Rose Goldleaf»-1.2', face: -1, nod: 0.35, bow: 0.15 })
    b.party({
      odd: { x: -0.6, turns: [], nod: [['«Odd has such eyes»', 0.35]] }, samuel: -1.5,
      marigold: { x: -0.1, go: [['«Rose Goldleaf»-0.9', 1.1, 2.2]], do: [['«Rose Goldleaf»+3', 'kneel']], nod: [['«Rose Goldleaf»+1.2', -0.2], ['«Rose Goldleaf»+4.6', 0.45, 1.6]] }, chamel: -2.4,
    }, { walk: 1, takes: 4 })
    b.mood({ dim: 0.22 }, '«Rose Goldleaf»', undefined, 3)
  })

  // Through the bones of the old town
  beat('«Aldric had asked them»', (b) => {
    b.shot(0, 1.7, 4.3).pan('«the same name kept»-1', 1.1, 1.55, 3.7).pan('«He was expected back»', 1.6, 1.6, 3.6, 3)
    b.mood({ dim: 0.16 }).grass(7)
    ruins(b, [[-0.4, 0, 84]])
    ruins(b, [[4.3, 5, 66]], { z: -6, dark: 0.9 })
    b.party({
      odd: { x: 0.3, do: [[1.4, 'kneel'], ['«the same name kept»-2', 'stand']] }, samuel: { x: -0.7, do: [['«in records and letters»', 'hold']], nod: [['«in records and letters»', 0.3], ['«He was expected back»', 0]] },
      marigold: { x: -2.3, face: -1, turns: [['«the same name kept»', 1]], nod: 0.3 }, chamel: { x: -3.1, do: [[2.6, 'crouch'], ['«the same name kept»-1', 'stand']] },
    })
    b.papers('«in records and letters»-0.6', 6, 0.6, { spread: 4 })
    // The one everybody would like it to be
    b.who('merrick', { x: 2.5, face: -1, from: '«He inspected the»-0.8', to: '«A villain surely»+2.6', back: 0.9, z: -1, enter: 1.6, leave: 1.6, turns: [['«He was expected back»+1', 1]], go: [['«He was expected back»+1.2', 3.4, 2.6]] })
  })

  // The only one to walk out of there
  beat('«someone who knew better»', (b) => {
    b.shot(-0.6, 1.7, 4.4).pan('«She lived alone»', 0.4, 1.5, 3.6).pan('«Be careful what you»', 1.2, 1.9, 4.8, 5)
    b.mood({ night: 0.3, dim: 0.14 }).grass(8)
    ruins(b, [[-3.6, 1, 74]], { out: '«She lived alone»' })
    b.fire(-3.7, 0.15, 0.8, 1.3, { out: '«She lived alone»+0.6', z: -9 }).fire(-3.1, 0.2, 0.5, 0.7, { out: '«She lived alone»+0.4', z: -9, tongues: 2 })
    woods(b, [[-2.6, 21, 150], [3.6, 24, 170], [5, 25, 190], [-4.4, 23, 160]], { in: '«She lived alone»-0.6', takes: 2.4 })
    b.who('survivor', {
      x: -3.2, go: [[0.4, 0.2, 5.2]], do: [['«with a memory so heavy»', 'kneel'], ['«She wished to become»', 'stand']], nod: [['«with a memory so heavy»', 0.5], ['«She wished to become»', -0.1], ['«Be careful what you»', 0]],
      bow: [['«By the time she changed»', -0.25]],
    })
    // Only a hut, and only an old woman: what they are is for the next stop to show
    b.set((c, t) => hut(c, t * 0.3, { up: 0 }), 4.3, { w: 170, h: 190, size: 1.35, hand: 0, in: '«Be careful what you»-0.4', takes: 2.6, on: 'act', z: -4, dark: 0.7 })
    b.set((c, t) => nonna(c, t), 1.95, { w: 60, h: 66, below: 5, hand: 0, res: 8, on: 'act', live: true, fps: 30, z: 0.4, in: '«Be careful what you»+0.6', takes: 2, out: '«By the time she changed»+0.7' })
    // Until it is too late
    const has = b.ramp([['«By the time she changed»+0.9', 0.75, 1.6]])
    b.smoke(2, 0.5, { size: 1, begin: '«By the time she changed»-0.4', until: '«By the time she changed»+1.6' })
    b.set((c, t) => nonnaRoused(c, t, { claw: has(t) }), 2, { w: 130, h: 100, below: 5, hand: 0, res: 6, on: 'act', live: true, fps: 30, size: 1.12, z: 0.4, in: '«By the time she changed»', takes: 1.3 })
    b.dark('«By the time she changed»+2.2', undefined, 2, 1.8)
  })
})
