import { cage } from '../scenes/places'
import { gateway, rocks } from './art'
import { cliffs, chamber, columns, hollow, minarets, pier, sea, stands, vessel } from './sets'
import { barbedDevil, boneDevil } from './creatures'
import { follows } from './story'

const mountain = (b, how = {}) => {
  cliffs(b, [[-1.8, 330, 190, 14], [3.6, 280, 160, 21]], { size: 1.1, ...how })
  ;[[-4.2, 34, 50, 1, 1.1], [-3, 30, 70, 2, 2.2], [-1.7, 38, 56, 4, 3], [-0.4, 30, 78, 5, 2.1], [1, 36, 54, 7, 1.2], [2.6, 32, 70, 8, 1.8], [4.2, 36, 52, 10, 0.9]].forEach(([x, w, h, n, y]) => minarets(b, [[x, w, h, n]], { y, size: 1, dark: 1.5, ...how }))
}
const cookery = (b) => { chamber(b, 55); stands(b, 1.5, { w: 70 }); b.mood({ warm: 0.5 }) }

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
    columns(b, [-3.8, -2.5, 2.5, 3.8])
    b.shot(0.1, 1.5, 3.8)
    b.who('chamel', { x: 0, face: 1, as: 'kneel', nod: [[-1, 0.4], ['«weighing on him»', -0.1]], do: [['«weighing on him»+0.4', 'stand']] })
    b.who('priest', { x: 1.2, face: -1, do: [[0.8, 'hold'], ['«weighing on him»', 'stand']] })
    b.party({ odd: -1.6, samuel: -2.4, marigold: -1.2 }, { later: true, alone: true })
    b.smoke(0, 0.9, { size: 0.8, begin: '«weighing on him»-1.6', until: '«weighing on him»+0.8', k: 1.1 })
    b.light(0, 1.4, 1.1, 0.5, '«weighing on him»')
  })
  beat('«pretty little trinkets»-1.6', (b) => {
    chamber(b, 51)
    b.shot(0.6, 1.4, 3.4)
    stands(b, 1.2, { w: 116 })
    ;[-0.4, 0.2, 0.8, 1.4, 2, 2.6].forEach((x, i) => b.light(x, 1.02, 0.15, 0.7, 0.3 + i * 0.15))
    b.party({ odd: -1.4, samuel: { x: -0.9, do: [[1.2, 'hold']] }, marigold: -1.9 }, { later: true, alone: true })
  }, { forms: 0.8 })
  // The chef's name was Blaze. Fitting.
  beat('«At an inn»', (b) => {
    cookery(b)
    b.shot(0.2, 1.6, 4.2).pan('«name was blaze»-0.4', 1.2, 1.5, 2.9)
    b.party({ odd: -0.6, samuel: -1.5, marigold: { x: -0.1, gap: 0.8 }, chamel: -2.3 }, { later: true })
    b.who('servant', { x: 1.6, face: -1, sheet: 'blaze', from: '«name was blaze»-0.4', enter: 1.4, do: [['«made of fire»', 'tend', { speed: 0.3 }], ['«made of fire»+2.4', 'stand']], make: undefined, z: -0.4 })
    b.light(1.6, 1.3, 1.2, 0.35, '«name was blaze»')
  })
  // A living thing, and seeing fuel
  beat('«once people who»', (b) => {
    hollow(b, 9, { back: 2.4 })
    b.shot(0, 1.8, 4.6).pan('«locked him up»-0.6', 0, 1.4, 3.4).pan('«Mortals do have»', 0, 1.6, 3.8)
    b.mood({ warm: 0.6 })
    b.set((c) => gateway(c, 130, 124, { thick: 24, seed: 6 }), 0, { hand: 0, w: 170, h: 140, size: 1.05, on: 'act', z: -3, dark: 0.8 })
    b.who('servant', { x: 0, face: 1, sheet: 'blaze', nod: [['«locked him up»', 0.45]], do: [['«locked him up»+0.6', 'kneel']] })
    b.light(0, 1, 1.4, 0.4)
    b.set((c) => cage(c, 66, 84, 0), 0, { w: 90, h: 110, size: 1.05, on: 'act', z: 0.6, in: '«locked him up»-0.2', takes: 0.2, move: (s, t) => [0, Math.max(0, 3.6 - Math.max(0, t - b.T('«locked him up»')) ** 2 * 5)] })
    b.hit('«locked him up»+0.85', 0, 0.1, 8)
    ;[[-2.1, 1], [2.1, -1]].forEach(([x, face], n) => b.who(`hobgoblins.${n}#smith`, { x, face, light: true, do: [[1 + n * 0.7, 'work', { start: n }], ['«locked him up»-0.6', 'stand']], armed: [0, '«locked him up»-0.6'] }))
  })
  beat('«Now he cooks»', (b) => {
    cookery(b)
    b.shot(0.9, 1.4, 3.2)
    b.who('servant', { x: 1.6, face: -1, sheet: 'blaze', do: [[0.4, 'tend', { speed: 0.25 }], ['«remember his»-1', 'stand']], z: -0.4 })
    b.light(1.6, 1.3, 1.2, 0.35)
    b.party({ odd: -0.4, marigold: { x: 0.2, gap: 0.8 }, samuel: -1.3 }, { later: true })
  })
  // Suddenly it was nobody's problem at all
  const shore = (b, tide) => {
    cliffs(b, [[4, 260, 170, 17]], { size: 1.1 })
    minarets(b, [[-4.2, 34, 56, 1], [-3, 30, 78, 2]])
    b.set((c) => rocks(c, 92, 70, 12, '#110905'), 3.2, { hand: 0, w: 100, h: 76, size: 1.05, on: 'act', z: -3, dark: 0.85 })
    sea(b, { x: 4.8, half: 80, y: 0, rows: 3 })
    b.mood({ night: 0.25, dim: 0.12 })
  }
  beat('«a child crying»-1', (b) => {
    shore(b)
    b.shot(-0.2, 1.1, 2.8).pan('«Her friend eva»-0.4', 1.6, 1.4, 4).pan('«The guards heard»-0.4', 0, 1.6, 4.2).pan('«Then they saw»-0.4', 0, 0.95, 2.2, 2).pan('«suddenly it was»-0.4', -0.2, 1.6, 4.4)
    b.who('children.0', { x: 0, face: 1, bow: [[0, 0.2], ['«Then they saw»', 0]], nod: [[0, 0.5], ['«The guards heard»', -0.1], ['«suddenly it was»+0.6', 0.4]], turns: [['«The guards heard»', -1]] })
    b.who('children.1', { x: 1.2, go: [['«Her friend eva»', 3.2, 3.4]], from: '«Her friend eva»-0.6', to: '«Her friend eva»+3.6', back: [['«Her friend eva»-0.6', 0.7, 0.01]], light: true })
    b.who('guard_look', { x: -1.6, face: 1, from: '«The guards heard»-1', turns: [['«suddenly it was»-0.2', -1]] })
    b.who('citizens.1', { x: -5, enter: false, from: '«The guards heard»-0.6', go: [['«The guards heard»-0.4', -2.6, 2], ['«suddenly it was»', -6, 3]], light: true })
    b.who('citizens.2', { x: -5.6, enter: false, from: '«The guards heard»-0.4', go: [['«The guards heard»-0.2', -3.3, 2], ['«suddenly it was»+0.3', -6.6, 3]], light: true })
  })
  beat('«Well it was»', (b) => {
    shore(b)
    b.shot(-0.4, 1.5, 4.4)
    b.who('children.0', { x: 0.2, face: 1, turns: [[0.4, -1], [1.8, 1]] })
    const run = (n, x) => ({ x: x - 5.4, go: [[0.1 + n * 0.12, x + 3, 3, 'run']] })
    b.party({ odd: run(0, 0.6), samuel: run(1, -0.2), marigold: run(2, 0.2), chamel: run(3, -1) }, { later: true, enter: false, armed: true })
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
    b.who('children.1', { x: 4.7, face: -1, as: 'crouch', go: [['«eva was safe»-0.6', 1.6, 1.8, 'jog']], do: [['«eva was safe»+1', 'hold']], z: 0.3 })
    b.hit(2.2, 2.2, 1.6, 10)
  }, { forms: 0.8 })
  // They never once stopped to wonder what was in it for them
  beat('«No prince had»', (b) => {
    mountain(b)
    b.shot(0.2, 1.5, 4.2).pan('«I watched very»-0.4', -0.4, 1.7, 4.8, 5).pan('«so very precious»', -0.8, 1.8, 5)
    b.mood({ dim: 0.22 }, '«I watched very»')
    b.who('children.1', { x: 0.9, face: 1, do: [[1.6, 'hold'], ['«I watched very»', 'stand']] })
    b.who('children.0', { x: 4.6, enter: false, go: [[0, 1.5, 1.8, 'run']], face: -1, turns: [], do: [[1.8, 'hold'], ['«I watched very»', 'stand']] })
    b.party({ odd: { x: 0.1, as: 'kneel', do: [['«I watched very»', 'stand']] }, samuel: -1, marigold: -0.5, chamel: -1.8 }, { later: true })
    // Somebody is watching, with great interest
    b.who('idris', { x: -3.6, face: 1, back: 0.75, z: -1, from: '«I watched very»-0.4', enter: 2.6, hands: () => ({}), nod: -0.05 })
  })
  beat('«speaking of other»-0.6', (b) => {
    b.shot(0, 2.3, 5.8)
    sea(b, { y: -0.3 })
    pier(b, -3, 220)
    vessel(b, 2.8, { y: -0.3, dark: 0.6, sail: (t) => Math.min(0.8, Math.max(0, (t - b.from - 2) / 6)) })
    b.party({ odd: -1, samuel: -2, marigold: -1.5, chamel: -2.8 }, { later: true, walk: 1, takes: 4, alone: true })
  })
})
