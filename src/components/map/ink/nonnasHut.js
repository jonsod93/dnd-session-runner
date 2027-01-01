import { cauldron } from '../scenes/places'
import { chimera, nonna, nonnaRoused, trollAsleep, walkingHut } from './creatures'
import { ease } from './figure'
import { place, woods } from './sets'
import { thing } from './things'
import { follows } from './story'

// Shtriga Nonna, on her stick and as what she is, looking left
const HERSELF = { w: 70, h: 56, below: 3, hand: 0, res: 9, on: 'act', live: true, fps: 30 }
const ROUSED = { w: 110, h: 90, below: 5, hand: 0, res: 6, on: 'act', live: true, fps: 30 }

// One of her cats, that sits (0) or sleeps (1), and hardly breathes
const curled = (c, t, kind) => { c.translate(0, kind ? 2.6 : 1.2); c.scale(1, 1 + (kind ? 0.018 : 0.006) * Math.sin(t * 0.9 + kind)); thing(c, `cat.${kind}`, kind ? 13 : 23) }
const cat = (b, x, kind, how) => b.set((c, t) => curled(c, t, kind), x, { w: 46, h: 36, below: 5, size: 1.05, on: 'act', z: 0.5, live: true, fps: 20, res: 9, hand: 0, ...how })
// How a rocking chair goes back and forth, and whoever is in it
const rock = (c, t, k) => { c.translate(0, -9); c.rotate(Math.sin(t * 1.3 + k) * 0.075); c.translate(0, 8) }
const SEAT = -20.5

export const build = follows('04-shtriga-nonnas-hut', ({ beat }) => {
  beat('«Now picture a cottage»', (b) => {
    b.shot(0.4, 1.95, 4.9).pan('«On the door»', 1.2, 1.3, 3.2, 2.4).pan('«Be kind to the cats»-0.7', -2.2, 1.05, 2.5, 2.2)
    b.mood({ warm: 0.3 }).grass(5)
    woods(b, [[-3.6, 31, 150], [-5, 32, 180], [3.9, 33, 170], [5.2, 34, 150]])
    b.set((c, t) => walkingHut(c, t), 1.2, { w: 166, h: 124, below: 1, res: 5, on: 'act', z: -3, dark: 0.85, hand: 0, flip: true })
    b.smoke(0.42, 3.5, { begin: '«smoke curling»-0.6' })
    const rocks = (c, t, k) => { rock(c, t, k); thing(c, 'chair', 44); c.strokeStyle = '#110905'; c.lineWidth = 1.7; c.lineCap = 'round'; c.beginPath(); c.arc(-1, -45, 47, 1.14, 2.06); c.stroke() }
    for (const [x, k] of [[-1.55, 0], [-2.55, 1]]) b.set((c, t) => rocks(c, t, k), x, { w: 80, h: 80, below: 12, hand: 0, res: 5, on: 'act', z: -1, live: true, fps: 30, in: '«A few rocking chairs»-0.6', flip: true })
    cat(b, -3.5, 0, { in: '«Be kind to the cats»-0.6' })
    ;[[-2.55, 1, 1], [-1.55, 0, 0]].forEach(([x, k, kind], n) => b.set((c, t) => { rock(c, t, k); c.translate(kind ? 0 : 6, SEAT); if (kind) c.scale(-1, 1); curled(c, t, kind) }, x, { w: 80, h: 80, below: 12, hand: 0, res: 8, on: 'act', z: -0.98, live: true, fps: 30, flip: true, in: `«Be kind to the cats»+${(0.2 + n * 0.6).toFixed(1)}` }))
  })
  // It gets up
  beat('«It walks»', (b) => {
    b.shot(0.3, 3.1, 7)
    b.grass(5)
    woods(b, [[-3.8, 31, 170], [4.6, 33, 190]])
    const gone = (s) => { const k = Math.max(0, s - 1.5); return 0.95 * (k < 0.8 ? k * k / 1.6 : k - 0.4) }
    b.set((c, t) => { const s = t - b.from; walkingHut(c, t, { up: ease((s - 0.3) / 1.5), gone: gone(s) }) }, -0.9, { w: 210, h: 218, below: 1, res: 4, on: 'act', z: -3, dark: 0.85, live: true, hand: 0, fps: 60, flip: true, move: (s) => [gone(s), 0] })
  }, { forms: 0.8, melts: 0.7 })
  // Bigger on the inside
  beat('«There is a warm»', (b) => {
    b.shot(0, 1.9, 4.8).pan('«a pot of stew»-0.6', 0.6, 1.4, 3.2).pan('«Past the kitchen smells»', 0.4, 1.8, 4.9).pan('«something with far too»', 0.1, 3, 5.9)
    b.mood({ back: 1.8, warm: 0.5, dim: 0.2 })
    place(b, 'fireplace', -3.1, 80, { dark: 0.85 })
    b.fire(-3.05, 0.2, 0.5, 0.95).light(-3.1, 0.7, 1.2, 0.34)
    place(b, 'shelf.1', 3.5, 116, { dark: 0.8 })
    place(b, 'shelf.3', -0.9, 104, { dark: 0.7 })
    b.set((c, t) => cauldron(c, t * 0.6), 0.9, { w: 90, h: 90, size: 1.3, on: 'act', z: -1, live: true, fps: 15 })
    b.set((c, t) => trollAsleep(c, t), 3.6, { size: 0.88, w: 136, h: 72, below: 5, on: 'act', z: 0.3, live: true, fps: 20, res: 3.4, hand: 0, in: '«sleeping trolls»-0.5' })
    cat(b, -1.2, 0, { in: '«not entirely alive»-1' })
    cat(b, -2.15, 1, { in: '«not entirely alive»-0.5' })
    b.set((c, t) => chimera(c, t), 0.2, { y: 3.25, w: 524, h: 84, below: 14, hand: 0, res: 4, on: 'act', z: -0.5, live: true, fps: 24, in: '«something with far too»', takes: 2.2 })
  })
  const kitchen = (b) => {
    b.mood({ back: 1.8, warm: 0.5, dim: 0.2 })
    place(b, 'fireplace', -3.1, 80, { dark: 0.85 })
    b.fire(-3.05, 0.2, 0.5, 0.95).light(-3.1, 0.7, 1.2, 0.34)
    b.set((c, t) => cauldron(c, t * 0.6), 0.42, { w: 90, h: 90, size: 1.02, on: 'act', z: -1, live: true, fps: 15 })
  }
  beat('«at the heart of it all»', (b) => {
    kitchen(b)
    b.shot(0.5, 1.4, 3.4).pan('«Tell me what troubles»', 1.1, 1.35, 2.7).pan('«I can make it go»', 1, 2, 4.6, 2.4)
    const [says, nods] = [b.ramp([['«Come in dear»', 1, 0.8], ['«I can make it go»-0.4', 0, 0.8]]), b.ramp([[0.6, 1, 1.2], ['«Come in dear»', 0, 1]])]
    b.set((c, t) => nonna(c, t, { speaks: says(t), nod: nods(t) }), 1.75, { ...HERSELF, z: 0.3 })
    // What stands behind her
    b.set((c, t) => nonnaRoused(c, t), 2.7, { ...ROUSED, size: 1.12, z: -2.4, dark: 0.75, in: '«I can make it go»-0.5', takes: 1.8 })
    b.mood({ dim: 0.42 }, '«I can make it go»-0.6')
  })
  // Only to forget
  beat('«That was what»', (b) => {
    kitchen(b)
    b.shot(-0.2, 1.4, 3.5).pan('«tried to take it all back»', -0.6, 1.5, 3.9).pan('«So into a cage»', -1.4, 1.3, 3)
    b.set((c, t) => nonna(c, t), 1.75, { ...HERSELF, z: 0.3 })
    b.who('survivor', { x: -3.8, enter: false, go: [[0.1, -0.95, 3.2], ['«tried to take it all back»+0.4', -1.6, 1.4]], do: [['«Only to forget»-0.4', 'kneel'], ['«tried to take it all back»', 'stand'], ['«So into a cage»+1', 'kneel']], face: 1, turns: [['«tried to take it all back»+2.2', 1]], nod: [['«Only to forget»', 0.4], ['«tried to take it all back»', 0], ['«So into a cage»+1.4', 0.5]] })
    place(b, 'cage.7', -1.6, 86, { on: 'act', z: 1, res: 8, in: '«So into a cage»-0.1', takes: 0.2, y: 0, move: (s, t) => [0, Math.max(0, 3.4 - (t - b.T('«So into a cage»')) ** 2 * 5)] })
    b.hit('«So into a cage»+0.85', -1.6, 0.1, 8)
  })
  // A cheerful little adventurer
  beat('«did not come alone»-1.4', (b) => {
    kitchen(b)
    b.shot(-0.9, 1.6, 4.2).pan('«Kira Greenwood»-0.4', -0.7, 1.4, 3).pan('«What luck that»', -1, 1.5, 3.5)
    b.party({ odd: -1.7, samuel: -3.1, marigold: -2.4, chamel: -3.8 }, { walk: 1, takes: 2.6 })
    b.who('kira', { x: -0.6, face: -1, from: '«new friend»-0.8', do: [['«cheerful little»', 'talk'], ['«What luck that»+1.4', 'stand']], z: 0.5 })
  })
  // What she really is
  beat('«They fought»', (b) => {
    b.shot(0.4, 2.4, 5.8).pan('«and they got Brenna»-0.3', -0.4, 1.7, 4.4, 2)
    b.mood({ dim: 0.3, warm: 0.4 })
    b.set((c, t) => chimera(c, t), 0, { y: 3.1, w: 524, h: 84, below: 14, hand: 0, res: 3.4, on: 'mid', live: true, fps: 20, flip: true })
    const [strikes, falls] = [b.ramp([['«they bled»-0.7', 1, 0.5], ['«they bled»+0.3', 0, 0.9]]), b.ramp([['«and they got Brenna»-0.4', 1, 1.6]])]
    b.set((c, t) => nonnaRoused(c, t, { claw: strikes(t), fall: falls(t) }), 2.4, { ...ROUSED, z: -0.2 })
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
