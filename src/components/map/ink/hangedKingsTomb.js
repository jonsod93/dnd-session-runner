import { BEAT, raven } from './beasts'
import { khraff } from './creatures'
import { hollow, kingsDoor as door, nooses, place, sea, spears, tents, vessel, woods } from './sets'
import { follows } from './story'
import { noose } from './things'

const wood = (b, how) => woods(b, [[-4.8, 71, 170, 1.2], [-3.1, 72, 200, 1.2], [-1.2, 73, 180, 1.2], [0.7, 74, 210, 1.2], [2.5, 75, 185, 1.2], [4.4, 76, 200, 1.2]], how)
const hung = (b, list, how) => list.forEach(([x, y, n], i) => b.who(`citizens.${n}#h${i}`, { x, y, z: -1, light: true, as: 'hang', limp: 0.4, nod: 0.5, back: 0.35, clean: false, face: i % 2 ? 1 : -1, tilt: (s, t) => 0.05 * Math.sin(t * 0.8 + i), ...how }))

const ROPE = [0.53, 1.46] // where his hand is

export const build = follows('07-the-hanged-kings-tomb', ({ beat }) => {
  // Nooses, hundreds of them, swaying without any wind
  beat('«pirates dont linger»-2.6', (b) => {
    b.shot(0, 2.1, 5.2).pan('«greeted them with»-0.6', 0.2, 2.5, 5).pan('«some were not»-0.8', 0.8, 2.6, 4.7).pan('«sensible person»', 0, 1.9, 4.9)
    b.mood({ night: 0.45, dim: 0.1 }).mood({ dim: 0.34 }, '«some were not»-0.4').grass(6)
    wood(b)
    nooses(b, [[-3.6, 4.7, 30, 1], [-2.4, 4.8, 44, 2], [-0.6, 4.8, 36, 3], [0.2, 4.9, 26, 4], [1.6, 4.7, 40, 5], [3.4, 4.8, 34, 6], [4.4, 4.7, 48, 7]], { in: '«greeted them with»-0.4', takes: 2.4, dark: 2 })
    hung(b, [[1.7, 3.35, 1], [-2.95, 3.35, 2], [3.6, 3.6, 3], [4.7, 3, 1]], { from: '«some were not»-0.7', enter: 1.4 })
    b.party({ odd: { x: -0.2, nod: [['«greeted them with»', -0.3], ['«some were not»', -0.15]] }, samuel: -1.6, marigold: -1, chamel: -2.4 }, { walk: 1, takes: 5 })
    b.who('veradis', { x: -4.4, enter: false, go: [[0.1, 0.9, 5.2]], armed: true, alone: true })
  })
  // Larger on the inside
  beat('«camp firefield»-1.6', (b) => {
    b.shot(0, 1.9, 4.8)
    b.mood({ back: 1.5, warm: 0.4 })
    tents(b, [[0, 11, 160]])
    // Up over the shoulder, and down into the ground
    const swings = (n, [high, low]) => Array.from({ length: 7 }, (_, i) => 0.3 + n * 0.53 + i * (1.85 + 0.07 * n)).flatMap((at) => [[at, high, 0.95], [at + 1.02, low, 0.3]])
    b.crowd(['digger.0', 'digger.1', 'digger.2', 'digger.3'], [-2.75, -0.8, 0.85, 2.8], { from: 0.4, z: 0, armed: true, each: (n) => ({ face: n % 2 ? -1 : 1, digs: b.ramp(swings(n, [0, 1])), bow: swings(n, [-0.08, 0.8]) }) })
    ;[-1.8, 0, 1.85].forEach((x, i) => b.set((c) => { c.fillStyle = '#110905'; c.beginPath(); c.ellipse(0, 2, 24, 11, 0, Math.PI, 0); c.fill() }, x, { w: 60, h: 20, on: 'act', z: 0.6 }))
  })
  // At the bottom of it all
  const [still, never] = [() => 0, () => 0]
  beat('«great iron door»-1.8', (b) => {
    hollow(b, 12, { x: 0.2 })
    door(b, still, never)
    b.shot(0.4, 2.3, 5.2).pan('«the missing crew»-0.4', 0.2, 1.4, 3.6).pan('«was polite about it»-2.4', 1.4, 1.6, 3.9).pan('«It would only open»', 0.9, 2, 4.6)
    b.crowd(['sailors.0', 'sailors.1'], [-1, -0.2, 0.7, 1.5], { from: '«the missing crew»-0.8', as: 'kneel', nod: 0.5, bow: 0.2, z: 0.1, face: 1 })
    b.who('varrox', { x: 5, enter: false, from: '«was polite about it»-2.8', go: [['«was polite about it»-2.6', 2.7, 2.6]], turns: [], do: [['«was polite about it»+0.6', 'talk'], ['«It would only open»', 'stand']] })
    b.party({ odd: -2, samuel: -2.9, marigold: -2.4, chamel: -3.6 }, { from: '«the missing crew»+3' })
  })
  // So our heroes did what heroes do
  beat('«did what heroes do»-0.8', (b) => {
    hollow(b, 12, { x: 0.2 })
    const blood = b.ramp([['«ran into the»-0.4', 0.7, 4], ['«the last drops»-0.6', 1, 1.6]])
    door(b, still, blood)
    b.mood({ red: 0 })
    b.shot(0, 1.7, 4.4).pan('«ran into the»-0.8', 0.7, 2, 4).pan('«odd was run through»-1.2', 0.1, 1.35, 3.4, 2).pan('«thrown upon the»-0.5', 0.6, 1.7, 4, 1.4).pan('«turned the key»-0.6', 0.8, 2, 4.8)
    b.who('hobgoblins.1', { x: 1.2, face: -1, armed: true, as: 'guard', do: [['«They fought»+1', 'slash'], ['«They fought»+2.6', 'fall']] })
    // It is Varrox himself who does it, with his bare hand, and who throws the other one at the door
    b.who('varrox', { x: 3, face: -1, turns: [], go: [['«odd was run through»-1.7', 0.42, 1.6, 'jog']], as: 'stand', do: [['«odd was run through»-0.22', 'shoot', { speed: 0, start: 0.25, blend: 0.2 }], ['«odd was run through»+1.2', 'stand'], ['«thrown upon the»-0.45', 'throw', { speed: 0.9 }], ['«thrown upon the»+1.4', 'stand']] })
    b.party({
      odd: { x: -0.4, do: [['«They fought»+1.6', 'strike'], ['«odd was run through»', 'hit', { speed: 0.5 }], ['«odd was run through»+0.75', 'fall', { speed: 0.55, blend: 0.5 }]], strikes: [['«They fought»+1.6', 2]] },
      samuel: { x: -1.5, do: [['«They fought»', 'cast'], ['«odd was run through»+0.9', 'guard'], ['«thrown upon the»-0.1', 'blown', { speed: 0.5 }], ['«thrown upon the»+0.75', 'fall', { start: 0.9, speed: 0.7, blend: 0.3 }]], go: [['«odd was run through»+0.8', -0.5, 1, 'jog'], ['«thrown upon the»-0.1', 1.05, 0.62, 'jog']], turns: [['«thrown upon the»-0.12', -1]], y: (s) => { const u = s + b.from - b.T('«thrown upon the»') + 0.1; return u < 0 ? 0 : u < 0.62 ? 1.25 * Math.sin((u / 0.62) * 1.75) : 1.23 * (1 - Math.min(1, (u - 0.62) / 0.42) ** 2) } },
      marigold: { x: -2.2, do: [['«They fought»+0.6', 'cast'], ['«odd was run through»+1', 'stand']] }, chamel: { x: -3.2, do: [['«odd was run through»+1', 'crouch']] },
    }, { as: 'guard', armed: true, alone: true })
    b.hit('«odd was run through»+0.1', -0.5, 1.15, 9).hit('«thrown upon the»+0.52', 1, 1.9, 13)
  }, { forms: 1 })
  // Each step sounds like a clock
  const POINT = 0.9
  beat('«Bare feet on»', (b) => {
    hollow(b, 12, { x: 0.2 })
    door(b, b.ramp([[0, 1, 2.6]]), () => 1)
    b.mood({ dim: 0.42 }, 0, undefined, 3)
    b.shot(POINT, 0.55, 1.9).pan('«Skin like candle»', POINT, 1.5, 2.6, 3).pan('«Each step sounded»', 0.7, 1.7, 4).pan('«He has many names»', 0.5, 2, 4.8, 6)
    const king = b.who('hanged_king', { x: POINT, face: -1, z: -1, from: 0.2, enter: 2.4, go: [['«Each step sounded»-0.2', 0.1, 6, 'formal']], nod: [[0, 0.25]], size: 1.02 })
    spears(b, king, { in: '«Skin like candle»+1.4', takes: 2.4 })
    b.light(POINT, 1.6, 1.5, 0.4, 0.6)
    b.crowd(['sailors.0', 'sailors.1'], [-1.3, 2.1], { from: '«Each step sounded»', do: [[-9, 'dead']], each: (n) => ({ face: n ? -1 : 1 }) })
    b.who('varrox', { x: 2.9, from: '«Each step sounded»', face: -1, as: 'kneel', nod: 0.4 })
    b.who('odd', { x: -1.9, from: '«Each step sounded»', do: [[-9, 'dead']], alone: true })
    b.who('marigold', { x: -2.8, from: '«Each step sounded»', as: 'stand', alone: true })
  }, { forms: 2.4 })
  // His king thanked him
  beat('«welcomed back his»-0.8', (b) => {
    hollow(b, 12, { x: 0.2 })
    door(b, () => 1, () => 1)
    b.mood({ dim: 0.34 })
    b.shot(0.8, 1.6, 3.8).pan('«touched his cheek»-0.8', 1.1, 1.5, 2.7, 2).pan('«He had tried being»', 0.2, 1.8, 4.4)
    const king = b.who('hanged_king', { x: 0.4, face: 1, z: 0, do: [['«touched his cheek»-0.4', 'hold'], ['«simply stopped»+0.6', 'stand']], turns: [['«He had tried being»-0.4', -1]], nod: [[0, 0.1]] })
    spears(b, king)
    b.who('varrox', { x: 1.75, face: -1, as: 'kneel', do: [['«simply stopped»', 'dead', { blend: 1.6 }]], nod: [[0, 0.4], ['«touched his cheek»', -0.2], ['«simply stopped»', 0]] })
    // Whom he had tried to guide
    b.crowd(['citizens.0', 'citizens.1', 'citizens.2', 'citizens.3'], [-1.2, -2, -2.8, -3.6], { from: '«He had tried being»+0.4', face: 1, back: 0.45, nod: [['«No more free»', 0.6, 2.4]], bow: [['«No more free»', 0.25, 2.4]] })
  })
  // He knew them, too
  beat('«He knew them»', (b) => {
    b.shot(-0.2, 1.7, 3.9)
    b.mood({ dim: 0.36 })
    spears(b, b.who('hanged_king', { x: 1.9, face: -1, back: 0.35 }), { dark: 0.8 })
    const [one, two, three] = ['«had come to him»-1.4', '«gone to war to»-0.8', '«Odds mother»-0.2']
    b.who('famous_brother', { x: -0.7, face: 1, from: one, to: `${two.replace('-0.8', '-1')}`, do: [[0, 'cast']], leave: 1.8 })
    b.fire(-0.7, 0.2, 1, 1.4, { in: '«had come to him»', out: '«gone to war to»-1.4', tongues: 3 })
    b.who('friend_bard', { x: -0.7, face: 1, from: two, to: '«Odds mother»-0.4', playing: [[0, '«no singing at»-0.6']], do: [['«no singing at»-0.2', 'fall']] })
    b.who('odds_mother', { x: -0.4, face: -1, from: three, do: [['«chose to strike»+0.2', 'fall']] })
    b.who('striker', { x: -1.45, face: 1, from: three, back: 0.15, armed: true, as: 'guard', do: [['«chose to strike»-0.5', 'heavy', { speed: 0.75 }], ['«chose to strike»+1.6', 'stand']], strikes: [['«chose to strike»-0.4', 1.2]] })
    b.hit('«chose to strike»+0.2', -0.5, 1.2, 8)
  })
  // The tears of joy were not hers
  beat('«And marigold»', (b) => {
    hollow(b, 12, { x: 0.2 })
    door(b, () => 1, () => 1)
    b.mood({ dim: 0.3 })
    b.shot(-0.6, 1, 2.4).pan('«As he looked at»-0.4', 0, 1.5, 3.4)
    b.who('marigold', { x: -0.7, face: 1, z: 0.2, nod: [[0, 0.2], ['«felt joy»', -0.4, 2]], alone: true })
    b.light(-0.7, 1.3, 1, 0.4, '«felt joy»-0.4')
    const king = b.who('hanged_king', { x: 1, face: -1, z: 0, nod: [['«As he looked at»', 0.45]], do: [['«called her sister»-0.4', 'hold'], ['«called her sister»+2.4', 'stand']], from: '«The trouble was»-1.5' })
    spears(b, king, { in: '«The trouble was»-1.2' })
  })
  // It made no difference
  beat('«a sword of ice»-1.6', (b) => {
    hollow(b, 12, { x: 0.2 })
    b.mood({ dim: 0.34 })
    b.shot(0.4, 1.5, 3.5)
    // The sword goes in, and he turns around. What follows, he does without lifting a hand.
    const king = b.who('hanged_king', { x: 0.2, face: -1, turns: [['«made no difference»', 1]], nod: [['«made no difference»+0.6', 0.2]] })
    spears(b, king, { strike: '«joined his dead»-1.3', at: [1.4, 0.72] })
    b.who('veradis', { x: 3.6, enter: false, go: [[0, 1.3, 1.2, 'jog']], face: -1, turns: [], armed: true, do: [[1.1, 'dash'], ['«made no difference»+0.4', 'guard'], ['«joined his dead»-0.22', 'hit', { speed: 0.4 }], ['«joined his dead»+0.7', 'fall', { speed: 0.5, blend: 0.6 }]] })
    b.hit('«joined his dead»-0.22', 1.4, 0.75, 10)
    b.light(0.4, 1, 0.5, 0.5, '«a sword of ice»', '«made no difference»+1.6', 0.3)
    b.who('marigold', { x: -1.4, face: 1, z: 0.4, alone: true })
  }, { forms: 0.9 })
  // A rope, and a sudden urge to use it
  beat('«then found a rope»-0.8', (b) => {
    b.shot(0, 1.6, 3.6).pan('«kind traveller»-0.6', -0.4, 1.6, 4)
    b.mood({ night: 0.4, dim: 0.24 }).grass(6)
    wood(b)
    nooses(b, [[1, 4.4, 40, 5], [-2.6, 4.8, 36, 3]], { dark: 2 })
    // Until he wakes up, and it slips out of his hand
    const slips = b.ramp([['«happened to be»+1', 1, 0.55]])
    b.set((c) => noose(c, 7, 2), ROPE[0], { y: ROPE[1], w: 26, h: 2, below: 40, res: 12, hand: 0, on: 'act', z: 0.3, size: 1.25, in: 1.3, out: '«happened to be»+1.5', move: (s, t) => [0, -0.62 * slips(t) ** 2], turn: (s, t) => 0.05 * Math.sin(s * 1.3) + 0.4 * slips(t) })
    b.who('chamel', { x: 0.2, face: 1, do: [[0.8, 'lantern'], ['«happened to be»+1', 'stand'], ['«Lovely fellow»', 'kneel']], nod: [[0.8, 0.45], ['«Lovely fellow»', 0.5]], limp: [[1.2, 0.25], ['«happened to be»+1', 0]] })
    b.who('idris', { x: -3.7, enter: false, from: '«kind traveller»-1.4', go: [['«kind traveller»-1.4', -0.75, 3], ['«Lovely fellow»+0.6', -5, 4.4]], do: [['«happened to be»+0.6', 'hold'], ['«Lovely fellow»', 'stand']], hands: () => ({}), z: 0.4 })
  })
  // Out into a world that had forgotten him
  beat('«walked out into»-1', (b) => {
    b.shot(0.4, 1.9, 4.6)
    b.mood({ night: 0.35, dim: 0.16 }).grass(3)
    spears(b, b.who('hanged_king', { x: -0.4, face: 1, go: [[0.3, 3.4, 6, 'formal']], back: [[0.6, 0.85, 4]] }), { k: (s) => 1 - 0.75 * Math.min(1, Math.max(0, (s - 0.6) / 4)) })
    b.light(3.2, 2, 2.4, 0.4, 0.4)
  })
  // Saved by an overdue loan
  beat('«left bleeding»-1.4', (b) => {
    b.shot(0, 1.6, 4.1).pan('«talking raven»-2.2', 0.8, 1.8, 4).pan('«stolen a library»-0.8', 0.5, 1, 2.4).pan('«Stranded on an»-0.4', 0.4, 2.1, 5.2)
    b.mood({ dim: 0.1 }).grass(6)
    woods(b, [[-4.4, 71, 170, 1.2], [-2.6, 73, 190, 1.2]])
    b.party({ odd: { x: -0.6, as: 'kneel', nod: 0.2 }, samuel: { x: -1.7, as: 'kneel', nod: 0.3 }, marigold: { x: 0.1, gap: -0.62, nod: [['«stolen a library»', 0.35]] }, chamel: { x: -2.6, as: 'kneel', nod: 0.4 } })
    place(b, 'crates', 2.3, 42, { on: 'act', z: -0.4, res: 6 })
    const land = b.ramp([['«talking raven»-5.1', 1, 5.9]])
    const sits = b.ramp([['«talking raven»+0.7', 1, 0.7]])
    b.set((c, t) => raven(c, t, { lands: land(t) }), 2.35, { w: 84, h: 44, below: 44, size: 1, on: 'act', z: 0.2, live: true, fps: 60, hand: 0, res: 7, flip: true, in: '«talking raven»-5.1', takes: 0.5, k: (s, t) => 1 - sits(t), move: (s, t) => { const far = 1 - land(t); return [3 * far, 1.78 + 1 * far ** 1.2 + 0.06 * Math.sin(t * BEAT * Math.PI) * far] } })
    b.set((c, t) => khraff(c, t), 2.22, { y: 1.22, w: 52, h: 38, below: 5, hand: 0, res: 14, on: 'act', z: 0.2, live: true, fps: 30, flip: true, k: (s, t) => sits(t) })
    // What it was all about
    b.set((c) => { c.fillStyle = '#110905'; c.rotate(-0.15); c.fillRect(-9, -13, 18, 22) }, 1.02, { y: 0.3, w: 40, h: 24, below: 20, size: 0.75, on: 'act', z: 0.7, in: '«stolen a library»-0.6' })
    vessel(b, 5.2, { size: 0.8, y: -0.1, in: '«Stranded on an»-0.4', takes: 2.4, dark: 0.7, move: (s, t) => [-Math.max(0, t - b.T('«Stranded on an»')) * 0.14, 0] })
    sea(b, { x: 6.6, half: 90, y: 0, in: '«Stranded on an»-0.6' })
  })
})
