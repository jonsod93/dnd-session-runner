import { cat, chimera, troll } from '../scenes/beasts'
import { bookshelf, cage, cauldron, chair, hearth, hut } from '../scenes/places'
import { woods } from './sets'
import { follows } from './story'

export const build = follows('04-shtriga-nonnas-hut', ({ beat }) => {
  beat('«Now picture a cottage»', (b) => {
    b.shot(0.4, 1.9, 4.8).pan('«On the door»', 0.9, 1.5, 3.4)
    b.mood({ warm: 0.3 }).grass(5)
    woods(b, [[-3.6, 31, 150], [-5, 32, 180], [3.9, 33, 170], [5.2, 34, 150]])
    b.set((c, t) => hut(c, t, { up: 0 }), 1.2, { w: 170, h: 190, size: 1.6, on: 'act', z: -3, dark: 0.8 })
    b.smoke(2.1, 3.2, { begin: '«smoke curling»-0.6' })
    for (const [x, k] of [[-0.9, 0], [-1.8, 1]]) b.set((c, t) => { c.rotate(Math.sin(t * 1.6 + k) * 0.09); chair(c) }, x, { w: 70, h: 80, on: 'act', z: -1, live: true, in: '«A few rocking chairs»-0.6', flip: true })
    ;[[2.6, 1], [-0.2, 0]].forEach(([x, k], n) => b.set((c, t) => cat(c, t * 0.4 + n * 3), x, { w: 50, h: 40, size: 1.2, on: 'act', z: 0.5, live: true, fps: 12, flip: !!k, in: `«Be kind to the cats»+${n * 0.7}` }))
  })
  // It gets up
  beat('«It walks»', (b) => {
    b.shot(0.3, 2.2, 5.6)
    b.grass(5)
    woods(b, [[-3.8, 31, 170], [4.6, 33, 190]])
    b.set((c, t) => { const s = t - b.from; hut(c, t, { up: Math.min(1, Math.max(0, (s - 0.4) / 1.4)), step: Math.max(0, s - 1.9) * 3.4 }) }, 0.4, { w: 190, h: 240, size: 1.6, on: 'act', z: -3, dark: 0.85, live: true, move: (s) => [Math.max(0, s - 1.9) * 0.7, 0] })
  }, { forms: 0.8, melts: 0.7 })
  // Bigger on the inside
  beat('«There is a warm»', (b) => {
    b.shot(0, 1.9, 4.8).pan('«a pot of stew»-0.6', 0.6, 1.4, 3.2).pan('«Past the kitchen smells»', -0.2, 1.7, 4.4).pan('«something with far too»', 0.2, 2.8, 4.6)
    b.mood({ back: 1.8, warm: 0.5, dim: 0.2 })
    b.set((c, t) => hearth(c, t, 0), -3.1, { w: 100, h: 130, size: 1.3 })
    b.fire(-3.1, 0.25, 0.5, 0.8).light(-3.1, 0.7, 1.2, 0.34)
    b.set((c) => bookshelf(c, 66, 96, 9), 3.4, { w: 80, h: 110, size: 1.3 })
    b.set((c, t) => cauldron(c, t * 0.6), 0.9, { w: 90, h: 90, size: 1.3, on: 'act', z: -1, live: true, fps: 15 })
    b.set((c, t) => troll(c, t * 0.5), 2.9, { w: 90, h: 60, size: 1.3, on: 'act', z: 0.3, live: true, fps: 12, in: '«sleeping trolls»-0.5' })
    b.set((c, t) => cat(c, t * 0.3), -1.4, { w: 50, h: 40, size: 1.2, on: 'act', z: 0.6, live: true, fps: 12, in: '«not entirely alive»-1' })
    b.set((c, t) => chimera(c, t, 1), 0.2, { y: 4.6, w: 260, h: 60, below: 130, size: 1.1, on: 'act', z: -0.5, live: true, fps: 20, in: '«something with far too»', takes: 2.2 })
  })
  const kitchen = (b) => {
    b.mood({ back: 1.8, warm: 0.5, dim: 0.2 })
    b.set((c, t) => hearth(c, t, 0), -3.1, { w: 100, h: 130, size: 1.3 })
    b.fire(-3.1, 0.25, 0.5, 0.8).light(-3.1, 0.7, 1.2, 0.34)
    b.set((c, t) => cauldron(c, t * 0.6), 0.6, { w: 90, h: 90, size: 1.3, on: 'act', z: -1, live: true, fps: 15 })
  }
  beat('«at the heart of it all»', (b) => {
    kitchen(b)
    b.shot(0.5, 1.4, 3.4).pan('«Tell me what troubles»', 1.1, 1.35, 2.7).pan('«I can make it go»', 1, 2, 4.6, 2.4)
    b.who('nonna', { x: 1.55, face: -1, z: 0.3, do: [['«frail old woman»', 'tend'], ['«Come in dear»', 'talk'], ['«I can make it go»-0.4', 'stand']], nod: [[0.6, 0.35], ['«Come in dear»', 0]] })
    // What stands behind her
    b.who('nonna_roused', { size: 1.25, x: 2.1, face: -1, z: -1.4, back: 0.7, from: '«I can make it go»-0.5', enter: 1.8, bow: 0.15 })
    b.mood({ dim: 0.42 }, '«I can make it go»-0.6')
  })
  // Only to forget
  beat('«That was what»', (b) => {
    kitchen(b)
    b.shot(-0.2, 1.4, 3.5).pan('«tried to take it all back»', -0.6, 1.5, 3.9).pan('«So into a cage»', -1.4, 1.3, 3)
    b.who('nonna', { x: 1.6, face: -1, z: 0.3 })
    b.who('survivor', { x: -3.8, enter: false, go: [[0.1, -0.3, 3.4], ['«tried to take it all back»+0.4', -1.6, 1.6]], do: [['«Only to forget»-0.4', 'kneel'], ['«tried to take it all back»', 'stand'], ['«So into a cage»+1', 'kneel']], face: 1, turns: [['«tried to take it all back»+2.2', 1]], nod: [['«Only to forget»', 0.4], ['«tried to take it all back»', 0], ['«So into a cage»+1.4', 0.5]] })
    b.set((c) => cage(c, 50, 66, 0), -1.6, { w: 80, h: 100, size: 1.15, on: 'act', z: 1, in: '«So into a cage»-0.1', takes: 0.2, y: 0, move: (s, t) => [0, Math.max(0, 3.4 - (t - b.T('«So into a cage»')) ** 2 * 5)] })
    b.hit('«So into a cage»+0.85', -1.6, 0.1, 8)
  })
  // A cheerful little adventurer
  beat('«did not come alone»-1.4', (b) => {
    kitchen(b)
    b.shot(-0.9, 1.6, 4.2).pan('«Kira Greenwood»-0.4', -0.7, 1.4, 3).pan('«What luck that»', -1, 1.5, 3.5)
    b.party({ odd: -1.7, samuel: -3.1, marigold: -2.4, chamel: -3.8 }, { walk: 1, takes: 2.6 })
    b.who('kira', { x: -5.8, enter: false, go: [['«new friend»-0.8', -0.6, 3.4]], turns: [['«What luck that»', -1]], do: [['«cheerful little»', 'talk'], ['«What luck that»+1.4', 'stand']], z: 0.5 })
  })
  // What she really is
  beat('«They fought»', (b) => {
    b.shot(0.4, 2, 5).pan('«and they got Brenna»-0.3', -0.4, 1.7, 4.4, 2)
    b.mood({ dim: 0.3, warm: 0.4 })
    b.set((c, t) => chimera(c, t, 1), 0.6, { y: 5, w: 260, h: 60, below: 130, size: 1.1, on: 'mid', live: true, fps: 20 })
    b.who('nonna_roused', { size: 1.2, x: 2.4, face: -1, do: [['«they bled»-0.6', 'claw'], ['«and they got Brenna»-0.2', 'fall']], bow: [[0, 0.2]] })
    b.party({
      odd: { x: -0.1, go: [[0.4, 0.9, 1]], do: [[1.3, 'strike'], ['«they bled»+0.4', 'hit'], ['«they bled»+1.4', 'guard']], strikes: [[1.3, 2]] }, samuel: { x: -1.6, do: [['«they bled»+0.6', 'dash']] }, marigold: { x: -2.4, do: [['«they bled»', 'cast']], nod: -0.1 },
      chamel: { x: -0.9, to: '«they bled»+0.8', do: [['«they bled»', 'blown']] },
    }, { armed: true, as: 'guard' })
    b.who('kira', { x: -3, as: 'guard', armed: true })
    b.hit('«they bled»+0.7', 0.9, 1.4, 11).drop('«they bled»+0.8', 1, 1.5, 0.04, -3, 0.6)
  }, { forms: 0.8 })
  beat('«A woman they»', (b) => {
    b.shot(0, 1.6, 4.1).pan('«was alive»-1', 1.2, 1.5, 3.4).pan('«gone south»', 1.4, 1.6, 4)
    woods(b, [[-4, 41, 160], [4.6, 43, 180], [-2.6, 42, 140]])
    b.grass(9)
    b.party({ odd: -0.9, samuel: -1.7, marigold: -0.3, chamel: -2.5 })
    b.who('kira', { x: -3.3 })
    b.who('survivor', { x: 0.9, face: -1, do: [['«She gave them»', 'talk'], ['«gone south»', 'stand']], turns: [['«gone south»-0.4', 1]] })
    // He had fled, just as she had
    b.who('merrick', { x: 2.2, back: 0.9, z: -1, from: '«was alive»-0.6', enter: 1.6, leave: 1.6, go: [['«He had fled»+0.4', 5.6, 8]] })
  })
})
