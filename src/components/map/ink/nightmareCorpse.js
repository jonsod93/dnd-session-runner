import { butterfly, treant } from './creatures'
import { shard } from './props'
import { creeping, greens, minarets, palms, place, stands } from './sets'
import { follows } from './story'
import { thing } from './things'

// As he had seen it in his dreams, breathing. kind: 0 standing, 5 in a leap
const dreamt = (b, x, { kind = 0, high = 100, begin, until, dark = 0.5, y = 0, move }) => b.set((c, t) => { c.rotate(0.02 * Math.sin(t * 0.7)); c.scale(1 + 0.01 * Math.sin(t * 0.9), 1 + 0.016 * Math.sin(t * 0.8)); thing(c, `nightmare.${kind}`, high) }, x, { y, w: 180, h: high + 8, below: 6, res: 5, hand: 0, on: 'act', z: -3, dark, live: true, fps: 30, in: begin, out: until, takes: 1.6, move })

export const build = follows('10-the-corpse-of-a-nightmare', ({ beat }) => {
  beat('«Deep in the»', (b) => {
    greens(b, 31)
    b.mood({ night: 0.35, dim: 0.14, back: 1.3 }).mood({ dim: 0.4 }, '«He had seen its»', '«Naturally they»')
    b.shot(0.4, 1.5, 4.4).pan('«Too many wrong»', 1.6, 1.2, 3.2).pan('«He had seen its»-0.4', 0, 2, 4.8).pan('«Naturally they»-0.6', 0.4, 1.2, 3.4).pan('«crept out from»-0.6', 0.6, 1.1, 4)
    place(b, 'nightmare.7', 2.85, 52, { y: -0.1, res: 7, on: 'act', z: -0.6, in: 0.6, takes: 1.6 })
    const creep = b.ramp([['«crept out from»', 1, 7]])
    b.set((c, t) => creeping(c, creep(t)), 1.9, { w: 420, h: 30, below: 20, on: 'act', z: 0.6, live: true, fps: 20, in: '«crept out from»-1' })
    b.party({
      odd: { x: -1, do: [['«The hairs on»', 'guard'], ['«Naturally they»', 'stand']] }, samuel: { x: -0.3, go: [['«Naturally they»-0.4', 0.25, 2.2]], do: [['«Naturally they»+1.8', 'tend'], ['«crept out from»', 'stand']] },
      marigold: -1.6, chamel: { x: -2.3, turns: [] },
    }, { walk: 1, takes: 4 })
    dreamt(b, 0.5, { begin: '«He had seen its»-0.4', until: '«Naturally they»-0.2', high: 112, dark: 0.5, y: 0.2 })
  })
  // Born to tend the green
  beat('«It had found»', (b) => {
    greens(b, 44)
    b.shot(0, 1.6, 4.2).pan('«turn on a treant»-1', 0.8, 1.9, 4.8).pan('«Sister why do»-0.6', 0.8, 1.5, 3.4).pan('«She killed it»-0.4', 0.7, 1.8, 4.6, 2).pan('«in her flesh»-0.6', 0.1, 1.1, 2.8)
    b.mood({ dim: 0.1 }).mood({ dim: 0.3 }, '«She killed it»-0.4')
    const down = b.ramp([['«She killed it»+1', 1, 1.6]])
    b.set((c, t) => treant(c, t * 0.6, { down: down(t) }), 2.6, { w: 270, h: 150, below: 40, on: 'act', z: -0.6, live: true, hand: 0, fps: 24, res: 4, flip: true, in: '«turn on a treant»-1.2', takes: 1.8 })
    b.who('dryad', { x: -0.4, face: 1, go: [['«She killed it»', 0.9, 0.9, 'jog']], do: [['«She killed it»+0.6', 'claw'], ['«put her down»+0.4', 'fall']], turns: [['«put her down»-0.6', -1]], nod: [['«Sister why do»', 0.15]] })
    // Until then something still trusted her
    b.set(butterfly, 0.04, { y: 1.7, w: 8, h: 6, below: 4, hand: 0, size: 1.5, res: 40, on: 'act', z: 0.2, live: true, fps: 40, out: '«turn on a treant»-1', takes: 0.8, move: (s, t) => { const off = Math.max(0, t - b.T('«turn on a treant»') + 2); return [0.35 * off + 0.03 * Math.sin(s * 1.3), 0.5 * off + 0.03 * Math.sin(s * 2.1)] } })
    b.smoke(-0.4, 0.1, { size: 0.7, begin: 1.5, until: '«Sister why do»', k: 0.9 })
    b.party({ odd: { x: -1.5, go: [['«put her down»-0.4', -0.2, 0.9]], do: [['«put her down»+0.2', 'slash'], ['«in her flesh»', 'stand']] }, samuel: { x: -2.4, do: [['«put her down»', 'shoot'], ['«in her flesh»', 'stand']] }, marigold: -1.9, chamel: -3.1 }, { from: '«She killed it»-3', alone: true, armed: ['«put her down»-0.8', '«in her flesh»'] })
    const it = shard(0.2)
    b.thing(it, (s, o, t) => { const k = Math.min(1, Math.max(0, (t - b.T('«in her flesh»')) / 2.4)); o.position.set(0.7, 0.3 + 1.2 * k, 0.6); o.rotation.y = t * 0.6; return 1 }, { in: '«in her flesh»' })
  })
  // What the living ones can do
  beat('«So this is what»', (b) => {
    b.shot(0, 1.9, 4)
    b.mood({ dim: 0.2 })
    const it = shard(0.34)
    b.thing(it, (s, o, t) => { o.position.set(0, 1.6, 0.6); o.rotation.y = t * 0.5; return 1 }, { out: '«Imagine what»+0.4' })
    b.dark('«Imagine what»-0.2', undefined, 0, 1.6)
    dreamt(b, 0.9, { kind: 5, high: 84, begin: '«Imagine what»-0.4', dark: 1, y: 0.35, move: (s, t) => { const k = Math.max(0, t - b.T('«Imagine what»') + 0.4); return [-0.34 * k, 0.1 * k] } })
  }, { forms: 0.8 })
  // An old woman among the vines
  beat('«By then they»', (b) => {
    greens(b, 57)
    b.shot(-0.6, 1.6, 4.4).pan('«How fortunate»+1', 0.8, 1.5, 3.8).pan('«on the path»-0.6', 0.6, 1.4, 3.4).pan('«Then she turned»-0.4', 0.6, 1.3, 2.7).pan('«one last thing»', 0.2, 1.5, 3.8)
    b.mood({ dim: 0.06 }).mood({ dim: 0.3 }, '«You carry a key»-0.4', '«one last thing»')
    b.party({
      odd: { x: -0.4, nod: [[0.4, 0.3], ['«How fortunate»+2', 0]] }, samuel: { x: -1.2, nod: [[0.4, 0.3], ['«How fortunate»+2', 0], ['«You carry a key»', 0.3, 1.6]], go: [['«Then she turned»-0.8', 0.2, 1.8]], do: [['«You carry a key»+0.4', 'hold'], ['«one last thing»', 'stand']] },
      marigold: { x: -1.9, nod: [[0.4, 0.3], ['«How fortunate»+2', 0]] }, chamel: { x: -2.6, nod: [[0.4, 0.35], ['«How fortunate»+2', 0]] },
    }, { walk: 1, takes: 7 })
    b.who('old_woman', { x: 2, face: -1, from: '«How fortunate»', do: [['«on the path»-0.4', 'talk'], ['«Then she turned»', 'hold'], ['«one last thing»-0.4', 'talk'], ['«even offered them»-0.6', 'stand']] })
    // Where beauty is grown from the wicked
    b.set((c) => { c.fillStyle = '#110905'; c.beginPath(); c.moveTo(-20, 8); c.lineTo(-20, -40); c.quadraticCurveTo(0, -66, 20, -40); c.lineTo(20, 8); c.fill(); c.globalCompositeOperation = 'destination-out'; c.beginPath(); c.arc(0, -17, 4, 0, 7); c.fill(); c.fillRect(-1.6, -16, 3.2, 12) }, 1.1, { y: 2.05, w: 60, h: 80, below: 14, size: 0.62, on: 'act', z: -1, in: '«The door you»-0.4', out: '«one last thing»', takes: 1.4, dark: 0.8 })
    b.light(1.1, 2.5, 0.8, 0.4, '«The door you»-0.2', '«one last thing»')
  })
  beat('«even offered them»', (b) => {
    greens(b, 57)
    b.shot(0.6, 1.2, 3)
    stands(b, 1.1, { w: 40, kind: 'roundtable' })
    // Excellent tea
    ;[['teapot', 1.14, 11.5], ['cup.0', 0.74, 5.2], ['cup.1', 1.5, 5.2]].forEach(([name, x, high]) => place(b, name, x, high, { y: 0.84, on: 'act', z: 0.6, res: 14 }))
    b.smoke(1.1, 1, { size: 0.35, k: 0.7 })
    b.who('old_woman', { x: 2.2, face: -1, do: [[0.8, 'hold']] })
    b.party({ odd: { x: -0.9, do: [['«would not drink»-0.6', 'fold']] }, samuel: { x: -0.2, do: [['«would not drink»', 'no']] }, marigold: { x: 0.3, do: [[1.4, 'drink']] } }, { alone: true })
  })
  // Soldiers of the desert
  beat('«who found them»-1.4', (b) => {
    greens(b, 66)
    b.shot(1, 1.9, 5.2).pan('«counts every ration»-1', 1.5, 1.7, 4.3).pan('«out of the vines»-1', 0.9, 1.8, 5)
    b.who('saretha', { x: 5.4, enter: false, go: [[0.2, 1.5, 3.4], ['«out of the vines»-0.6', 6, 5.4]], do: [['«counts every ration»', 'fold'], ['«did not leave them»', 'nod']], turns: [] })
    b.crowd(['sandstrider.0', 'sandstrider.1', 'sandstrider.2', 'sandstrider.3'], [6.5, 7.25, 8.3, 9.3], { enter: false, face: -1, each: (n, x) => ({ go: [[0.3 + n * 0.2, x - 4, 3.4], [`«out of the vines»-${(0.4 - n * 0.1).toFixed(1)}`, x + 1, 5.4]] }) })
    const follow = (n, x) => ({ x, go: [[`«out of the vines»+${(0.4 + n * 0.25).toFixed(2)}`, x + 5, 5.4]], do: [[2.6 + n * 0.1, 'crouch'], ['«counts every ration»-1', 'stand']] })
    b.party({ odd: follow(0, -0.4), samuel: follow(2, -1.4), marigold: { ...follow(1, -0.9), do: [] }, chamel: follow(3, -2) })
  })
  beat('«A bustling place»', (b) => {
    b.shot(0, 2, 5.4)
    b.mood({ warm: 0.5 }).mood({ dim: 0.24 }, '«Doesnt that sound»-0.6')
    minarets(b, [[-4.2, 44, 62, 1], [-2.4, 38, 88, 2], [2.8, 42, 76, 4], [4.6, 40, 60, 5]])
    palms(b, [[-1, 100, 4]], { wild: true })
    palms(b, [[1.6, 116, 5]])
    b.party({ odd: 0.2, samuel: -0.8, marigold: -0.2, chamel: -1.6 }, { walk: 1, takes: 6 })
    b.crowd(['citizens.0', 't1'], [2.2, 3.4], { face: -1 })
    dreamt(b, 0.6, { begin: '«Doesnt that sound»-0.6', size: 1.4, back: 0.4 })
  })
})
