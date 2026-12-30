import { cage, cauldron, chair, hearth } from '../scenes/places'
import { bookshelf, hut } from './art'
import { cat, chimera, troll } from './beasts'
import { woods } from './sets'
import { follows } from './story'

export const build = follows('04-shtriga-nonnas-hut', ({ beat }) => {
  beat('«Now picture a cottage»', (b) => {
    b.shot(0.4, 1.9, 4.8).pan('«On the door»', 0.9, 1.5, 3.4, 2.4).pan('«Be kind to the cats»-0.7', -2.2, 1.05, 2.5, 2.2)
    b.mood({ warm: 0.3 }).grass(5)
    woods(b, [[-3.6, 31, 150], [-5, 32, 180], [3.9, 33, 170], [5.2, 34, 150]])
    b.set((c, t) => hut(c, t, { up: 0 }), 1.2, { w: 170, h: 190, size: 1.6, on: 'act', z: -3, dark: 0.85, hand: 0 })
    b.smoke(2.1, 3.2, { begin: '«smoke curling»-0.6' })
    const rocks = (c, t, k) => { c.translate(0, -9); c.rotate(Math.sin(t * 1.3 + k) * 0.075); c.translate(0, 5); chair(c); c.strokeStyle = '#110905'; c.lineWidth = 1.7; c.lineCap = 'round'; c.beginPath(); c.arc(-1, -45, 47, 1.14, 2.06); c.stroke() }
    for (const [x, k] of [[-1.55, 0], [-2.55, 1]]) b.set((c, t) => rocks(c, t, k), x, { w: 80, h: 80, below: 12, on: 'act', z: -1, live: true, fps: 30, in: '«A few rocking chairs»-0.6', flip: true })
    ;[[-3.5, 0, 0], [-2.55, 1, 0.94], [-1.35, 1, 0]].forEach(([x, k, y], n) => b.set((c, t) => cat(c, t * 0.4 + n * 3), x, { w: 60, h: 40, size: 1.05, on: 'act', z: 0.5, live: true, fps: 24, res: 5, hand: 0, flip: !!k, y, in: `«Be kind to the cats»${n ? '+' : '-'}${n ? n * 0.6 - 0.4 : 0.6}` }))
  })
  // It gets up
  beat('«It walks»', (b) => {
    b.shot(0.3, 2.2, 5.6)
    b.grass(5)
    woods(b, [[-3.8, 31, 170], [4.6, 33, 190]])
    b.set((c, t) => { const s = t - b.from; hut(c, t, { up: Math.min(1, Math.max(0, (s - 0.4) / 1.4)), step: Math.max(0, s - 1.9) * 3.4 }) }, 0.4, { w: 190, h: 240, size: 1.6, on: 'act', z: -3, dark: 0.85, live: true, hand: 0, fps: 40, move: (s) => [Math.max(0, s - 1.9) * 0.7, 0] })
  }, { forms: 0.8, melts: 0.7 })
  // Bigger on the inside
  beat('«There is a warm»', (b) => {
    b.shot(0, 1.9, 4.8).pan('«a pot of stew»-0.6', 0.6, 1.4, 3.2).pan('«Past the kitchen smells»', -0.2, 1.7, 4.4).pan('«something with far too»', 0.1, 3, 5.9)
    b.mood({ back: 1.8, warm: 0.5, dim: 0.2 })
    b.set((c, t) => hearth(c, t, 0), -3.1, { w: 100, h: 130, size: 1.3 })
    b.fire(-3.1, 0.25, 0.5, 0.8).light(-3.1, 0.7, 1.2, 0.34)
    b.set((c) => bookshelf(c, 66, 96, 9), 3.4, { w: 80, h: 112, size: 1.3, hand: 0 })
    b.set((c, t) => cauldron(c, t * 0.6), 0.9, { w: 90, h: 90, size: 1.3, on: 'act', z: -1, live: true, fps: 15 })
    b.set((c, t) => troll(c, t * 0.5), 2.9, { w: 160, h: 60, size: 1.15, on: 'act', z: 0.3, live: true, fps: 20, res: 3.4, hand: 0, in: '«sleeping trolls»-0.5' })
    b.set((c, t) => cat(c, t * 0.3), -1.4, { w: 60, h: 40, size: 1.05, on: 'act', z: 0.6, live: true, fps: 24, res: 5, hand: 0, in: '«not entirely alive»-1' })
    b.set((c, t) => chimera(c, t, 1), 0.2, { y: 4.6, w: 310, h: 100, below: 120, size: 1.05, hand: 0, res: 2.8, on: 'act', z: -0.5, live: true, fps: 20, in: '«something with far too»', takes: 2.2 })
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
    b.who('survivor', { x: -3.8, enter: false, go: [[0.1, -0.95, 3.2], ['«tried to take it all back»+0.4', -1.6, 1.4]], do: [['«Only to forget»-0.4', 'kneel'], ['«tried to take it all back»', 'stand'], ['«So into a cage»+1', 'kneel']], face: 1, turns: [['«tried to take it all back»+2.2', 1]], nod: [['«Only to forget»', 0.4], ['«tried to take it all back»', 0], ['«So into a cage»+1.4', 0.5]] })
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
    b.shot(0.4, 2.4, 5.8).pan('«and they got Brenna»-0.3', -0.4, 1.7, 4.4, 2)
    b.mood({ dim: 0.3, warm: 0.4 })
    b.set((c, t) => chimera(c, t, 1), 0.6, { y: 5, w: 310, h: 100, below: 120, size: 1.05, hand: 0, res: 2.8, on: 'mid', live: true, fps: 20 })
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
