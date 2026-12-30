import { chamber, cliffs, greens, nooses, palms, sea, woods } from './sets'
import { follows } from './story'

const boat = (c) => { c.fillStyle = '#110905'; c.beginPath(); c.moveTo(-32, -13); c.quadraticCurveTo(-24, 3, 0, 3); c.quadraticCurveTo(24, 3, 34, -15); c.quadraticCurveTo(12, -6, -32, -13); c.fill() }
const stall = (c) => {
  c.fillStyle = '#110905'
  for (const [x, w, h] of [[-26, 34, 42], [26, 34, 38]]) { c.fillRect(x - w / 2, -4, w, 4); c.fillRect(x - w / 2 + 2, -h + 8, 2, h - 8); c.fillRect(x + w / 2 - 4, -h + 8, 2, h - 8); c.beginPath(); c.moveTo(x - w / 2 - 6, -h + 9); c.lineTo(x, -h - 6); c.lineTo(x + w / 2 + 6, -h + 9); c.fill(); for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(x - 10 + i * 5, -7, 2.4, 0, 7); c.fill() } }
  c.fillRect(-48, 0, 96, 5)
  for (const x of [-34, 34]) { c.beginPath(); c.moveTo(x, 4); c.lineTo(x * 0.3, 32); c.lineTo(x * 0.3 + 3, 32); c.lineTo(x + 4, 4); c.fill() }
}

export const build = follows('08-shadaras-cove', ({ beat }) => {
  // The jungle comes all the way down to the water
  beat('«Hot green»-1.6', (b) => {
    b.shot(0, 2.3, 5.8).pan('«Markets on platforms»-0.6', 0.8, 3, 5).pan('«merchants who swear»', 0.8, 1.8, 4.4)
    b.mood({ warm: 0.5 })
    greens(b, 4)
    woods(b, [[1.8, 82, 230, 0.4]], { dark: 1.5 })
    palms(b, [[-3.8, 118, 3], [4.6, 104, 8]])
    b.set(stall, 1.8, { y: 2.9, w: 120, h: 70, below: 40, size: 1.05, on: 'act', z: -2, dark: 0.85, in: '«Markets on platforms»-0.8' })
    b.crowd(['citizens.3', 'citizens.1', 'citizens.0'], [1, 2, 3.2], { face: -1, from: 1.6, each: (n) => (n ? {} : { do: [['«merchants who swear»', 'talk'], ['«merchants who swear»+4', 'stand']] }) })
    b.party({ odd: -0.4, samuel: -1.4, marigold: -0.8, chamel: -2.1 }, { walk: 1, takes: 5 })
    sea(b, { y: -0.25, x: -1 })
  })
  // A king who swings, a rope drawn tight
  beat('«a visit to the»-2', (b) => {
    chamber(b, 41)
    b.shot(0, 1.6, 3.9).pan('«childrens rhyme»', 0.8, 1.8, 4)
    b.mood({ dim: 0.3 }, '«childrens rhyme»')
    b.who('calitha', { x: 0.9, face: -1, do: [[0.8, 'talk'], ['«a king who»', 'stand']] })
    b.party({ odd: -0.8, samuel: { x: -1.7, nod: [['«childrens rhyme»', 0.1]] }, marigold: -1.2, chamel: -2.6 })
    nooses(b, [[2.4, 4.2, 62, 1]], { in: '«childrens rhyme»-0.4', on: 'act', dark: 0.9 })
    b.crowd(['children.0', 'children.1'], [1.9, 2.9], { from: '«childrens rhyme»-0.2', back: 0.3, z: -0.8, each: (n) => ({ do: [[0, 'dance', { start: n * 0.7, speed: 0.5 }]], face: n ? -1 : 1 }) })
  })
  // They do not simply open their doors
  beat('«of someone that old»', (b) => {
    b.shot(0.2, 2.2, 5.2).pan('«had followers in»-0.6', 0, 1.7, 4.2)
    b.mood({ night: 0.3, dim: 0.2, back: 1.5 })
    cliffs(b, [[0.6, 250, 175, 3]], { size: 1.2 })
    b.set((c) => { c.fillStyle = '#110905'; c.beginPath(); c.moveTo(-30, 0); c.lineTo(-30, -74); c.lineTo(0, -104); c.lineTo(30, -74); c.lineTo(30, 0); c.fill() }, 0.8, { w: 80, h: 110, size: 1.1, on: 'mid', z: -8, dark: 1.5 })
    b.crowd(['voice.0', 'voice.1', 'voice.2'], [-0.1, 0.9, 1.8], { from: 0.6, face: -1, to: '«had followers in»-1' })
    b.party({ odd: -1.6, samuel: -2.5, marigold: -2, chamel: -3.1 })
    nooses(b, [[-0.6, 4, 30, 2], [1.4, 4.2, 40, 3], [3.2, 4, 34, 4]], { in: '«had followers in»-0.8', dark: 2 })
    b.crowd(['cultist'], [0.4, 1.4, 2.4, 3.3], { from: '«had followers in»-0.6', face: -1, armed: true })
  })
  // She, of all people, would want to hear it
  beat('«So samuel sent»-2.6', (b) => {
    b.shot(0, 1.5, 3.9).pan('«gave everything for»-0.6', 1.2, 1.4, 3).pan('«Stay away»-1.6', 0.2, 1.5, 3.8).pan('«The truth is a»', -1, 1.3, 2.8)
    b.mood({ dim: 0.18 }).mood({ dim: 0.36 }, '«Stay away»')
    b.who('samuel', { x: -1.2, face: 1, do: [['«So samuel sent»', 'cast'], ['«want to hear it»+1', 'stand'], ['«gave everything for»+3', 'hold'], ['«Stay away»', 'stand']], nod: [['«Stay away»+0.6', 0.45, 2]] })
    b.light((s, t) => [-0.8 + 2.6 * Math.min(1, Math.max(0, (t - b.T('«So samuel sent»') - 0.6) / 3)), 1.5 + 0.7 * Math.sin(Math.PI * Math.min(1, Math.max(0, (t - b.T('«So samuel sent»') - 0.6) / 3)))], 0, 0.22, 0.9, '«So samuel sent»+0.4', '«So samuel sent»+4.4')
    b.who('widow', { x: 1.6, face: -1, from: '«want to hear it»-0.8', do: [['«gave everything for»', 'talk'], ['«Stay away»-1', 'stand']], turns: [['«Stay away»-0.2', 1]], to: '«Stay away»+4' })
    b.crowd(['children.0', 'children.1'], [2.5, 3], { from: '«want to hear it»', face: -1, turns: [['«Stay away»+0.4', 1]], to: '«Stay away»+4' })
  })
  // Not like this, he said
  beat('«Only the high mage»', (b) => {
    b.shot(0, 1.5, 3.6).pan('«Can he be trusted»', -0.4, 1.4, 3)
    b.mood({ dim: 0.24 })
    b.who('samuel', { x: -1, face: 1, do: [['«Can he be trusted»', 'fold']] })
    b.who('high_mage', { x: 1, face: -1, back: 0.55, from: 0.4, turns: [], nod: [['«might be listening»-0.6', 0.3], ['«might be listening»+1.4', 0]], do: [['«The only way to»', 'talk'], ['«Can he be trusted»-0.6', 'stand']], to: '«Can he be trusted»+3', leave: 2 })
    b.light(1, 1.2, 1.2, 0.35, 0.4, '«Can he be trusted»+3')
  })
  beat('«continue forward»-1', (b) => {
    b.shot(-0.4, 1.9, 4.8).pan('«the Emerald Jungle»-1.6', 1, 2.3, 5.4)
    b.mood({ warm: 0.3 })
    greens(b, 9, { x: 2.8 })
    b.party({ odd: 0.4, samuel: -0.6, marigold: 0, chamel: -1.4 }, { walk: 1, takes: 6 })
  })
  // A land out of balance
  beat('«The locals were»', (b) => {
    b.shot(0, 1.8, 4.8).pan('«Princess Kalila»', 0, 1.4, 3.2).pan('«A caravan had»', 0.2, 1.7, 4.8)
    b.mood({ dim: 0.24, back: 1.4 })
    greens(b, 6)
    // Something looks back
    ;[[-2.6, 1.7], [-1.2, 1.1], [1.6, 2], [3, 1.2]].forEach(([x, y], i) => { for (const e of [-0.07, 0.07]) b.light(x + e, y, 0.05, 0.9, `«The beasts were»+${(i * 0.3).toFixed(1)}`, '«Princess Kalila»-0.4', 0.4) })
    b.who('kalila', { x: 0, size: 1.3, face: 1, from: '«Princess Kalila»-0.7', to: '«A caravan had»-0.6', enter: 1.6, leave: 1.4, back: 0.3, z: -0.6, nod: [[0, -0.08]], clean: false })
    b.light(0, 1.5, 1.3, 0.35, '«Princess Kalila»-0.6', '«A caravan had»-0.8')
    ;[[-1.8, 0], [0.6, 1], [2.6, 2]].forEach(([x, n]) => b.set(boat, x, { w: 80, h: 30, size: 1.4, on: 'act', z: 0.5, in: `«A caravan had»+${(0.2 + n * 0.5).toFixed(1)}`, move: (s) => [s * 0.05, 0.03 * Math.sin(s * 1.1 + n)], turn: (s) => 0.05 * Math.sin(s * 0.9 + n) }))
    sea(b, { y: -0.12, rows: 3, front: 2, in: '«A caravan had»-0.4' })
  })
  // If he says stop, you stop
  beat('«They needed a guide»', (b) => {
    b.shot(0.2, 1.7, 4.2).pan('«the man who knew»-1', 0.8, 1.9, 4.8, 5)
    greens(b, 12)
    b.who('corben', { x: 1.4, face: -1, armed: true, do: [['«who explained his»', 'talk'], ['«you stop»-0.8', 'call'], ['«If he says run»', 'stand']], turns: [['«If he says run»-0.2', 1]], go: [['«into the green»-0.6', 6, 6.4]] })
    b.party({
      odd: { x: -0.2, go: [['«into the green»+0.4', 4.6, 6.6]] }, samuel: { x: -1.2, go: [['«into the green»+0.7', 3.6, 6.6]] }, marigold: { x: -0.7, go: [['«into the green»+0.9', 3, 6.4]] }, chamel: { x: -2, go: [['«into the green»+1.2', 2.2, 6.4]] },
    })
  })
})
