import { spiritDragon } from './creatures'
import { blossom, hairMap, thing, vine } from './things'
import { tree } from './art'
import { PER_UNIT } from './drawn'
import { tattoos } from './beasts'
import { hash } from './hash'
import { cliffs, columns, hollow, khemrath as city, lockedDoor, place, ruins, shelves } from './sets'
import { follows } from './story'

// Where something in the drawing of Khemrath is, in metres
const M = 0.0098 // to a pixel
const at = (px, py) => [(px - 768) * M, (1024 - py) * M - 0.1]
// Along the arm of one of them, onto the shoulder of the other
const ARM = [[600, 352], [640, 363], [655, 373], [676, 387], [700, 396], [728, 408], [760, 413], [800, 418], [850, 415]]
const onArm = (px) => { const i = Math.min(ARM.length - 2, Math.max(0, ARM.findIndex(([x]) => x > px) - 1)); const [[a, p], [c, q]] = [ARM[i], ARM[i + 1]]; return p + (q - p) * Math.min(1, Math.max(0, (px - a) / (c - a))) }
const HEROES = ['odd_later', 'marigold', 'samuel', 'chamel']
// The hanging gardens, a wide wall with ledges. At the very top the condemned sit in their cages, and vines grow
// out of them and hang down, as wide as can be seen. Vines are on the ordinary page, what blooms on them in red.
// open: how far the blossoms are. fresh: the same for the one in the middle, who has only just begun, and
// grown: how far down the vines from there have come, in units
const TOP = -184
const CAGES = [-116, -58, 0, 58, 116]
// The egg on its chain, and the one on three, by turns, from a crooked post
const gibbet = (c, n) => {
  c.strokeStyle = c.fillStyle = '#110905'
  c.lineCap = 'round'
  const line = (wide, ...path) => { c.lineWidth = wide; c.beginPath(); c.moveTo(path[0], path[1]); for (let i = 2; i < path.length; i += 4) c.quadraticCurveTo(...path.slice(i, i + 4)); c.stroke() }
  const side = 1
  line(3.4, side * 26, 2, side * 27.5, -40, side * 25, -84)
  line(2.8, side * 29, -81, side * 12, -87, side * -5, -82)
  line(1.8, side * 26, -66, side * 20, -74, side * 13, -83)
  thing(c, n % 2 ? 'cage.2' : 'cage.5', 84)
}
const gardens = (b, open, fresh, grown) => {
  // How high they begin, how far down they hang, how many there are and how far apart
  const ROWS = [[TOP - 3, 70, 162, 29, 13], [-136, 40, 106, 15, 25]]
  const wall = { w: 390, h: 262, size: 1.05 }
  b.set((c) => { c.fillStyle = '#5d482f'; for (let i = 0; i < 4; i++) { const [wide, y] = [190 - i * 4, -i * 46]; c.beginPath(); c.moveTo(-wide, y); c.lineTo(-wide + 3, y - 44); c.lineTo(wide - 3, y - 44); c.lineTo(wide, y); c.fill() } }, 0.3, { ...wall, y: -0.1 })
  const all = ROWS.flatMap(([y, short, long, count, apart], row) => Array.from({ length: count }, (_, n) => {
    const seed = row * 31 + n
    return { seed, x: (n - (count - 1) / 2) * apart + 7 * (hash(seed + 3) - 0.5), y, l: short + (long - short) * hash(seed * 5 + 2) }
  })).filter(({ x }) => Math.abs(x) > 27) // nothing hangs there yet, from top to bottom
  // Out of their bodies, through the bars and over the edge
  CAGES.forEach((x, n) => (n === 2 ? [-22, -15, -8, -1, 6, 13, 21] : [-17, -6, 5, 16]).forEach((off, i) => all.push({ seed: 70 + n * 9 + i, x: x + off, y: TOP - 3, l: n === 2 ? [128, 168, 146, 174, 132, 162, 142][i] : 20, from: [x + off * 0.35, TOP - 24 - 14 * hash(n * 4 + i)], fresh: n === 2 })))
  // However long one is, it is small vines that grow out of each other, so that no leaf gets near the size of a
  // flower: a tuft at the ledge, and then mostly the thinnest, 3
  const SMALL = [0, 27, 34, 62] // how long each kind is then
  const sprigs = all.flatMap(({ seed, x, y, l, from, fresh: young }) => {
    const sprout = []
    if (from) {
      const [dx, dy] = [x - from[0], y - from[1]]
      sprout.push({ x: from[0], y: from[1], kind: 3, long: Math.hypot(dx, dy) * 1.2, lean: -Math.atan2(dx, dy), flip: dx < 0, down: 0, young })
    } else sprout.push({ x, y, kind: 2, long: SMALL[2] * (0.85 + 0.3 * hash(seed + 11)), flip: seed % 2 === 0, down: 0 })
    const before = from ? y - from[1] : 0
    for (let down = from ? 0 : 4, n = 0; down < l - 12; n++) {
      const kind = [3, 3, 1, 3, 3][(seed * 2 + n * 3) % 5]
      const size = Math.min(1.1, Math.max(0.7, (l - down) / SMALL[kind])) // the last one is no longer than what is left
      sprout.push({ x: x + 3 * (hash(seed * 7 + n) - 0.5), y: y + down, kind, long: SMALL[kind] * size, flip: (seed + n) % 2 === 1, down: before + down, young })
      down += SMALL[kind] * size * 0.9
    }
    return sprout
  })
  const leaves = (c, t) => {
    for (const { x, y, kind, long, flip, lean = 0, down, young } of sprigs) {
      const k = young ? Math.min(1, Math.max(0, (grown(t) - down) / long)) : 1
      if (k < 0.03) continue
      c.save(); c.translate(x, y); c.rotate(lean); c.scale(k, k); vine(c, long, kind, flip); c.restore()
    }
  }
  const flowers = (c, t) => {
    // Never on the bodies, only on what hangs outside the cages
    for (const { seed, x, y, l, from, fresh: young } of all.filter((one) => !one.from || one.fresh)) for (let n = 0, many = Math.max(1, Math.round(l / (young ? 34 : 48))); n < many; n++) {
      const kind = (seed * 3 + n * 2) % 7
      const down = Math.max(17, (l * (n + 0.3 + 0.5 * hash(seed + n * 5))) / many)
      // Not before the vine has come that far
      const k = young ? fresh(t) * Math.min(1, Math.max(0, (grown(t) - (y - from[1]) - down) / 22)) : open(t)
      c.save()
      c.translate(x + 8 * (hash(seed * 9 + n) - 0.5), y + down)
      blossom(c, 5 + 3.6 * hash(seed * 3 + n), Math.max(0, Math.min(1, k * 2.2 - hash(seed + n * 7) * 1.1)), (1.7 * hash(seed * 5 + n) - 0.85) * (kind === 6 ? 0.5 : 1), kind)
      c.restore()
    }
  }
  CAGES.forEach((x, n) => {
    const [px, py] = [0.3 + x * PER_UNIT * 1.05, (3 - TOP) * PER_UNIT * 1.05]
b.who(`citizens.${[1, 3, 2, 1, 3][n]}#cage${n}`, { x: px + [0.05, -0.08, 0.02, 0.1, -0.04][n], y: py + 1.27, z: -2.6, hangs: true, nod: 0.5, size: 0.88, alone: true, clean: false, face: n % 2 ? 1 : -1, tilt: () => [0.06, -0.05, 0.05, -0.07, 0.04][n] })
    b.set((c) => gibbet(c, n), px, { y: py - 0.05, w: 76, h: 94, size: 1.05, res: 5, hand: 0, on: 'act', z: -2.4 })
  })
  // Ink cannot be painted over, so the vines make way for the flowers in front of them
  b.set((c, t) => { leaves(c, t); c.globalCompositeOperation = 'destination-out'; for (const d of [-0.25, 0.25]) { c.save(); c.translate(d, d); flowers(c, t); c.restore() } }, 0.3, { ...wall, y: 0, on: 'act', z: -2.5, dark: 0.5, live: true, fps: 20 })
  b.set((c, t) => flowers(c, t), 0.3, { ...wall, y: 0, on: 'blaze', z: -2.5, live: true, fps: 20, dark: 2.2 })
}

export const build = follows('20-khemrath', ({ beat }) => {
  // Two halves, held together by giants
  beat('«A city split»', (b) => {
    city(b, { z: -0.8 })
    const [palm, temple] = [at(826, 505), at(760, 440)]
    b.shot(0, 4.7, 9.6).pan('«They walked out»-1', ...temple, 4.6, 5).pan('«the oldest temple»-2', ...palm, 2.5, 4.5)
    b.wind(0.4).water({ leave: 0.12 }).water({ leave: 0.12, fade: 4 }, '«They walked out»-1.6')
    // They go no faster than a stroll for somebody of that size, or the ink streams out behind them.
    // As small as people are up there: along the arm of the one, and into the palm of the other
    const long = b.T('«the oldest temple»') - b.T('«They walked out»') + 0.1
    HEROES.forEach((name, n) => {
      const [first, last] = [724 - n * 13, 838 - n * 14]
      const begin = b.T('«They walked out»') - 1.6 + n * 0.15
      const px = (t) => first + (last - first) * Math.min(1, Math.max(0, (t - begin) / long))
      b.who(`${name}#arm`, { x: at(first, 0)[0], y: (s) => at(0, onArm(px(s + b.from)))[1], z: -0.2, size: 0.14, face: 1, alone: true, clean: false, go: [[`«They walked out»-${(1.6 - n * 0.15).toFixed(2)}`, at(last, 0)[0], long, 'walk']], to: '«the oldest temple»-1' })
      const [x, y] = [[848, 534], [857, 533], [866, 530], [876, 528]][n]
      b.who(`${name}#palm`, { x: at(x, 0)[0], y: at(0, y)[1], z: -0.2, size: 0.14, face: -1, alone: true, clean: false, from: '«the oldest temple»-1' })
    })
  })
  // A charming old man
  const temple = (b) => {
    columns(b, [-4.2, -2.9, 3.1, 4.4])
    b.set((c) => { c.fillStyle = '#110905'; c.beginPath(); c.moveTo(-22, 0); c.lineTo(-15, -20); c.lineTo(-24, -28); c.lineTo(24, -28); c.lineTo(15, -20); c.lineTo(22, 0); c.fill() }, 0.4, { w: 60, h: 34, size: 1.1, on: 'act', z: -1.6 })
    b.fire(0.4, 0.95, 0.5, 0.9).light(0.4, 1.4, 1.3, 0.3)
  }
  beat('«charming old man»-1.6', (b) => {
    temple(b)
    b.shot(0.6, 1.5, 4).pan('«Wise distinguished»', 1.4, 1.5, 2.6).pan('«I suggested they»', 0.8, 1.6, 4.4).pan('«the storyteller»-0.6', -0.2, 2.2, 5).pan('«his skill with»', 0.8, 1.6, 3.8)
    b.mood({ dim: 0.14 }).mood({ dim: 0.3 }, '«the storyteller»-0.4', '«his skill with»')
    b.who('idris', { x: 1.6, face: -1, hands: () => ({}), nod: [['«Wise distinguished»', -0.12]], do: [[1.6, 'talk', { speed: 0.5 }], ['«Wise distinguished»', 'stand'], ['«I suggested they»', 'talk', { speed: 0.5 }], ['«about the temples»', 'stand']], turns: [['«I suggested they»+1', 1], ['«his skill with»', -1]] })
    b.who('flame_keeper', { x: 3.2, face: -1, from: '«I suggested they»-1', do: [['«about the temples»', 'talk'], ['«his skill with»-0.6', 'stand']] })
    b.party({ odd: -1, samuel: -1.9, marigold: { x: -0.5, gap: 0.8 }, chamel: -2.6 }, { later: true })
    // The one it was first raised for
    b.who('quenlin', { x: -0.4, face: -1, size: 2.1, playing: [['«the storyteller»-1']], z: -3.2, back: 0.6, clean: false, from: '«the storyteller»-0.4', enter: 2.4, to: '«his skill with»', leave: 1.8 })
  })
  // The Blooming
  beat('«brought the blooming»-1.4', (b) => {
    const open = b.ramp([['«famous blood»-0.6', 1, 6]])
    b.mood({ red: 1.22 }, 0, undefined, 0.1)
    // First what everybody comes to see, then up to where it grows from, and down again with what is growing
    const grown = b.ramp([['«the bodies of»', 34, 3.2], ['«I am not one»-0.8', 130, 4.5], ['«And the group»+2', 230, 8]])
    const fresh = b.ramp([['«And the group»', 0.4, 2.6], ['«They grow up»+0.4', 1, 7]])
    gardens(b, open, fresh, grown)
    b.shot(0, 1.9, 4.6).pan('«growing from the»', 0.2, 6.3, 4.6, 5.4).pan('«the bodies of»-0.6', 0.25, 6.75, 3.5, 3.6).pan('«And the group»-0.6', 0, 1.9, 4.6, 6.4).pan('«Someone did try»-1', -0.9, 1.7, 3.6)
    const looks = (after) => [['«growing from the»', -0.35], ['«Beauty grown from»+1', after]]
    b.party({ odd: { x: -1.3, nod: looks(-0.2) }, samuel: { x: -2.2, nod: [['«growing from the»', -0.35], ['«Someone did try»', 0.3]] }, marigold: { x: -1.7, nod: looks(-0.35) }, chamel: { x: -2.9, nod: looks(-0.2) } }, { later: true, walk: 1, takes: 3 })
  })
  // A large cave, and in it what has been dug out of an old home: its hearth, its arches, its shelves and its beams
  const dig = (b, { dark = 0.5, home = true } = {}) => {
    hollow(b, 53, { w: 330, h: 150, z: -12 })
    if (home) {
      ruins(b, [[-4.1, 5, 92], [3.9, 1, 96]], { z: -7, dark })
      ruins(b, [[0.5, 2, 84]], { z: -8, dark: dark * 0.85 })
      shelves(b, [-1.9], { high: 88, z: -8, dark: dark * 0.8, turn: () => 0.05 })
    }
    cliffs(b, [[5.6, 1, 40], [-5.6, 3, 30]], { dark: dark * 1.3, z: -5 })
  }
  // A key without a door
  beat('«Then came the dig»', (b) => {
    dig(b, { home: false })
    lockedDoor(b, 1.9)
    b.shot(0.5, 1.65, 4.4).pan('«began to lift»-0.4', 0, 1.35, 2.6).pan('«found its door»-3.6', 1, 1.6, 3.4)
    b.mood({ dim: 0.18 })
    const fly = b.ramp([['«found its door»-3', 1, 2.5]])
    b.who('samuel', { x: -0.3, face: 1, nod: [['«began to lift»', 0.35], ['«found its door»-2.8', 0]], bow: [['«hovering»', 0.12]], go: [['«found its door»+0.2', 0.5, 1.6]] })
    b.party({ odd: -1.7, marigold: -1.1, chamel: -2.4 }, { later: true })
    // Who showed them the way
    b.who('researcher', { x: 3.45, face: -1, nod: [['«found its door»-2', -0.1]] })
    b.set((c) => thing(c, 'key', 10), 0.12, { y: 1.42, w: 34, h: 14, below: 4, size: 0.62, res: 22, on: 'act', z: 0.8, in: '«began to lift»-0.4', out: '«found its door»-0.1', takes: 0.3, move: (s, t) => [1.78 * fly(t), 0.12 * Math.min(1, s / 6) + 0.12 * fly(t) + 0.02 * Math.sin(s * 2)] })
    b.light((s, t) => [0.12 + 1.7 * fly(t), 1.6 + 0.12 * fly(t)], 0, 0.3, 0.7, '«began to lift»-0.2')
    b.light(1.9, 1.72, 0.9, 0.9, '«found its door»-0.6', undefined, 0.5)
  })
  // His final confession
  beat('«Behind it lay»', (b) => {
    shelves(b, [-4.2, -2.4, 2.6, 4.4])
    b.mood({ back: 1.5, dim: 0.12 }).mood({ dim: 0.36 }, '«Every spell every»', undefined, 14)
    place(b, 'writingdesk', 0.9, 39, { res: 7, on: 'act', z: 0.45 })
    b.shot(0, 1.6, 4.4).pan('«final confession»-1', 0.3, 1.45, 3).pan('«takes the lives»-0.6', 0, 1.7, 4.4).pan('«Every spell every»', 0, 2, 5).pan('«Go on count»', -0.2, 1.4, 3)
    place(b, 'writ.0', 0.4, 17, { y: 1.16, res: 16, on: 'act', z: 0.7, in: '«final confession»-0.4', out: '«Every spell every»+1.6', takes: 1, turn: () => -0.14, dark: 0.85 })
    b.light(0.4, 1.5, 0.7, 0.4, '«final confession»-0.4', '«Every spell every»')
    b.party({ samuel: { x: -0.2, do: [['«final confession»-0.4', 'hold'], ['«Every spell every»+2', 'stand']], nod: [['«final confession»', 0.25], ['«Go on count»', 0.45]] }, odd: { x: 2.2, face: -1, nod: [['«that something is»', 0.4]] }, marigold: { x: -1.1, nod: [['«that something is»+0.6', 0.3]] }, chamel: { x: -2, nod: [['«that something is»+0.9', 0.35]] } }, { later: true })
    // Every little light to read by, and what each of them costs
    for (let i = 0; i < 6; i++) { b.light(-3.4 + i * 1.35, 3 + 0.35 * (i % 2), 0.2, 0.75, `«Every act of»+${(i * 0.2).toFixed(1)}`, `«little light to»+${(i * 1.7).toFixed(1)}`) }
    ;[-3.1, -1.5, 1.4, 3].forEach((x, i) => b.who(`blighted.${i % 3}#cost${i}`, { x, z: -1.2, back: 0.7, light: true, face: i % 2 ? 1 : -1, from: '«takes the lives»-1', do: [[`«takes the lives»+${(1 + i * 1.8).toFixed(1)}`, 'fall', { speed: 0.5 }]], to: '«Every spell every»+3', leave: 1.6, clean: false }))
  })
  // What it is for: the cost of every spell, and who pays it
  beat('«That is what the»-0.8', (b) => {
    b.shot(0, 3, 6.4).pan('«lets the Blightlands»-0.8', 0, 2.2, 5.6, 4).pan('«lovely teaching about»-0.6', 0, 1.5, 4.2, 4)
    b.mood({ dim: 0.22 }).mood({ dim: 0.4 }, '«lets the Blightlands»', undefined, 4)
    place(b, 'archspire', 0, 118, { y: 2, on: 'act', z: -3, dark: 0.85, res: 5, move: (s) => [0, 0.06 * Math.sin(s * 0.7)] })
    // It draws in the cost of every spell, from everywhere
    for (let n = 0; n < 10; n++) b.light((s) => { const u = (s * 0.16 + n * 0.37) % 1; const a = n * 2.4; return [6 * (1 - u) * Math.cos(a), 4 + 3 * (1 - u) * Math.sin(a) * 0.7] }, 0, 0.17, 0.75, `«gathers the cost»+${(n * 0.15 - 0.6).toFixed(2)}`.replace('+-', '-'))
    // And those who live there pay
    ;[-3.7, -2.7, 2.6, 3.6].forEach((x, i) => b.who(`blighted.${i % 3}#pays${i}`, { x, light: true, clean: false, face: x < 0 ? 1 : -1, from: `«lets the Blightlands»+${(i * 0.2).toFixed(1)}`, nod: [['«lets the Blightlands»+1.4', -0.3]], unravel: [`«lets the Blightlands»+${(1.9 + ((i * 2) % 5) * 0.35).toFixed(2)}`, 3.2, 0], to: `«lets the Blightlands»+${(5.3 + ((i * 2) % 5) * 0.35).toFixed(2)}`, leave: false }))
    // Large families
    b.crowd(['children.0', 'children.2', 'children.1', 'children.3'], [-1.55, -0.6, 0.45, 1.4], { from: '«lovely teaching about»', centre: 0 })
  }, { forms: 0.9 })
  // Back into a memory
  beat('«This truth dragged»', (b) => {
    b.shot(0, 1.3, 3.2).pan('«stormed out of»-0.6', 0.6, 1.5, 4)
    b.mood({ dim: 0.34 })
    b.who('little_odd', { x: -0.9, face: 1, back: 0.5, do: [['«back into a»+0.6', 'call']], to: '«stormed out of»-1.6', leave: 1.2 })
    b.who('odds_mother', { x: 0.8, face: -1, back: 0.5, do: [['«back into a»-0.4', 'hold'], ['«back into a»+0.9', 'fall', { speed: 0.6 }]], to: '«stormed out of»-1.6', leave: 1.2 })
    b.who('odd_later', { x: 0, face: 1, z: 0.6, from: '«stormed out of»-2', bow: [[-1, 0.5, 0.01], ['«stormed out of»-0.8', 0]], nod: [[-1, 0.4, 0.01], ['«stormed out of»-0.8', 0]], go: [['«stormed out of»-0.5', 5.4, 3.4]] })
  })
  beat('«Outside the»', (b) => {
    dig(b)
    b.shot(0.2, 1.4, 4).pan('«Then a great»-0.6', 0, 1.4, 3.2, 1.4).pan('«You remember the»', 0.8, 1.7, 4.4)
    b.mood({ dim: 0.26 })
    ;[[2.2, 1], [-2.2, -1]].forEach(([x, face], n) => { b.who(`mirgorun_bare.${[3, 2][n]}`, { x, y: 0.13, face, do: [[-9, 'dead']], light: true, clean: false }); b.smoke(x + 0.2, 0.2, { size: 0.7, k: 0.8 }) })
    const thorn = b.ramp([['«Then a great»+0.7', 1, 0.8]])
    b.who('odd_later', { x: -4.6, enter: false, go: [[0, -0.3, 3]], face: 1, shift: b.ramp([['«Then a great»+1.45', -0.6, 0.7]]), do: [[3.2, 'kneel'], ['«Then a great»-0.4', 'stand'], ['«Then a great»+1.45', 'hit', { speed: 0.5 }], ['«Then a great»+2.4', 'kneel']], bow: [['«Then a great»+1.4', -0.2, 0.3], ['«Then a great»+2.4', 0.2]] })
    // No longer than a hand
    b.set((c) => { c.fillStyle = '#110905'; c.beginPath(); c.moveTo(-3.1, 0.35); c.quadraticCurveTo(0, -0.75, 2.9, -0.95); c.lineTo(3.1, 0.55); c.quadraticCurveTo(1.6, 0.4, 0.9, 0.55); c.lineTo(0.1, 1.5); c.lineTo(-0.1, 0.45); c.quadraticCurveTo(-1.6, 0.25, -3.1, 0.35); c.fill() }, 3.6, { y: 1.18, w: 9, h: 4, below: 4, hand: 0, res: 40, on: 'act', z: 0.7, in: '«Then a great»+0.7', takes: 0.1, move: (s, t) => [-3.75 * thorn(t), 0.05 * Math.sin(Math.PI * thorn(t))], out: '«Then a great»+1.5' })
    b.hit('«Then a great»+1.5', -0.5, 1.2, 13)
    b.who('anthracia', { x: 5, enter: false, from: '«You remember the»-0.6', go: [['«You remember the»-0.4', 2.1, 2.8]], face: -1, turns: [] })
  })
  // The rest of the Pact
  const ledge = (b) => { dig(b, { dark: 0.4 }); b.mood({ dim: 0.24 }) }
  const PACT = { anthracia: 2.5, erasmus: 1.55, qar: 3.35, avalla: 4.3, cloak: 0.55 }
  const pact = (b, own = {}, all = {}) => Object.entries(PACT).forEach(([name, x], n) => b.who(name, { x, face: -1, z: -0.25 * (n % 3), armed: true, ...all, ...own[name] }))
  beat('«Anthracia had found»', (b) => {
    ledge(b)
    b.shot(1.1, 1.8, 5).pan('«two maps»-1', 1.8, 2.2, 4.6).pan('«carried maps»-1', 1.8, 2.2, 4.6).pan('«Things looked»', 0.7, 1.9, 5.3)
    pact(b)
    ;[0, 1].forEach((i) => b.set((c) => hairMap(c, 50, -1.4 + 0.2 * i), 0.8 + i * 1.8, { y: 3.1, w: 90, h: 50, below: 50, size: 0.66, on: 'act', z: 0.4, in: '«exactly how her»+2.4', out: '«Things looked»' }))
    b.party({ odd: { x: -0.8, as: 'kneel', do: [['«Things looked»', 'guard']] }, samuel: -1.7, marigold: -1.3, chamel: -2.5 }, { later: true, armed: ['«Things looked»'] })
  })
  beat('«stole the voices»-1.4', (b) => {
    ledge(b)
    b.shot(-0.4, 1.7, 4.8).pan('«made every spell»-1', 0.7, 1.9, 5.3).pan('«drank deep from»-0.8', 1.7, 1.6, 3.6).pan('«poured out poison»', 0, 1.7, 5).pan('«it was not enough»-0.4', 0, 1.6, 3.8)
    b.mood({ dim: 0.4 }, '«poured out poison»')
    // Qar is called the Master of Jackals for his tattoos. They leave his skin, take the voices
    // of the two, and carry them back to him
    const [goes, comes] = [b.ramp([['«stole the voices»-1.2', 1, 1.8]]), b.ramp([['«stole the voices»+0.7', 1, 2.6]])]
    const chest = [PACT.qar - 0.1, 1.42]
    const throats = [[-1.38, 0.86], [-2.92, 1.5]]
    const flat = ([x, y]) => [x * 31, -y * 31]
    throats.forEach((throat, n) => {
      b.set((c, t) => { tattoos(c, t, { from: flat(chest), to: flat(throat), u: goes(t), high: 36 + 18 * n, count: 3, seed: n, jackal: n ? 3 : 1, large: 52 }); tattoos(c, t, { from: flat(throat), to: flat(chest), u: comes(t), high: 36 + 18 * n, count: 3, seed: n + 9, jackal: n ? 3 : 1, large: 52 }) }, 0, { w: 320, h: 170, below: 6, hand: 0, res: 5, on: 'act', z: 0.5 + n * 0.1, live: true, fps: 60, out: '«stole the voices»+3.4', takes: 0.2 })
      // What they take with them
      b.light((s, t) => { const v = comes(t); return [throat[0] + (chest[0] - throat[0]) * v, throat[1] + (chest[1] - throat[1]) * v + (1.16 + 0.58 * n) * Math.sin(Math.PI * v)] }, 0, 0.2, 0.85, '«stole the voices»+0.4', '«stole the voices»+3.2')
    })
    pact(b, {
      avalla: { do: [['«made every spell»-0.6', 'cast']] }, erasmus: { go: [['«went after»-0.4', 0.95, 1]], do: [['«went after»+1.2', 'heavy'], ['«drank deep from»', 'guard']] }, cloak: { go: [['«went after»-0.6', -0.1, 1]], do: [['«went after»+0.6', 'slash'], ['«drank deep from»', 'guard']] },
      anthracia: { do: [['«drank deep from»-0.4', 'drink'], ['«poured out poison»-0.4', 'cast']], nod: [['«drank deep from»', -0.3], ['«poured out poison»-0.4', 0]] },
    })
    b.party({
      odd: { x: -1, go: [['«went after»-0.4', -0.7, 0.9]], do: [['«went after»+0.8', 'block'], ['«drank deep from»', 'guard'], ['«it was not enough»-0.6', 'cast']], to: '«a tree of»+0.4', leave: 1.2 }, samuel: { x: -2.35, do: [['«made every spell»', 'cast'], ['«poured out poison»+1', 'crouch']] },
      marigold: { x: -1.65, nod: [['«stole the voices»', -0.25], ['«poured out poison»', 0.4]] }, chamel: { x: -3, nod: [['«stole the voices»', -0.25]], do: [['«stole the voices»+0.4', 'stand'], ['«poured out poison»+1.2', 'kneel']] },
    }, { later: true, armed: true, as: 'guard', alone: true })
    b.smoke(0.6, 0.2, { size: 1.6, begin: '«poured out poison»', k: 1 }).smoke(-1, 0.2, { size: 1.6, begin: '«poured out poison»+0.8', k: 1 })
    b.set((c) => tree(c, 96, 77, { gnarl: 1 }), -0.7, { w: 170, h: 126, hand: 0, on: 'act', z: 0, dark: 0.9, in: '«a tree of»-0.6', takes: 1.8 })
  }, { forms: 0.8 })
  // This is where the story ends, some might think
  const stone = (b, how = {}) => b.set((c) => tree(c, 96, 77, { gnarl: 1 }), -0.7, { w: 170, h: 126, hand: 0, on: 'act', z: 0, dark: 0.9, ...how })
  beat('«This is where»', (b) => {
    ledge(b)
    b.shot(-0.6, 1.6, 3.8).pan('«Such a pity»', -1, 1.2, 2.9)
    b.mood({ dim: 0.42 })
    stone(b)
    b.party({ marigold: { x: -1.7, nod: 0.45, do: [['«swallowed»-0.6', 'drink']] }, samuel: { x: -2.5, as: 'crouch', nod: 0.4 }, chamel: { x: -3.2, as: 'kneel', nod: 0.5 } }, { later: true, alone: true })
  }, { forms: 0.8 })
  // It answered to her
  beat('«came a dragon»-0.6', (b) => {
    ledge(b)
    b.shot(-0.4, 2.4, 5.8).pan('«it answered»', -0.2, 2.6, 6.2).pan('«It killed»-0.4', 1, 2.4, 5.8, 1.6)
    b.dark(0, '«pact running»', -1.6, 1.4, 1.2)
    // The map with his hair in the needle, dropped as they ran
    const drops = b.ramp([['«left Odds map»-0.6', 1, 1.6]])
    b.set((c) => hairMap(c, 50, -1.2), 1.95, { y: 2.2, w: 90, h: 50, below: 50, size: 0.46, on: 'act', z: 0.6, in: '«left Odds map»-0.9', takes: 0.5, move: (s, t) => [0.35 * Math.sin(5 * drops(t)), -1.78 * drops(t)], turn: (s, t) => 0.5 * Math.sin(6 * drops(t)) * (1 - drops(t)) })
    b.light(1.95, 0.5, 0.6, 0.45, '«left Odds map»+0.6')
    const strike = b.ramp([['«It killed»', 1, 1.2], ['«It killed»+2.4', 0, 1.8]])
    b.set((c, t) => spiritDragon(c, t), -0.7, { y: 3.55, w: 290, h: 100, below: 84, hand: 0, on: 'act', z: -0.6, live: true, solid: true, dark: 0.95, in: 0.2, takes: 2.2, move: (s, t) => [2.2 * strike(t), -1.25 * strike(t) + 0.1 * Math.sin(s * 1.1)] })
    stone(b)
    b.party({ marigold: { x: -1.7, do: [[1, 'cast']], nod: -0.2 }, samuel: { x: -2.6, nod: -0.2 }, chamel: { x: -3.3, nod: -0.2 } }, { later: true, alone: true })
    // As soon as he has fallen they are gone, one after the other, into nothing but ink
    const gone = (n, more = 0) => `«It killed»+${(2 + n * 0.28 + more).toFixed(2)}`
    const others = Object.keys(PACT).filter((name) => name !== 'qar')
    pact(b, Object.fromEntries(Object.keys(PACT).map((name, n) => [name, name === 'qar' ? { do: [['«It killed»+1', 'fall']] } : { to: gone(others.indexOf(name), 0.35), leave: 0.4 }])))
    // They go up in swirls of ink, each of them where they stand
    others.forEach((name, n) => [[0, 1.35, 0.055, -2.6], [0.2, 0.95, 0.045, -1.8], [-0.2, 0.7, 0.045, 1.6]].forEach(([dx, y, size, force], i) => b.drop(gone(n, 0.05 * i), PACT[name] + dx, y, size, force, 0.8)))
  }, { forms: 0.7 })
  // The same power for the poison and the cure
  beat('«came to their aid»-1.4', (b) => {
    ledge(b)
    b.shot(-0.4, 1.6, 4).pan('«Samuel examined»-0.6', 2, 1.4, 3.6).pan('«They leapt across»', 2, 1.5, 3)
    b.mood({ red: 1.22 }, 0, undefined, 0.1)
    b.water({ cool: 6 })
    stone(b, { out: '«back from stone»-0.4', takes: 1.8 })
    b.who('qar', { x: 3.1, do: [[-9, 'dead']], face: -1, clean: false })
    b.who('flame_keeper', { x: 0.4, face: -1, from: '«came to their aid»-0.6', enter: 1.8, do: [['«the power of»', 'cast'], ['«Samuel examined»', 'stand']] })
    b.set((c, t) => { const k = Math.min(1, Math.max(0, (t - b.T('«the power of»')) / 2)); for (let i = 0; i < 9; i++) { const a = i * 0.7 + t * 0.3; c.save(); c.translate(Math.cos(a) * 32, -40 + 26 * Math.sin(a * 1.4)); blossom(c, 4.6, k, a, i % 6); c.restore() } }, -0.7, { w: 110, h: 90, on: 'blaze', z: 0.5, live: true, fps: 30, in: '«the power of»', out: '«Samuel examined»-1', dark: 2.2 })
    b.who('odd_later', { x: -0.7, face: 1, from: '«back from stone»-0.6', enter: 1.8, nod: [[-1, 0.4, 0.01], ['«back from stone»+1.6', 0]] })
    b.party({ marigold: { x: -1.6, gap: 0.8 }, chamel: -3.1, samuel: { x: 1.5, face: -1, go: [['«Samuel examined»-1.2', 2.25, 1.6]], do: [['«Samuel examined»+0.6', 'tend'], ['«They leapt across»-0.7', 'stand'], ['«They leapt across»+0.7', 'hit'], ['«They leapt across»+1.9', 'stand']], nod: [['«little something to»', 0.35]] } }, { later: true })
    // The tattoos would rather not be without somebody to be on
    const leap = b.ramp([['«They leapt across»-0.3', 1, 1.5]])
    b.set((c, t) => tattoos(c, t, { from: [3.9 * 31, -0.25 * 31], to: [2.3 * 31, -1.35 * 31], u: leap(t), high: 30, count: 6, long: 0.45, seed: 4, jackal: 1, large: 40 }), 0, { w: 280, h: 130, below: 6, hand: 0, res: 9, on: 'act', z: 0.6, live: true, fps: 60, out: '«They leapt across»+1.6', takes: 0.2 })
    b.light(2.3, 1.3, 0.5, 0.5, '«They leapt across»+0.5', '«They leapt across»+2.4', 0.5)
  })
  // Much to discuss
  beat('«rested a few»-0.8', (b) => {
    // It fades for as long as they talk of the Archspire
    const other = b.ramp([['«wants the archspire»-1', 1, 1.6], ['«The others»-0.4', 0, 1.6]])
    city(b, { size: 0.5, y: -0.15, z: -6, dark: 0.75, k: (s, t) => 1 - 0.8 * other(t) })
    // A bowl of fire on the roof they have to themselves
    b.set((c) => { c.fillStyle = '#110905'; c.beginPath(); c.moveTo(-13, -21); c.lineTo(13, -21); c.quadraticCurveTo(11, -13, 3, -11.6); c.lineTo(2.4, -4); c.lineTo(8, 0); c.lineTo(-8, 0); c.lineTo(-2.4, -4); c.lineTo(-3, -11.6); c.quadraticCurveTo(-11, -13, -13, -21); c.fill() }, 0, { w: 32, h: 26, res: 6, on: 'act', z: -0.6 })
    b.shot(0, 1.4, 4).pan('«wants the archspire»-0.6', 0.6, 1.5, 3.4).pan('«Marigold does not»-0.4', -0.5, 1.3, 3).pan('«The others»', 0, 1.5, 4.2).pan('«I wont tell»-0.4', 0, 1.8, 4.8)
    b.mood({ night: 0.55, dim: 0.1 }).moon(0.05, 3.02, 0.24)
    b.fire(0, 0.62, 0.42, 0.7).light(0, 1, 1.4, 0.34)
    place(b, 'archspire', 0.75, 54, { y: 1.35, z: -5, dark: 1.25, move: (s) => [0, 0.05 * Math.sin(s * 0.8)], in: '«wants the archspire»-0.8', out: '«The others»' })
    b.party({ odd: { x: 1.4, face: -1, do: [['«wants the archspire»-0.6', 'talk', { speed: 0.9 }], ['«Marigold does not»-0.4', 'fold']] }, samuel: { x: -2.45, as: 'kneel', nod: 0.3 }, marigold: { x: -1.05, do: [['«Marigold does not»-0.2', 'no']], gap: 0.7 }, chamel: { x: 2.4, face: -1, nod: 0.15 } }, { later: true })
  })
  // Such a small sound
  beat('«wanting different things»-1.6', (b) => {
    b.shot(0, 1.6, 4.2).pan('«such a small»-0.6', 0, 0.8, 2.6).pan('«with that between»-0.6', 0, 1.8, 5)
    b.mood({ dim: 0.26 })
    const wide = b.ramp([['«such a small»', 0.35, 2], ['«when a crack»', 1, 3], ['«when the cracks»', 1, 3]])
    b.set((c, t) => { const k = wide(t); if (k <= 0) return; c.fillStyle = '#110905'; c.beginPath(); const p = Array.from({ length: 13 }, (_, i) => [(hash(i) - 0.5) * 9, -77 + i * 6.4]); const n = Math.ceil(13 * Math.min(1, k * 1.8)); for (let i = 13 - n; i < 13; i++) c.lineTo(p[i][0] - (0.5 + 5 * k * (i / 15)), p[i][1]); for (let i = 12; i >= 13 - n; i--) c.lineTo(p[i][0] + (0.5 + 5 * k * (i / 15)), p[i][1]); c.fill() }, 0.35, { y: 0, w: 60, h: 90, below: 16, on: 'act', z: 0.9, live: true, size: 1 })
    const away = (x) => ({ go: [['«with that between»', x, 4]] })
    b.party({ odd: { x: 1.1, face: 1, ...away(2.4) }, samuel: { x: -1.8, face: -1, turns: [['«with that between»-0.4', 1]] }, marigold: { x: -1.15, face: -1, gap: 0.62, turns: [['«with that between»-0.4', 1]] }, chamel: { x: 2.1, face: 1, ...away(3.3) } }, { later: true, nod: 0.12 })
  })
})
