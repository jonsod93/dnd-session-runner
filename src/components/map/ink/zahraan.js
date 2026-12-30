import { glassTomb } from '../scenes/places'
import { gateway, stones } from './art'
import { shard } from './props'
import { columns, hollow, ring, sands, secondSun, stands } from './sets'
import { rhazimTurned, soup } from './creatures'
import { follows } from './story'
import { lightbender as beast, ygzereth } from './traced'

const lightbender = (b, x, how = {}, pose = () => ({})) => b.set((c, t) => beast(c, t, pose(t)), x, { w: 170, h: 142, hand: 0, glows: true, res: 4, size: 0.88, on: 'act', z: -0.5, live: true, flip: true, ...how })
const hand = (c) => {
  c.fillStyle = c.strokeStyle = '#110905'
  c.lineCap = 'round'
  c.beginPath(); c.moveTo(-15, 0); c.lineTo(-14, -6.4); c.quadraticCurveTo(-7, -9.6, 1, -8.6); c.quadraticCurveTo(5, -6, 4, -1); c.lineTo(-2, 0.6); c.fill()
  // Fingers half open, as they came to rest
  for (const [x, y, a, b, u, v, w] of [[0, -7.4, 7, -13, 13, -12.4, 2.7], [1.6, -5.4, 10, -10, 16.4, -7.6, 2.8], [2, -3.2, 10, -5.6, 16, -3, 2.7], [1, -1.2, 7, -1.8, 12.6, 0.4, 2.4], [-6, -7.6, -4, -14, 1.4, -17, 2.8]]) { c.lineWidth = w; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(a, b, u, v); c.stroke() }
}

// Soup, with everything he owns
const SOUP = { w: 42, h: 46, below: 3, hand: 0, res: 16, on: 'act', z: 0.2, live: true, fps: 40 }
export const build = follows('12-zahraan', ({ beat }) => {
  // Armies, still trapped inside the glass
  beat('«Past fields of»', (b) => {
    sands(b, 4, { h: 40 })
    secondSun(b, 0.4, { in: '«the city beneath»-1.4', takes: 2.6, size: 0.86 })
    b.shot(-0.4, 1.5, 4.4).pan('«the city beneath»-1', 0.4, 3.75, 8.6, 2.4).pan('«she collapsed at»-1', 0.6, 1.2, 3.2, 3)
    b.mood({ warm: 0.6 })
    b.light(-2.4, 4.2, 0.9, 0.7, 0.4).light(0.4, 5.83, 1.7, 0.62, '«second sun»-0.8')
    ;[[-3.4, 84, 0], [-2.1, 70, 1], [3.3, 92, 2], [4.6, 76, 3]].forEach(([x, h, n]) => {
      b.who(`soldier#g${n}`, { x, light: true, face: n % 2 ? 1 : -1, armed: true, as: n % 2 ? 'guard' : 'block', back: 0.55, z: -1, from: 0 })
      b.set((c) => glassTomb(c, h, n + 1), x, { w: 100, h: 130, size: 1, on: 'act', z: -0.6, dark: 0.55 })
    })
    b.party({
      odd: { x: 0, do: [['«she collapsed at»+1.4', 'kneel']], turns: [['«she collapsed at»+0.6', 1]] }, samuel: -1.6, marigold: { x: 0.9, do: [['«she collapsed at»', 'fall']], nod: [['«Marigold saw little»', 0.3]] }, chamel: -2.4,
    }, { walk: 1, takes: 6 })
  })
  // A lovely way to say hello
  beat('«The prince they»', (b) => {
    ring(b)
    b.shot(0.6, 1.6, 4.4).pan('«so he played with»-0.6', 0.4, 1.7, 4.8)
    b.mood({ warm: 0.5 })
    b.who('prince', { x: 1.8, face: -1, turns: [[0.8, 1], ['«so he played with»-1', -1]], go: [['«great beast»-0.4', 0.8, 1.2]], do: [['«so he played with»', 'guard'], ['«A lovely way»-2.2', 'strike'], ['«A lovely way»+0.6', 'guard']], strikes: [['«A lovely way»-2.2', 2]], armed: ['«so he played with»-0.6'] })
    b.party({ odd: { x: -0.4, go: [['«great beast»+1', -0.7, 1]], do: [['«so he played with»+0.4', 'guard'], ['«A lovely way»-1.6', 'block']] }, samuel: { x: -1.8, do: [['«so he played with»+0.8', 'guard']] }, chamel: { x: -2.7 }, marigold: { x: -2.2, y: 0 } }, { walk: 1, takes: 3, armed: ['«so he played with»+0.4'] })
    const leap = b.ramp([['«great beast»+1.4', 1, 1.6]])
    lightbender(b, 3.6, { in: '«great beast»-0.6', move: (s, t) => [-1.1 * leap(t), 0.7 * Math.sin(Math.PI * leap(t))] }, (t) => ({ gait: leap(t) * 6, leap: Math.sin(Math.PI * leap(t)) }))
    // Sand that would not stay put
    for (let i = 0; i < 3; i++) b.set((c, t) => { c.fillStyle = '#110905'; c.beginPath(); c.moveTo(-90, 8); c.quadraticCurveTo(0, -16 - 6 * Math.sin(t * 0.9 + i), 90, 8); c.fill() }, -2.4 + i * 2.4, { w: 190, h: 30, below: 12, on: 'act', z: 0.8 + i * 0.1, live: true, in: '«on sand that»-0.4', y: -0.1 })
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
    b.shot(0, 1.7, 4.6).pan('«part way to»-1', 0.6, 1.5, 3.8).pan('«partway to»-1', 0.6, 1.5, 3.8).pan('«own spirit was»-1.6', 1.3, 2.1, 5.2).pan('«about it upstairs»-1.4', 1, 2.9, 6.4)
    b.set((c, t) => ygzereth(c, t, { heal: 0 }), 3, { hand: 0, glows: true, w: 270, h: 200, size: 0.76, on: 'act', z: -3, dark: 0.86, live: true, res: 3.4, in: '«own spirit was»-0.8', takes: 2 })
    ;[[-2.8, 0.7], [-1.6, 1], [3.8, 1.2]].forEach(([x, y], n) => { const it = shard(0.16 + 0.03 * n); b.thing(it, (s, o, t) => { o.position.set(x, y + 0.05 * Math.sin(t * 0.8 + n), -1); o.rotation.y = t * 0.3 + n }, { in: `«black shards»+${(n * 0.3).toFixed(1)}` }) })
    b.crowd(['priest'], [0.7, 1.6], { from: '«part way to»-1.4', face: -1, as: 'slump', bow: 0.3 })
    b.who('high_priest', { x: 1, y: 3.35, z: -4, size: 1, from: '«about it upstairs»-1', back: 0.5, face: -1, nod: 0.1 })
    b.party({ odd: { x: -0.6, do: [['«part way to»', 'guard']] }, samuel: -1.5, marigold: -1, chamel: -2.4 }, { walk: 1, takes: 3, armed: ['«part way to»'] })
  })
  beat('«tunnels beneath the»-1', (b) => {
    deep(b)
    b.shot(0.9, 2, 5.4).pan('«ended its agony»-1', 1, 2.1, 5.2).pan('«cleansed what»-0.4', 1.4, 2.1, 4.8)
    b.mood({ dim: 0.34 }).mood({ dim: 0 }, '«cleansed what»-0.4')
    b.who('friend', { x: 0.3, do: [[-9, 'dead']], face: -1, clean: false })
    // What had been smiling upstairs
    const claw = b.ramp([['«tunnels beneath the»+1.6', 1, 0.6], ['«tunnels beneath the»+2.6', 0, 1]])
    b.set((c, t) => rhazimTurned(c, t, { claw: claw(t) }), 2.8, { w: 190, h: 112, below: 6, hand: 0, res: 4, on: 'act', z: -1, live: true, fps: 30, in: '«tunnels beneath the»-0.8', takes: 1, out: '«did not save»-1' })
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
    columns(b, [-4.4, -2.9, 2.9, 4.4])
    b.mood({ back: 1.4, warm: 0.4 })
    stands(b, 0.2, { w: 200, cloth: true, z: 0.6 })
    b.set((c) => { c.fillStyle = '#110905'; for (const x of [-78, -40, 44, 84]) { c.beginPath(); c.ellipse(x, 0, 9, 3.6, 0, Math.PI, 0); c.fill(); c.fillRect(x + 13, -10, 1.6, 10); c.beginPath(); c.moveTo(x + 10, -16); c.lineTo(x + 17.6, -16); c.lineTo(x + 13.8, -8); c.fill() } }, 0.2, { y: 0.85, w: 200, h: 20, below: 4, on: 'act', z: 0.7 })
  }
  beat('«And so a dinner»', (b) => {
    hall(b)
    b.shot(0.2, 1.7, 4.4).pan('«blades at their»-0.4', 0, 1.6, 3.8, 1.6).pan('«pinned to the»-0.3', 0.4, 1.3, 2.8, 1.2)
    b.mood({ dim: 0.34 }, '«blades at their»-0.4')
    b.light(-1.7, 1.25, 0.4, 0.4).light(2.1, 1.25, 0.4, 0.4)
    b.who('prince', { x: 1.6, face: -1, do: [['«The prince spoke»-0.2', 'talk'], ['«blades at their»-0.8', 'stand']] })
    b.party({ odd: { x: -0.1, bow: [['«pinned to the»', 1.35, 0.4]], nod: [['«pinned to the»', -0.4, 0.4]], do: [['«pinned to the»', 'hold']] }, samuel: { x: -1.2, nod: [['«blades at their»', -0.2]] }, chamel: { x: -2.1, nod: [['«blades at their»', -0.2]] }, marigold: { x: 2.7, face: -1, y: 0, nod: [['«blades at their»', -0.2]] } }, { alone: true })
    b.crowd(['guard_look'], [-0.7, -1.8, -2.7, 3.3], { from: '«blades at their»-0.5', enter: 0.5, face: 1, as: 'hold', z: -0.8 })
  })
  beat('«a silver plate»-0.6', (b) => {
    hall(b)
    b.mood({ dim: 0.34 })
    b.shot(0.75, 1.15, 1.9).pan('«Odd had told»-0.5', 0.6, 1.5, 3).pan('«he tossed the»-0.5', 1.6, 1.5, 3.8, 1.6).pan('«close the wound»-1', 0.4, 1.6, 4.2)
    b.set((c) => { c.fillStyle = '#110905'; c.beginPath(); c.ellipse(0, 0, 17, 3.2, 0, 0, 7); c.fill() }, 0.75, { y: 0.94, w: 50, h: 8, below: 8, on: 'act', z: 0.9 })
    b.light(0.75, 1.2, 0.6, 0.4)
    const toss = b.ramp([['«he tossed the»', 1, 1.2]])
    b.set(hand, 0.75, { y: 1.02, w: 44, h: 22, below: 8, size: 0.62, on: 'act', z: 1, out: '«he tossed the»+1.1', takes: 0.2, move: (s, t) => [3.2 * toss(t), 1.5 * Math.sin(Math.PI * toss(t))], turn: (s, t) => -7 * toss(t) })
    const sees = b.ramp([['«he tossed the»-0.1', 1, 0.5], ['«he tossed the»+1.2', 0, 1.2]])
    lightbender(b, 4.6, {}, (t) => ({ perched: true, nod: sees(t) }))
    b.who('prince', { x: 1.6, face: -1, do: [['«Odd had told»+0.4', 'talk'], ['«he tossed the»-0.6', 'throw'], ['«he tossed the»+1.4', 'stand']], turns: [['«he tossed the»-0.3', 1], ['«close the wound»-1', -1]] })
    b.who('odd_later', { x: -0.1, face: 1, z: 0.1, bow: [[-1, 0.8], ['«close the wound»', 0.35, 2]], nod: 0.2, do: [[-9, 'stand']], alone: true })
    b.party({ samuel: { x: -1.2, nod: -0.1 }, chamel: { x: -2.1, nod: 0.3 }, marigold: { x: 2.55, face: -1, nod: 0.3 } }, { alone: true })
  }, { forms: 0.8 })
  // Off to ask the dead some questions
  beat('«very generous after»-1', (b) => {
    columns(b, [-4.2, -2.8, 4.4])
    b.shot(0, 1.8, 4.6).pan('«Four heroes and»-0.6', -0.4, 1.4, 3.4)
    b.set((c) => gateway(c, 72, 112, { thick: 11, seed: 3, pointed: true }), 1.5, { hand: 0, w: 100, h: 136, on: 'act', z: -1.5 })
    b.light(1.5, 1.4, 1, 0.9, '«swung open»-0.4')
    b.who('prince', { x: 3.4, face: -1, do: [['«small condition»', 'talk'], ['«So off they»-0.6', 'stand']] })
    const off = (n, x) => ({ x, go: [[`«So off they»+${(n * 0.3).toFixed(1)}`, x + 0.6, 1.4]], nod: [['«Four heroes and»', 0]] })
    b.party({ odd: { ...off(0, -0.2), nod: [['«Four heroes and»-0.2', 0.45]] }, samuel: off(1, -1.1), marigold: off(2, -0.7), chamel: off(3, -1.9) }, { later: true })
    b.light(0.4, 1.4, 3, 0.9, '«a flash of»-0.2', '«a flash of»+1.6', 0.5)
  })
})
