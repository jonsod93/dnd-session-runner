import { gateway, stones } from './art'
import { shard } from './props'
import { columns, hollow, place, ring, sands, secondSun, stands } from './sets'
import { oddsHand, rhazimTurned, soup } from './creatures'
import { follows } from './story'
import { lightbender as beast, ygzereth } from './traced'

const lightbender = (b, x, how = {}, pose = () => ({})) => b.set((c, t) => beast(c, t, pose(t)), x, { w: 170, h: 142, hand: 0, glows: true, res: 4, size: 0.88, on: 'act', z: -0.5, live: true, flip: true, ...how })
// Soup, with everything he owns
const SOUP = { w: 42, h: 46, below: 3, hand: 0, res: 16, on: 'act', z: 0.2, live: true, fps: 40 }
export const build = follows('12-zahraan', ({ beat }) => {
  // Armies, still trapped inside the glass
  beat('«Past fields of»', (b) => {
    sands(b, 4, { h: 40 })
    secondSun(b, 0.4, { in: '«the city beneath»-1.4', takes: 2.6, size: 0.86 })
    b.shot(-0.6, 1.9, 5.2).pan('«the city beneath»-1', 0.4, 3.75, 8.6, 2.4).pan('«she collapsed at»-1', 0.6, 1.2, 3.2, 3)
    b.mood({ warm: 0.6 })
    b.light(-2.4, 4.2, 0.9, 0.7, 0.4).light(0.4, 5.83, 1.7, 0.62, '«second sun»-0.8')
    // Those close by are as large as life, and there are more of them the further one looks
    ;[[-4.6, 112, 0], [6, 65, 1], [3.4, 115, 2], [8.4, 84, 3, true], [-7.9, 65, 4]].forEach(([x, h, n, flip]) => place(b, `glass.${n}`, x, h, { flip, y: -h * 0.0012, res: 6, on: 'act', z: -1.5, dark: 0.7 }))
    ;[[-9.5, 78, 2], [-7.2, 60, 3], [-4.9, 52, 4, true], [-2.9, 66, 0, true], [-0.9, 40, 1, true], [1.9, 44, 3], [4.5, 50, 1], [7.2, 66, 0], [9.6, 56, 4]].forEach(([x, h, n, flip]) => place(b, `glass.${n}`, x, h, { flip, res: 5, on: 'mid', z: -7, dark: 0.62 }))
    b.party({
      odd: { x: 0, do: [['«she collapsed at»+1.4', 'kneel']], turns: [['«she collapsed at»+0.6', 1]] }, samuel: -1.6, marigold: { x: 0.9, do: [['«she collapsed at»', 'fall']], nod: [['«Marigold saw little»', 0.3]] }, chamel: -2.4,
    }, { walk: 1, takes: 6 })
  })
  // A lovely way to say hello
  beat('«The prince they»', (b) => {
    ring(b)
    b.shot(0.3, 2.5, 6.6).pan(3, 0.6, 1.7, 4.6, 3.4).pan('«so he played with»-0.6', 0.4, 1.8, 4.9)
    b.mood({ warm: 0.5 })
    b.who('prince', { x: 1.8, face: -1, turns: [[0.8, 1], ['«so he played with»-1', -1]], go: [['«great beast»-0.4', 0.8, 1.2]], do: [['«so he played with»', 'guard'], ['«A lovely way»-2.2', 'strike'], ['«A lovely way»+0.6', 'guard']], strikes: [['«A lovely way»-2.2', 2]], armed: ['«so he played with»-0.6'] })
    b.party({ odd: { x: -0.4, go: [['«great beast»+1', -0.7, 1]], do: [['«so he played with»+0.4', 'guard'], ['«A lovely way»-1.6', 'block']] }, samuel: { x: -1.8, do: [['«so he played with»+0.8', 'guard']] }, chamel: { x: -2.7 }, marigold: { x: -2.2, y: 0 } }, { walk: 1, takes: 3, armed: ['«so he played with»+0.4'] })
    const leap = b.ramp([['«great beast»+1.4', 1, 1.6]])
    lightbender(b, 3.6, { in: '«great beast»-0.6', move: (s, t) => [-1.1 * leap(t), 0.7 * Math.sin(Math.PI * leap(t))] }, (t) => ({ gait: leap(t) * 6, leap: Math.sin(Math.PI * leap(t)) }))
    // Sand that would not stay put
    for (let i = 0; i < 3; i++) b.set((c, t) => { c.fillStyle = '#110905'; c.beginPath(); const [top, high] = [22 * Math.sin(t * 0.5 + i * 2), 12 + 7 * Math.sin(t * 0.9 + i * 1.7)]; c.moveTo(-74, 8); c.bezierCurveTo(-34, 6, top - 22, -high, top, -high); c.bezierCurveTo(top + 5, -high * 0.4, top + 20, 7, 74, 8); c.fill() }, -3 + i * 3.1, { w: 160, h: 30, below: 12, on: 'act', z: 0.8 + i * 0.1, live: true, in: '«on sand that»-0.4', y: -0.1 })
  })
  beat('«Then they talked»', (b) => {
    ring(b)
    b.shot(0.2, 1.6, 4.2).pan('«appearances are»-0.6', 0.9, 1.5, 3).pan('«a few words for»-0.8', 0.6, 1.5, 3.1).pan('«He certainly did»-0.4', 1, 1.6, 2.4)
    b.mood({ warm: 0.4 }).mood({ dim: 0.24 }, '«He certainly did»-0.6')
    b.who('prince', { x: 1.2, face: -1, do: [['«appearances are»-0.2', 'talk'], ['«a few words for»-0.6', 'stand']], nod: [['«He certainly did»', 0.14]] })
    lightbender(b, 3.3, {}, () => ({ perched: true }))
    b.party({ odd: { x: -0.7, go: [['«a few words for»-0.6', 0.35, 1.4]], do: [['«a few words for»+0.9', 'talk', { speed: 0.9 }], ['«Remember those»', 'stand']] }, samuel: { x: -1.4, do: [[0.6, 'talk'], ['«appearances are»-0.8', 'stand']] }, marigold: -1, chamel: -2.4 })
  })
  // Yes. Soup.
  beat('«the old friend talador»-0.4', (b) => {
    secondSun(b, 0.6)
    b.shot(0, 1.6, 4.4).pan('«new friend of»', 0.6, 1.1, 3).pan('«Yes soup»-0.3', 0.7, 0.8, 1.9, 1.6)
    b.who('friend', { x: 2.2, face: -1, back: 0.9, z: -1, to: '«still missing»+2.4', leave: 2 })
    b.party({ odd: -0.7, samuel: -1.6, marigold: { x: -0.1, gap: 0.8 }, chamel: -2.4 })
    const [comes, says] = [b.ramp([['«new friend of»-0.8', 1, 3]]), b.ramp([['«Yes soup»-1.4', 1, 0.5], ['«Yes soup»+0.2', 0, 0.6]])]
    b.set((c, t) => soup(c, t, { walk: comes(t) * 16, going: Math.min(1, 8 * comes(t) * (1 - comes(t))), speaks: says(t) }), 0.95, { ...SOUP, in: '«new friend of»-1', takes: 0.2, move: (s, t) => [3.4 * (1 - comes(t)), 0] })
  })
  // Rotting beneath their feet
  const deep = (b) => { hollow(b, 17, { w: 420, h: 190 }) }
  beat('«The trail led to»', (b) => {
    b.shot(0.4, 1.9, 4.8).pan('«and down they»-0.6', 0.6, 1.4, 4.2)
    columns(b, [0.6, 1.7, 2.8, 3.9])
    b.set((c) => { c.fillStyle = '#5d482f'; c.beginPath(); c.moveTo(-76, 0); c.lineTo(0, -44); c.lineTo(76, 0); c.lineTo(72, 7); c.lineTo(-72, 7); c.fill() }, 2.25, { y: 5, w: 170, h: 60, size: 1.05 })
    b.who('high_priest', { x: 2.8, face: -1 })
    b.party({ odd: { x: -0.6, do: [['«They had a plan»', 'talk'], ['«flawless in»', 'stand']] }, samuel: { x: -1.4, do: [['«flawless in»-0.4', 'nod']] }, marigold: { x: -1, }, chamel: -2.2 })
    const says = b.ramp([['«flawless in»', 1, 0.5]])
    b.set((c, t) => soup(c, t, { speaks: says(t) }), 0.4, SOUP)
  })
  beat('«Flowers gone wrong»', (b) => {
    deep(b)
    b.shot(0, 1.7, 4.6).pan('«partway to»-1', 0.8, 1.6, 4.2).pan('«own spirit was»-1.6', 0.9, 1.8, 4.6).pan('«about it upstairs»-2.6', 0.5, 2.5, 5.8)
    // What the shards make of those who pray to them
    const claw = b.ramp([['«partway to»+1.2', 1, 0.7], ['«partway to»+2.3', 0, 1.2]])
    b.set((c, t) => rhazimTurned(c, t, { claw: claw(t) }), 3.1, { w: 190, h: 112, below: 6, hand: 0, res: 4, on: 'act', z: -1, live: true, fps: 30, in: '«partway to»-0.2', takes: 1.4, out: '«own spirit was»+1.4' })
    ;[[-2.8, 0.7], [-1.6, 1], [3.8, 1.2]].forEach(([x, y], n) => { const it = shard(0.16 + 0.03 * n); b.thing(it, (s, o, t) => { o.position.set(x, y + 0.05 * Math.sin(t * 0.8 + n), -1); o.rotation.y = t * 0.3 + n }, { in: `«black shards»+${(n * 0.3).toFixed(1)}` }) })
    b.crowd(['priest', 'e6'], [0.9, 1.75], { from: '«black shards»+0.4', to: '«partway to»+0.9', leave: 1.4, face: -1, as: 'slump', bow: 0.3 })
    // Only his face, as large as the vault
    b.who('high_priest', { x: 1.3, y: -16.9, z: -4, size: 12, foot: [1.2, 1.5], clean: false, from: '«about it upstairs»-2.6', enter: 1.6, face: -1, nod: [[0, 0.02], ['«about it upstairs»', 0.1, 1.6]] })
    b.party({ odd: { x: -0.6, do: [['«partway to»+0.2', 'guard'], ['«own spirit was»+2', 'stand']] }, samuel: -1.5, marigold: -1, chamel: -2.4 }, { walk: 1, takes: 3, armed: ['«partway to»+0.2', '«own spirit was»+2'] })
  })
  beat('«tunnels beneath the»-1', (b) => {
    deep(b)
    b.shot(-0.3, 1.3, 3.8).pan('«did not save»-1.4', 0.9, 2, 5.4, 2).pan('«ended its agony»-1', 1, 2.1, 5.2).pan('«cleansed what»-0.4', 1.4, 2.1, 4.8)
    b.mood({ dim: 0.34 }).mood({ dim: 0 }, '«cleansed what»-0.4')
    b.who('friend', { x: 0.3, do: [[-9, 'dead']], face: -1, clean: false })
    const heal = b.ramp([['«cleansed what»-0.3', 1, 2.2]])
    b.set((c, t) => ygzereth(c, t, { heal: heal(t) }), 2.9, { hand: 0, glows: true, w: 270, h: 200, size: 0.76, on: 'act', z: -3, dark: 0.86, live: true, res: 3.4, in: '«did not save»-0.8', takes: 2 })
    b.party({ odd: { x: -0.6, nod: [[0.6, 0.35]], do: [['«ended its agony»-0.4', 'strike'], ['«cleansed what»-0.6', 'stand']], armed: ['«ended its agony»-1', '«cleansed what»-0.6'] }, samuel: { x: -1.5, nod: 0.3 }, marigold: { x: -1, go: [['«cleansed what»-1', 1.2, 2.2]], nod: [['«cleansed what»+1', -0.2]] }, chamel: { x: -2.3, nod: 0.3 } })
    b.light(2.6, 1.6, 2, 0.6, '«cleansed what»+0.4', undefined, 3)
  })
  // I do admire a beautiful story
  beat('«The city was»', (b) => {
    secondSun(b, 0.6)
    b.shot(0, 1.9, 4.6)
    b.set((c) => stones(c, [[-26, 1], [-22, -26], [22, -26], [26, 1]], { row: 6.4, seed: 9, tone: '#5d482f' }), 1, { hand: 0, w: 70, h: 40, size: 1.1, on: 'act', z: -1.5 })
    b.who('high_priest', { x: 1, y: 0.92, z: -1.5, face: -1, back: 0.3, raised: [[-1, 1]] })
    b.light(1, 2.4, 1.2, 0.4)
    b.crowd(['citizens.1', 't2', 'd5', 'citizens.0'], [-1.2, -0.3, 2.4, 3.2], { centre: 1, do: [['«A beautiful story»-0.6', 'kneel']], nod: 0.3 })
    b.party({ samuel: { x: -2.6 }, odd: -3.3 }, { back: 0 })
  })
  // Seven hands between them
  const hall = (b) => {
    columns(b, [-4.4, -2.9, 2.9, 4.4], { kind: 3 })
    b.mood({ back: 1.4, warm: 0.4 })
    stands(b, 0.2, { w: 200, laid: [true, false, true], z: 0.6 })
    ;[['goblet', -0.55, 8], ['cakes', 0.2, 15], ['goblet', -1.2, 8]].forEach(([name, x, high]) => place(b, name, x, high, { y: 0.84, on: 'act', z: 0.7, res: 12, flip: x < 0 }))
  }
  beat('«And so a dinner»', (b) => {
    hall(b)
    b.shot(0.2, 1.7, 4.4).pan('«blades at their»-0.4', 0, 1.6, 3.8, 1.6).pan('«pinned to the»-0.3', 0.4, 1.3, 2.8, 1.2)
    b.mood({ dim: 0.34 }, '«blades at their»-0.4')
    b.light(-1.7, 1.25, 0.4, 0.4).light(2.1, 1.25, 0.4, 0.4)
    b.who('prince', { x: 1.6, face: -1, do: [['«The prince spoke»-0.2', 'talk'], ['«blades at their»-0.8', 'stand']] })
    b.party({ odd: { x: -0.1, bow: [['«pinned to the»', 1.35, 0.4]], nod: [['«pinned to the»', -0.4, 0.4]], do: [['«pinned to the»', 'hold']] }, samuel: { x: -1.48, nod: [['«blades at their»', -0.2]] }, chamel: { x: -2.85, nod: [['«blades at their»', -0.2]] }, marigold: { x: 2.7, face: -1, y: 0, nod: [['«blades at their»', -0.2]] } }, { alone: true })
    b.crowd(['kihrm_bare.2', 'kihrm_bare.0', 'kihrm_bare.1', 'kihrm_bare.3'], [-0.92, -2.3, -3.4, 3.4], { back: 0.75, from: '«blades at their»-0.5', enter: 0.5, as: 'guard', armed: true, z: -0.8, each: (n) => ({ face: n === 3 ? -1 : 1 }) })
  })
  beat('«a silver plate»-0.6', (b) => {
    hall(b)
    b.mood({ dim: 0.34 })
    b.shot(0.72, 1.2, 1.5).pan('«Odd had told»-0.5', 0.6, 1.5, 3).pan('«he tossed the»-0.5', 1.6, 1.5, 3.8, 1.6).pan('«close the wound»-1', 0.4, 1.6, 4.2)
    b.set((c) => { c.fillStyle = '#110905'; c.beginPath(); c.ellipse(0, 0, 11, 1.5, 0, 0, 7); c.fill(); c.fillRect(-3.5, 0, 7, 3) }, 0.75, { y: 0.95, w: 50, h: 8, below: 8, on: 'act', z: 0.9 })
    b.light(0.75, 1.2, 0.6, 0.4)
    const toss = b.ramp([['«he tossed the»', 1, 1.2]])
    b.set(oddsHand, 0.75, { y: 0.985, w: 18, h: 10, below: 6, hand: 0, res: 34, on: 'act', z: 1, out: '«he tossed the»+1.1', takes: 0.2, move: (s, t) => [3.2 * toss(t), 1.5 * Math.sin(Math.PI * toss(t))], turn: (s, t) => -7 * toss(t) })
    const sees = b.ramp([['«he tossed the»-0.1', 1, 0.5], ['«he tossed the»+1.2', 0, 1.2]])
    lightbender(b, 4.6, {}, (t) => ({ perched: true, nod: sees(t) }))
    b.who('prince', { x: 1.6, face: -1, do: [['«Odd had told»+0.4', 'talk'], ['«he tossed the»-0.6', 'throw'], ['«he tossed the»+1.4', 'stand']], turns: [['«he tossed the»-0.3', 1], ['«close the wound»-1', -1]] })
    b.who('odd_later', { x: -0.1, face: 1, z: 0.1, bow: [[-1, 0.8], ['«close the wound»', 0.35, 2]], nod: 0.2, do: [[-9, 'stand']], alone: true })
    b.party({ samuel: { x: -1.2, nod: -0.1 }, chamel: { x: -2.1, nod: 0.3 }, marigold: { x: 2.55, face: -1, nod: 0.3 } }, { alone: true })
  }, { forms: 0.8 })
  // Off to ask the dead some questions
  beat('«very generous after»-1', (b) => {
    columns(b, [-4.2, -2.8, 4.4])
    b.shot(0, 1.8, 4.6).pan('«Four heroes and»-0.6', -0.8, 1.4, 3.4)
    b.set((c) => gateway(c, 72, 112, { thick: 11, seed: 3, pointed: true }), 1.5, { hand: 0, w: 100, h: 136, on: 'act', z: -1.5 })
    b.light(1.5, 1.4, 1, 0.9, '«swung open»-0.4')
    b.who('prince', { x: 3.4, face: -1, do: [['«small condition»', 'talk'], ['«So off they»-0.6', 'stand']] })
    const off = (n, x) => ({ x, go: [[`«So off they»+${(n * 0.3).toFixed(1)}`, x + 0.35, 1.2]], nod: [['«Four heroes and»', 0]] })
    b.party({ odd: { ...off(0, -0.85), nod: [['«Four heroes and»-0.2', 0.45]] }, samuel: off(1, -1.75), marigold: off(2, -1.35), chamel: off(3, -2.55) }, { later: true })
    b.light(0.4, 1.4, 3, 0.9, '«a flash of»-0.2', '«a flash of»+1.6', 0.5)
  })
})
