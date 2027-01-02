import { anvil, gateway } from './art'
import { blaze, cliffs, chamber, columns, hollow, pier, place, sea, stands, tiralkar, vessel } from './sets'
import { barbedDevil, boneDevil } from './creatures'
import { follows } from './story'

const mountain = (b, how = {}) => tiralkar(b, -0.4, how)
const cookery = (b) => { chamber(b, 55); stands(b, 1.3, { w: 54 }); place(b, 'barrels', 4.75, 42, { on: 'act', z: -1.6, dark: 0.8, res: 6 }); b.mood({ warm: 0.5 }) }

// Old Bloodbones
const BONES = { w: 190, h: 142, below: 14, hand: 0, res: 5, on: 'act', z: -0.6, live: true, fps: 30 }
export const build = follows('16-tiralkar', ({ beat }) => {
  beat('«The dunes turned»', (b) => {
    mountain(b)
    b.shot(0, 2.4, 6).pan('«there stood the»', 0, 2.8, 6.8, 5)
    b.party({ odd: 0.4, samuel: -0.5, marigold: 0, chamel: -1.3 }, { later: true, walk: 1, takes: 5 })
    b.who('solan', { x: 2.2, face: -1, from: 2, do: [[3, 'call'], [6, 'stand']] })
  })
  // A curse that had been weighing on him
  beat('«a visit to the temple»-0.6', (b) => {
    columns(b, [-3.9, -2.6, 2.7, 4])
    place(b, 'shrine', 0, 96, { dark: 0.6 })
    b.shot(0.1, 1.5, 3.8)
    b.who('chamel', { x: 0, face: 1, as: 'kneel', nod: [[-1, 0.4], ['«weighing on him»', -0.1]], do: [['«weighing on him»+0.4', 'stand']] })
    b.who('priestess', { x: 1.2, face: -1, do: [[0.8, 'hold'], ['«weighing on him»', 'stand']] })
    b.party({ odd: -1.6, samuel: -2.4, marigold: -1.2 }, { later: true, alone: true })
    b.smoke(0, 0.9, { size: 0.8, begin: '«weighing on him»-1.6', until: '«weighing on him»+0.8', k: 1.1 })
    b.light(0, 1.4, 1.1, 0.5, '«weighing on him»')
  })
  beat('«pretty little trinkets»-1.6', (b) => {
    chamber(b, 51)
    b.shot(0.6, 1.4, 3.4)
    stands(b, 1.2, { w: 116 })
    // A book, a crystal ball, an orrery, a lamp, a tree under glass, an hourglass and a music box. Some of them shine
    ;[[-0.4, 4, 12], [0.12, 3, 17, 0.3], [0.68, 2, 21, 0.28], [1.2, 27, 12], [1.72, 22, 20, 0.34], [2.2, 1, 18], [2.72, 7, 18, 0.3]].forEach(([x, kind, high, glow], i) => {
      place(b, `magic.${kind}`, x, high, { y: 0.84, on: 'act', z: 0.5, res: 16 })
      if (glow) b.light(x, 0.86 + high / 62, glow, 0.5, 0.3 + i * 0.15)
    })
    b.party({ odd: -1.4, samuel: { x: -0.9, do: [[1.2, 'hold']] }, marigold: -1.9 }, { later: true, alone: true })
  }, { forms: 0.8 })
  // The chef's name was Blaze. Fitting.
  beat('«At an inn»', (b) => {
    cookery(b)
    b.shot(0.2, 1.6, 4.2).pan('«name was blaze»-0.4', 1.35, 1.55, 3.25)
    b.party({ odd: -0.5, samuel: -1.3, marigold: { x: 0, gap: 0.8 }, chamel: -2.05 }, { later: true })
    blaze(b, 2.95, { flip: true, in: '«name was blaze»-0.4', takes: 1.4 })
    b.light(2.95, 1.3, 1.2, 0.35, '«name was blaze»')
  })
  // A living thing, and seeing fuel
  beat('«once people who»', (b) => {
    hollow(b, 9, { back: 1.7 })
    b.shot(0, 1.8, 4.6).pan('«locked him up»-0.6', 0, 1.6, 3.9).pan('«Mortals do have»', 0, 1.6, 3.8)
    b.mood({ warm: 0.6 })
    b.set((c) => gateway(c, 206, 136, { thick: 24, seed: 6 }), 0, { hand: 0, w: 250, h: 160, size: 1.05, on: 'act', z: -3, dark: 0.8 })
    const bows = b.ramp([['«locked him up»+0.5', 1, 1.6]])
    blaze(b, 0, { low: bows })
    b.light(0, 1, 1.4, 0.4)
    place(b, 'cage.0', 0, 104, { on: 'act', z: 0.6, res: 8, in: '«locked him up»-0.2', takes: 0.2, move: (s, t) => [0, Math.max(0, 3.6 - Math.max(0, t - b.T('«locked him up»')) ** 2 * 5)] })
    b.hit('«locked him up»+0.85', 0, 0.1, 8)
    // Two of them at the forge, until there is something else to do. Then the hammers rest.
    ;[[-2.26, 1], [2.26, -1]].forEach(([x, face], n) => {
      const pace = 1.5 + 0.13 * n
      const blows = Array.from({ length: Math.floor((b.T('«locked him up»') - 1.4 - b.from - n * 0.6) / pace) }, (_, i) => 0.5 + n * 0.6 + i * pace)
      const k = (rest, high) => blows.flatMap((at) => [[at, high, 0.8], [at + 0.86, rest, 0.22]])
      b.who(`smith.${n}`, { x, face, light: true, armed: true, hammers: b.ramp([[-1, 1, 0.01], ...k(1, 0)]), bow: [[-1, 0.18 + 0.2 * n, 0.01], ...k(0.18 + 0.2 * n, -0.02)] })
      b.set((c) => anvil(c, n + 3), x + face * 0.86, { w: 40, h: 34, below: 4, res: 8, size: 1 + 0.12 * n, on: 'act', z: 0.3, flip: face > 0 })
      b.light(x + face * 0.8, 0.86, 0.22, 0.7)
    })
  })
  beat('«Now he cooks»', (b) => {
    cookery(b)
    b.shot(1.35, 1.5, 3.25)
    blaze(b, 2.95, { flip: true })
    b.light(2.95, 1.3, 1.2, 0.35)
    b.party({ odd: -0.5, samuel: -1.3, marigold: { x: 0, gap: 0.8 }, chamel: -2.05 }, { later: true })
  })
  // Suddenly it was nobody's problem at all
  const shore = (b, tide) => {
    cliffs(b, [[4.6, 8, 180]])
    tiralkar(b, -4.6, { size: 0.62, z: -11, dark: 0.55 })
    place(b, 'rock.2', 3.2, 62, { y: -0.12, on: 'act', z: -3, dark: 0.85 })
    sea(b, { x: 4.8, half: 80, y: 0, rows: 3 })
    b.mood({ night: 0.25, dim: 0.12 })
  }
  beat('«a child crying»-1', (b) => {
    shore(b)
    b.shot(-0.2, 1.1, 2.8).pan('«Her friend eva»-0.4', 1.6, 1.4, 4).pan('«The guards heard»-0.4', 0, 1.6, 4.2).pan('«Then they saw»-0.4', 0, 0.95, 2.2, 2).pan('«suddenly it was»-0.4', -0.2, 1.6, 4.4)
    b.who('children.0', { x: 0, face: 1, bow: [[0, 0.2], ['«Then they saw»', 0]], nod: [[0, 0.5], ['«The guards heard»', -0.1], ['«suddenly it was»+0.6', 0.4]], turns: [['«The guards heard»', -1]] })
    b.who('children.1', { x: 1.2, go: [['«Her friend eva»', 3.2, 3.4]], from: '«Her friend eva»-0.6', to: '«Her friend eva»+3.6', back: [['«Her friend eva»-0.6', 0.7, 0.01]], light: true })
    b.who('kihrm_guard.0', { x: -1.7, face: 1, from: '«The guards heard»-1', turns: [['«suddenly it was»-0.2', -1]] })
    b.who('citizens.1', { x: -5, enter: false, from: '«The guards heard»-0.6', go: [['«The guards heard»-0.4', -2.6, 2], ['«suddenly it was»+0.3', -6, 3]], light: true })
    b.who('citizens.2', { x: -5.6, enter: false, from: '«The guards heard»-0.4', go: [['«The guards heard»-0.2', -3.3, 2], ['«suddenly it was»', -6.9, 3]], light: true })
  })
  beat('«Well it was»', (b) => {
    shore(b)
    b.shot(-0.4, 1.5, 4.4)
    b.who('children.0', { x: 0.2, z: -1.2, back: 0.55, face: 1, turns: [[0.4, -1], [1.8, 1]] })
    const run = (n, x) => ({ x: x - 5.4, go: [[0.1 + n * 0.12, x + 3, 3, 'run']] })
    b.party({ odd: run(0, 0.6), samuel: run(2, -0.4), marigold: run(1, 0.1), chamel: run(3, -1) }, { later: true, enter: false, armed: true })
  }, { forms: 0.7 })
  // Old Bloodbones, and a rising sea
  beat('«Devils with barbs»', (b) => {
    hollow(b, 37, { w: 440, h: 200 })
    b.shot(-0.2, 1.6, 4.4).pan('«a trapped glyph»', 0, 1.4, 4).pan('«at the very back»-0.4', 1.6, 2, 5.2).pan('«You may guess»', 1.9, 1.8, 3.8).pan('«The water climbed»-0.4', 0.9, 1.9, 5)
    const up = b.ramp([['«a rising sea»', 0.35, 8]])
    sea(b, { y: -0.05, rows: 3, front: 2, move: (s, t) => [0, up(t)] })
    ;[0, 1].forEach((n) => { const falls = b.ramp([[`«a trapped glyph»-${(1.4 - n * 0.4).toFixed(1)}`, 1, 0.9]]); b.set((c, t) => barbedDevil(c, t + n * 2, { fall: falls(t) }), 1.2 + n * 1.35, { w: 130, h: 62, below: 40, hand: 0, res: 6, on: 'act', z: -0.4 - n * 0.4, live: true, fps: 30, flip: true, size: 1 - n * 0.06, out: '«at the very back»-0.8', takes: 0.8 }) })
    b.party({
      odd: { x: -0.7, do: [['«a trapped glyph»-2', 'strike'], ['«a trapped glyph»', 'crouch'], ['«at the very back»', 'guard']], strikes: [['«a trapped glyph»-2', 1.8]] }, samuel: { x: -1.8, do: [['«a trapped glyph»-1.6', 'shoot'], ['«a trapped glyph»+0.2', 'crouch'], ['«at the very back»', 'guard']] },
      marigold: { x: -1.3 }, chamel: { x: -2.6, do: [['«a trapped glyph»+0.2', 'crouch'], ['«at the very back»', 'guard']] },
    }, { later: true, as: 'guard', armed: true, alone: true })
    b.light(-0.1, 0.4, 1.3, 0.8, '«a trapped glyph»', '«a trapped glyph»+1.6', 0.4)
    b.set((c, t) => boneDevil(c, t), 3.3, { ...BONES, in: '«at the very back»-0.3', takes: 2 })
    b.who('children.1', { x: 4.7, face: -1, as: 'crouch', from: '«with a little girl»-0.6', nod: 0.4, z: 0.3 })
  })
  beat('«They did not hesitate»', (b) => {
    hollow(b, 37, { w: 440, h: 200 })
    b.shot(1.2, 1.9, 5).pan('«eva was safe»-0.6', 0.4, 1.4, 3.6)
    b.mood({ dim: 0.3 })
    sea(b, { y: 0.28, rows: 3, front: 2 })
    const [claws, hurts, falls] = [b.ramp([[0.5, 1, 0.5], [1.5, 0, 0.8]]), b.ramp([[2, 1, 0.4], [3, 0.3, 1.2]]), b.ramp([['«when it was»-0.4', 1, 1.8]])]
    b.set((c, t) => boneDevil(c, t, { claw: claws(t), hurt: hurts(t), fall: falls(t) }), 3, { ...BONES, out: '«eva was safe»-0.4', takes: 1.4 })
    b.party({ odd: { x: 0.2, go: [[0.2, 1.2, 0.9]], do: [[1.2, 'strike'], [3.4, 'guard'], ['«eva was safe»-0.4', 'stand']], strikes: [[1.2, 1.8]] }, samuel: { x: -0.9, do: [[2, 'dash'], ['«eva was safe»-0.4', 'stand']] }, marigold: { x: -0.4 }, chamel: { x: -1.7, do: [['«eva was safe»-0.4', 'stand']] } }, { later: true, armed: [0, '«eva was safe»-0.4'], as: 'guard', alone: true })
    b.who('children.1', { x: 4.7, face: -1, as: 'crouch', go: [['«eva was safe»-0.6', 1.9, 1.8, 'jog']], do: [['«eva was safe»+1', 'hold']], z: 0.3 })
    b.hit(2.2, 2.2, 1.6, 10)
  }, { forms: 0.8 })
  // They never once stopped to wonder what was in it for them
  beat('«No prince had»', (b) => {
    mountain(b)
    b.shot(0.2, 1.5, 4.2).pan('«I watched very»-0.4', -0.4, 1.7, 4.8, 5).pan('«so very precious»', -0.8, 1.8, 5)
    b.mood({ dim: 0.22 }, '«I watched very»')
    b.who('children.1', { x: 1.25, face: 1, do: [[1.6, 'hold'], ['«I watched very»', 'stand']] })
    b.who('children.0', { x: 4.6, enter: false, go: [[0, 1.85, 1.8, 'run']], face: -1, turns: [], do: [[1.8, 'hold'], ['«I watched very»', 'stand']] })
    b.party({ odd: { x: 0.1, as: 'kneel', do: [['«I watched very»', 'stand']] }, samuel: -1, marigold: -0.5, chamel: -1.8 }, { later: true })
  })
  beat('«speaking of other»-0.6', (b) => {
    b.shot(0, 2.3, 5.8)
    sea(b, { y: -0.3 })
    pier(b, -3, 220)
    vessel(b, 2.8, { y: -0.3, dark: 0.42, sail: (t) => Math.min(0.8, Math.max(0, (t - b.from - 2) / 6)) })
    b.party({ odd: -1, samuel: -2, marigold: -1.5, chamel: -2.8 }, { later: true, walk: 1, takes: 4, alone: true })
  })
})
