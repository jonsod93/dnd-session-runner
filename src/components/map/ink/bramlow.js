import { building, deadTree, phoenix, scytha } from './creatures'
import { aldric, chamel, chief, girl, marigold, mayor, odd, orc, overseer, samuel, villager } from './cast'
import { ease, lerp } from './figure'
import { hash } from './hash'
import { during, route } from './play'
import { retold } from './story'
import { leap, pillar, ring, rings, thing, wideAt } from './things'
import { ridge } from './art'
import { PER_UNIT, drawn } from './drawn'
import { cutOut, eyes, flame, grass, gem, logs, palisade, pediment, shard } from './props'

// Bramlow. Times are seconds into the recording 02-bramlow.

const FIRE = 8.6 // "Sadly, Bramlow was on fire"
const CAMP = 47.2
const HEARTH = 1.3 // where the fire in the camp burns: clear of the girl, who falls to the left of it
const NIGHT = 99.2
const SPRING = 104.4
const ERUPTS = 115.4
const AFTER = 150.6
const POOL = [0, -0.4, 1.8, 0.31] // the spring in the floor of the sanctuary: its middle, and half its width and height

const put = (group, object, x, y = 0, z = -9, size = 1) => { object.position.set(x, y, z); object.scale.setScalar(size); group.add(object); return object }

// A tree so many metres high
// One of the tents of the sheet, so many metres high
const pitched = (kind, high) => { const [name, h] = [`tent.${kind}`, high * 31]; return drawn((c) => thing(c, name, h), { w: wideAt(name, h) + 8, h: h + 4, below: 4, hand: 0, dark: 0.75 }).object }
const pillared = (kind) => drawn((c) => pillar(c, 3.3 * 31, kind), { w: 60, h: 108, below: 4, hand: 0, dark: 0.8 }).object
const grown = (seed, high) => { const h = high * 32; return drawn((c) => deadTree(c, h, [0, 2, 5, 6][seed % 4], { flip: seed % 3 === 0 }), { w: h * 2.4, h: h * 1.15, below: 10, hand: 0 }).object }

// [x, seed, size, and how it is built]
const TOWN = [
  [-6.4, 1, 0.55, { w: 3.2, roof: 3.2 }], [-4.2, 2, 0.5, { w: 4.4, h: 2, roof: 1.9, ruin: 0.8 }], [-2.1, 3, 0.62, { w: 2.5, h: 3.4, roof: 3.6 }], [0, 5, 0.5, { w: 4, h: 2.2, roof: 2.4 }],
  [2.1, 6, 0.56, { w: 2.9, h: 2.9, roof: 2.9, ruin: 0.7 }], [4.2, 4, 0.5, { w: 4.6, h: 1.9, roof: 2.2 }], [6.1, 7, 0.62, { w: 2.3, h: 3.8, roof: 4 }], [8.2, 9, 0.52, { w: 3.6, h: 2.3, roof: 2.6, ruin: 0.8 }], [10.3, 11, 0.55, {}],
]

function town(play) {
  play.place({
    from: 0, to: CAMP - 0.4, forms: 3.4, melts: 1.4,
    shot: [[0, -1.6, 2, 4.9], [4.5, -0.9, 1.98, 4.85], [8.8, 1.7, 2, 4.9], [12.6, 4.4, 2.3, 5.6], [18.4, 5.3, 2.3, 5.6], [23.6, 4.5, 1.9, 4.7], [30.5, 3.9, 1.68, 4.15], [34, 3.7, 1.75, 4.4], [39.5, 4.1, 1.9, 4.6], [43.2, 4.1, 2.5, 5.8], [CAMP, 4.1, 2.45, 5.7]],
    dress({ mid, far, fires }) {
      for (const [x, seed, size, built] of TOWN) {
        const [w, h] = [(built.w ?? 3.6) * 15.5, 46]
        const full = ((built.h ?? 2.5) + (built.roof ?? 2.6)) * size * 1.06
        const fits = full / (ridge(h, seed) * PER_UNIT)
        put(mid, drawn((c) => building(c, ridge(h, seed) * 1.14, [0, 1, 11, 6, 12, 2, 8, 3, 4, 5][seed % 10], { flip: seed % 2 === 1 }), { w: ridge(h, seed) * 2, h: ridge(h, seed) * 1.2, hand: 0, res: 2.2 + 1.6 * fits }).object, x, -0.1, -9, fits)
        const top = -0.1 + full * 0.74
        for (let i = 0; i < 2; i++) put(fires, flame(seed * 3 + i, 0.5 + hash(i + seed) * 0.35, 0.75 + hash(seed * 2 + i) * 0.7, 0.9), x + (i ? 0.02 : (seed % 2 ? -0.24 : 0.24) * w * PER_UNIT) * fits, i ? top : -0.1 + full * 0.55, -9)
      }
      put(far, grown(5, 5.6), -5.4, 0, -14)
      put(far, grown(9, 5), 9.4, 0, -14)
    },
  })
  // The first drops, and the ones that bring somebody
  play.drops.push([0.1, 1.1, -1.9, null, 0.05, 5.2], [0.5, 1.1, -3.7, null, 0.042, 4.8], [0.75, 1.1, 0.2, null, 0.046, 5], [1.15, 1.1, -2.6, null, 0.052, 5.4], [1.4, 1.1, -0.9, null, 0.056, 5.4], [1.6, 1.1, 1.4, null, 0.042, 4.8])
  play.drops.push([32.9, 1.1, 5.7, null, 0.045, 5.2])

  // The four on their way in. They stop when they see the fire.
  const walks = {
    odd: route([[2, -3.3], [FIRE + 0.6, 3.05], [27.6, 3.05], [28.5, 3.45], [30, 3.45], [31, 3.9], [33.4, 3.9], [35, 4.35], [60, 4.35]], { turns: [[33.4, 1]] }),
    samuel: route([[2, -4.6], [FIRE + 0.2, 1.7], [33.6, 1.7], [35.4, 3.1], [60, 3.1]], { z: -0.3 }),
    chamel: route([[2, -5.8], [FIRE - 0.1, 0.45], [34, 0.45], [35.8, 1.9]], { z: 0.15 }),
    marigold: route([[2, -6.8], [FIRE - 0.1, -0.5], [34, -0.5], [36.4, 1]], { z: 0.3 }),
  }
  play.person(odd, {
    path: walks.odd, from: 2, to: CAMP, enters: 1.4, leaves: 1.2, armed: [24.6, 33.6], strikes: [[28, 32]],
    doing: [[24.2, 25.9, 'Sword_Idle', { speed: 0.5, blend: 0.9 }], [25.9, 27.5, 'Sword_Block', { speed: 0.45, blend: 0.5 }], [27.5, 28.2, 'Sword_Idle', { speed: 0.5, blend: 0.6 }], [28.2, 29.1, 'Sword_Regular_A', { speed: 0.45, blend: 0.35 }], [29.1, 29.75, 'Sword_Regular_A_Rec', { speed: 0.55, blend: 0.2 }], [29.75, 32.2, 'Sword_Regular_C', { speed: 0.515, blend: 0.45 }], [32.2, 33.4, 'Sword_Idle', { speed: 0.4, blend: 1.2 }]],
  })
  play.person(samuel, { path: walks.samuel, from: 2, to: CAMP, enters: 1.4, leaves: 1.2, armed: [24.8, 34], doing: [[24.5, 33.6, 'Sword_Idle', { speed: 0.45, blend: 0.9 }], [36.4, 39.6, 'Idle_Talking_Loop', { speed: 0.8 }]], walk: 'Walk_Formal_Loop' })
  play.person(chamel, { path: walks.chamel, from: 2, to: CAMP, enters: 1.4, leaves: 1.2 }).playing = (t) => (t > 24.8 && t < 33.8 ? 1 : 0)
  play.person(marigold, { path: walks.marigold, from: 2, to: CAMP, enters: 1.4, leaves: 1.2 })

  // The raid. One stays to fight, the other two leave with the mayor and a woman.
  const [first, second, third] = [route([[12, 11.4], [15.6, 6.3], [25, 6.3], [26.2, 5.75], [28.8, 5.75], [29.7, 6.1], [31.1, 6.1], [32, 6.3]]), route([[13.4, 14.4], [16.6, 10], [18.2, 9], [24, 15.2]], { z: -0.6, turns: [[17.2, 1]] }), route([[12.7, 12.8], [16.4, 6.9], [17.6, 6.9], [23.8, 13.5]], { z: 0.4 })]
  play.person(orc, {
    path: first, from: 11.8, to: 34, enters: false, leaves: 2, armed: [11.8, 40], strikes: [[25.2, 27.6]], brush: [0.45, 0.88],
    doing: [[15.8, 25.3, 'Sword_Idle', { speed: 0.6, blend: 0.6 }], [25.3, 26.95, 'Sword_Regular_C', { speed: 0.42, blend: 0.6 }], [26.95, 27.6, 'Sword_Regular_C', { blend: 0.01, start: 0.665, speed: 0.02 }], [27.6, 28.8, 'Sword_Idle', { speed: 0.5, blend: 0.8 }], [28.8, 29.8, 'Hit_Chest', { speed: 0.32, blend: 0.1 }], [29.8, 31.1, 'Sword_Regular_C', { speed: 0.22, blend: 0.8 }], [31.1, 999, 'Death01', { speed: 0.55, blend: 0.35 }]],
  })
  play.person(orc, { set: { seed: 5, light: true }, path: second, from: 12.4, to: 24.4, enters: false, leaves: false, armed: [0, 99], doing: [[18.2, 24.4, 'Push_Loop', { speed: 1.1, blend: 0.6 }]], clean: false })
  play.person(orc, { set: { seed: 9, light: true }, path: third, from: 13, to: 24.4, enters: false, leaves: false, doing: [[17.6, 24.4, 'Push_Loop', { speed: 1.1, blend: 0.6 }]], clean: false })
  play.person(mayor, { path: route([[8, 7.6], [17.6, 7.6], [23.8, 14.2]], { z: 0.3, turns: [[8, -1], [16.4, 1]] }), from: 9.4, to: 24.4, enters: 1, leaves: false, doing: [[11, 13.4, 'Idle_No_Loop'], [15.6, 17, 'Crouch_Idle_Loop', { speed: 0.8 }]], clean: false })
  play.person(villager, { set: { seed: 3 }, path: route([[10, 9.7], [18.2, 9.7], [24, 15.9]], { z: -0.7, turns: [[10, -1], [16.6, 1]] }), from: 10.4, to: 24.4, enters: 1, leaves: false, doing: [[14.6, 17.6, 'Crouch_Idle_Loop', { speed: 0.8 }]], clean: false })
  // The ones who get away
  play.person(villager, { set: { seed: 1 }, path: route([[10.6, 6.6], [16.4, -7]], { z: 0.6 }), from: 9.8, to: 16.6, enters: 0.8, leaves: false, clean: false })
  play.person(villager, { set: { seed: 2 }, path: route([[11.6, 8.6], [18.2, -6.4]], { z: -0.6 }), from: 10.6, to: 18.4, enters: 0.8, leaves: false, clean: false })
  play.hits.push([26.93, 4.2, 1.25, 7], [28.85, 5.2, 1.3, 7], [31.13, 5.8, 1.3, 9])

  // The one they wanted to question
  play.person(orc, { set: { seed: 14 }, path: () => [5.75, 0, 0, -Math.PI / 2], from: 33.4, to: CAMP + 0.2, enters: 1.6, leaves: 1.2, acts: [[-99, 'Fixing_Kneeling', { speed: 0.35, loop: true }], [45.3, 'Death01', { start: 0.8, speed: 0.6, blend: 0.8 }]] })

  // Scytha is behind it all. She leans into the picture from the side while the town
  // burns, and is off with the orcs when they have what they came for.
  const SHE = 0.0062 // metres to a pixel of her drawing
  const [HERE, LEAVES] = [9, 17.8]
  const her = drawn((c, t) => { const go = Math.max(0, t - LEAVES); scytha(c, t, { size: SHE, step: go * 3.4, stride: ease(go / 1.2), roar: 0.5 + 0.5 * Math.sin(t * 0.9) }) }, { w: 300, h: 194, below: 5, live: true, fps: 30, hand: 0, res: 4 })
  // She backs away, and never takes her eyes off them
  const at = (t) => { const gone = Math.max(0, t - LEAVES); return HERE + 3.4 * (1 - ease((t - FIRE - 0.4) / 3.6)) + 0.12 * gone * gone + 0.25 * gone }
  play.thing(her.object, (t, it) => {
    if (t > FIRE - 1 && t < 25) her.step(t)
    const step = ease((t - LEAVES) / 1.4)
    it.position.set(at(t), -0.1 + 0.05 * step * Math.abs(Math.sin(t * 2)), -1.4)
    it.rotation.z = 0.01 * Math.sin(t * 0.9) - 0.016 * step * Math.sin(t * 2)
    it.scale.set(1, 1 + 0.01 * Math.sin(t * 1.2), 1)
    // Thinner than those who run in front of her
    return 0.4 * ease((t - FIRE - 0.4) / 1.6) * (1 - ease((t - 21.6) / 2))
  }, { sharp: false })
}

// Something that looks down on them. Who it is, nobody says.
// [when the ink falls, when they are gone, x, y, how large]
const WATCHED = [[40.2, CAMP - 0.2, 4.1, 3.7, 1], [100.9, SPRING - 0.2, 0.1, 3, 0.9]]
function watcher(play) {
  for (const [from, to, x, y, size] of WATCHED) {
    const { object, open } = eyes()
    play.thing(object, (t) => {
      const shown = during(t, from + 0.7, to, 1.1, 0.8)
      // They open slowly, blink once, and close
      const blink = from + (to - from) * 0.66
      open(during(t, from + 0.8, to - 0.1, 1.3, 0.7) * (1 - 0.95 * during(t, blink, blink + 0.36, 0.16, 0.18)))
      object.position.set(x + 0.04 * Math.sin(t * 0.6), y + 0.02 * Math.sin(t * 0.9), 0)
      object.scale.setScalar(size * (0.94 + 0.06 * shown))
      return shown
    }, { sharp: false })
    for (const side of [-1, 1]) play.drops.push([from + 0.12 * (side + 1), 0.7, x + side * 0.95 * size, null, 0.03, 3.4])
  }
}

// He keeps close to Marigold, a little late as always

function camp(play) {
  play.place({
    from: CAMP - 0.4, to: NIGHT - 0.3, forms: 1.8, melts: 1,
    shot: [[CAMP - 0.4, 0, 1.95, 4.9], [56, 0.2, 1.85, 4.5], [63, 0, 1.9, 4.7], [67.6, -1.35, 1.85, 4.9], [70.6, -0.2, 1.75, 4.6], [73.6, 0.5, 1.55, 3.9], [76.4, -0.1, 0.98, 2.35], [79.4, -0.1, 0.98, 2.25], [83.4, -0.1, 1.62, 4], [88.5, 0.9, 1.6, 4], [95, 1.1, 1.5, 3.6], [NIGHT, 0.9, 1.6, 3.9]],
    dress({ mid, far, fires }) {
      put(far, palisade(3, 34), -4.6, 0, -14)
      put(far, palisade(8, 34), 4.4, 0, -14)
      put(mid, pitched(10, 3.1), -4.1)
      put(mid, pitched(4, 2.5), 4.4)
      put(mid, pitched(8, 1.9), -1.9, 0, -10)
      put(mid, logs(), HEARTH, 0, -8)
      for (let i = 0; i < 3; i++) put(fires, flame(70 + i, 0.55, 0.95 + 0.3 * hash(i), 1.1), HEARTH + (i - 1) * 0.16, 0.08)
    },
  })
  play.drops.push([CAMP - 0.6, 1.1, -2.2, null, 0.045, 5.2], [CAMP - 0.3, 1.1, 1.3, null, 0.055, 5.4], [CAMP + 0.1, 1.1, 3.1, null, 0.045, 5])

  // While Samuel is with the girl, everybody else is far away
  const behind = (t) => during(t, 74.6, 83.4, 1.4, 1.8)

  // Their leader, who has started to talk to himself
  // He stands as he is drawn for a while before he sets off, and again on the other side
  const pacing = route([[48.6, 1.5], [52.8, 1.5], [55.8, -1.3], [60.6, -1.3], [64.2, 2.3]], { z: -0.2, turns: [[48.6, -1], [58.8, 1], [65.4, -1]] })
  const boss = play.person(chief, {
    path: pacing, from: CAMP + 0.2, to: NIGHT, enters: 1.4, leaves: 1, armed: [66.4, 999], strikes: [[70.6, 72.8]], brush: [0.75, 1.22],
    doing: [[51, 52.6, 'Idle_No_Loop'], [59.2, 60.6, 'Idle_Talking_Loop'], [66, 70.4, 'Sword_Idle', { speed: 0.6, blend: 0.8 }], [70.4, 72.9, 'Sword_Regular_C', { speed: 0.4, blend: 0.5 }], [72.9, 73.9, 'Sword_Idle', { speed: 0.5, blend: 0.6 }], [73.9, 999, 'Death01', { speed: 0.6, blend: 0.3 }]],
    recede: behind,
  })
  // Whispers around his head, that only he can hear
  play.whisper = (t) => {
    if (t < 49 || t > 65) return []
    const [x] = pacing(t)
    return [0, 1, 2].map((i) => { const a = t * 1.5 + i * 2.1; return [t - 0.4, 1, x + Math.cos(a) * 0.55, 2.45 + Math.sin(a * 1.3) * 0.26, 0.016, 1.1 * during(t, 49, 65, 1.5) * Math.sin(a * 0.7 + i)] })
  }
  play.person(orc, { set: { seed: 31, light: true }, path: route([[48, -3.4], [66, -3.4]], { turns: [[48, 1], [65.6, -1]] }), from: CAMP + 0.5, to: 70.4, enters: 1.2, leaves: 1.6, armed: [0, 99], doing: [[66, 68, 'Sword_Idle', { blend: 0.6 }], [68, 999, 'Death01', { speed: 0.7, blend: 0.2 }]] })
  play.person(orc, { set: { seed: 37, light: true }, path: route([[48, 4], [70, 4]], { z: -0.5, turns: [[48, -1]] }), from: CAMP + 0.7, to: 76, enters: 1.2, leaves: 1.6, armed: [0, 99], doing: [[66.4, 73, 'Sword_Idle', { blend: 0.6 }], [73, 999, 'Death01', { speed: 0.7, blend: 0.2 }]] })

  // They come for the townsfolk
  play.person(odd, {
    path: route([[64.6, -7.8], [67.6, -4.7], [69, -4.7], [70.6, -2.4], [72.2, -2.2], [73.4, 0.35], [74.8, 0.35], [76.4, -1.5]], { turns: [[74.8, -1], [76.2, 1], [88, 1]] }), from: 64.4, to: NIGHT, enters: false, leaves: 1, armed: [0, 76.6], strikes: [[67.4, 69], [72.6, 74.6]],
    doing: [[67.5, 68.6, 'Sword_Regular_A', { speed: 0.5, blend: 0.3 }], [68.6, 69.1, 'Sword_Regular_A_Rec', { speed: 0.7 }], [72.65, 74.9, 'Sword_Regular_C', { speed: 0.515, blend: 0.4 }]],
    recede: behind,
  })
  play.person(samuel, {
    path: route([[64.8, -9], [69.4, -4.1], [73.5, -4.1], [75.9, -0.75], [86.2, -0.75], [88.6, 0.75]], { z: 0.3 }), from: 64.4, to: NIGHT, enters: false, leaves: 1, armed: [0, 73.6], walk: 'Walk_Formal_Loop',
    doing: [[69.6, 73.4, 'Sword_Idle', { speed: 0.6 }], [75.7, 81.2, 'Fixing_Kneeling', { speed: 0.1, start: 1.2, blend: 1, back: 1.2 }], [90.4, 93.6, 'Idle_Talking_Loop', { speed: 0.6 }], [94.4, 96.85, 'Interact', { speed: 0.55, blend: 0.8 }], [96.85, 999, 'Hit_Knockback', { speed: 0.4, blend: 0.12 }]],
  })
  play.person(chamel, { path: route([[65, -10], [70, -5.3], [77.4, -5.3], [80, -3.7], [87, -3.7], [89.6, -1]], { z: 0.2 }), from: 64.4, to: NIGHT, enters: false, leaves: 1, recede: behind }).playing = (t) => (t > 70.4 && t < 75 ? 1 : 0)
  play.person(marigold, {
    path: route([[65.2, -11], [70.4, -6.2], [76.6, -6.2], [79.6, -2.75], [87.2, -2.75], [89.6, -0.15]], { z: 0.35 }), from: 64.4, to: NIGHT, enters: false, leaves: 1, recede: behind,
  })

  // And one more than there should be
  play.person(girl, {
    path: route([[68.4, -7.6], [71.4, 0.3], [80.6, 0.3], [83.8, 0.3], [89, -6.8]], { z: 0.25, turns: [[80.8, -1]] }), from: 68, to: 89.4, enters: false, leaves: false,
    acts: [[-99, 'Sprint_Loop', { speed: 0.85 }], [71.3, 'Sword_Idle', { blend: 0.3 }], [71.95, 'Death01', { speed: 0.9, blend: 0.15 }], [78.2, 'LayToIdle', { speed: 0.42, blend: 1 }], [81.8, 'Idle_Loop', { blend: 0.6 }], [83.8, 'Walk_Loop', { speed: 1.5, blend: 0.4 }]],
  })
  play.hits.push([68.05, -3.1, 1.3, 7], [72.05, 0.5, 0.9, 8], [73.95, 2.2, 1.5, 10])

  // The first of five. It is Samuel who uses it.
  for (let i = 0; i < 5; i++) {
    play.thing(gem(), (t, stone) => {
      const away = ease((t - 79.6) / 1.6)
      const row = [(2 - i) * 0.52, 2.62 + 0.14 * Math.sin((i / 4) * Math.PI)]
      stone.position.set(i ? row[0] : lerp(0.18, row[0], away), (i ? row[1] : lerp(0.62 + 0.22 * during(t, 76.3, 79.6, 1), row[1], away)) + 0.02 * Math.sin(t * 1.6 + i), 0.5)
      stone.material.uniforms.uLit.value = i ? 1 : 1 - ease((t - 80.4) / 1.4)
      return i ? during(t, 80.2 + i * 0.3, 86.6, 0.8) : during(t, 75.9, 86.6, 0.6)
    })
  }

  // Close by, out of focus: grass, and the axe that did it
  const blades = grass(4, 26)
  play.thing(blades, (t, it) => {
    const [x, y, span] = play.view(t)
    it.position.set(x * 0.75 + 0.1, y - span * 0.56, 0)
    it.scale.setScalar(span * 0.34)
    return during(t, 74.2, 82.4, 1.6, 1.8)
  }, { sheet: 'near' })

  // And in the flesh of their leader, a shard
  const found = shard(0.17)
  play.thing(found, (t, it) => {
    const rise = ease((t - 87.2) / 2.6)
    const into = ease((t - 96.2) / 0.65)
    it.position.set(lerp(lerp(2.3, 1.55, rise), 0.82, into), lerp(lerp(0.3, 1.45, rise) + 0.035 * Math.sin(t * 1.9) * rise, 1.55, into), 0.5)
    it.rotation.y = t * 1.3
    it.rotation.z = 0.12 * Math.sin(t * 1.1)
    it.scale.setScalar(1 - 0.6 * into)
    return ease((t - 87.2) / 0.8) * (1 - ease((t - 96.75) / 0.12))
  })
  play.drops.push([87.3, 2.2, 2.2, 0.35, 0.02, -2.4], [90, 6.2, 1.55, 1.25, 0.013, 0.8], [96.8, 0.9, 0.85, 1.5, 0.03, 1.4])
  play.hits.push([96.82, 0.8, 1.5, 12])
}

function nightmares(play) {
  play.place({
    from: NIGHT - 0.3, to: SPRING - 0.3, forms: 0.8, melts: 0.6,
    shot: [[NIGHT, 0, 1.85, 4.5], [SPRING, 0.1, 1.9, 4.25]],
    dress({ mid, fires }) {
      put(mid, logs(), 0, 0, -8, 0.8)
      put(fires, flame(81, 0.4, 0.6, 0.9), 0, 0.06)
    },
  })
  const asleep = [[-99, 'LayToIdle', { speed: 0, start: 0 }]]
  const four = [[odd, -2.7, 1], [marigold, -1.35, 1], [samuel, 2.7, -1], [chamel, 1.5, -1]]
  for (const [who, x, way] of four) play.person(who, { path: () => [x, 0, way * 0.2, way * Math.PI / 2], from: NIGHT - 0.4, to: SPRING, enters: 0.7, leaves: 0.7, acts: asleep, clean: false }).asleep = true
  // Cosmos sleeps close by, or pretends to
  const curled = play.people.at(-3).cosmos
  curled.object.position.set(-2, -0.07, 0.4)
  curled.step(1, 0)
  // Of Aldric, and of something else: see `watcher`
  play.person(aldric, { path: route([[NIGHT, 0.45], [102.4, 1.05]], { z: -0.6 }), from: NIGHT + 0.2, to: 102, enters: 0.9, leaves: 0.9, keep: 0.62, clean: false })
}

function sanctuary(play) {
  play.place({
    from: SPRING - 0.3, to: AFTER, forms: 1.6, melts: 1.4,
    shot: [[SPRING - 0.3, -0.9, 1.75, 5.1], [110, -0.6, 1.6, 4.8], [114.6, -0.2, 1.36, 4.3], [120, -0.2, 1.6, 4.75], [125.5, 0.4, 1.6, 4.75], [132, 0.4, 1.8, 4.8], [135.5, 0.2, 2.5, 5.8], [139.4, 0.3, 2.3, 5.3], [143.5, 0.1, 1.75, 4.4], [AFTER, 0.1, 1.75, 4.3]],
    dress({ mid, far }) {
      for (const x of [-3.6, -2.2, 2.2, 3.6]) put(mid, pillared(1), x)
      for (const x of [-0.75, 0.75]) put(far, pillared(0), x, 0, -14)
      put(mid, pediment(8.4, 1.2), 0, 3.3)
      put(far, grown(5, 5), -7, 0, -15)
      put(far, grown(9, 4.6), 7.2, 0, -15)
    },
  })
  play.drops.push([SPRING - 0.5, 1, -2.4, null, 0.045, 5], [SPRING - 0.2, 1, 1.9, null, 0.045, 5])
  // It erupts, and turns black
  const water = drawn(spring, { w: 130, h: 92, below: 16, live: true, fps: 40, hand: 0, res: 6 })
  water.object.position.set(0, POOL[1], 0)
  play.thing(water.object, (t) => {
    if (t > SPRING - 0.3 && t < AFTER) water.step(t)
    return ease((t - SPRING) / 1.4) * (1 - ease((t - 149) / 1.4))
  })

  play.person(samuel, {
    path: route([[104.6, -7], [109.4, -1.9], [110.6, -1.9], [113, 0], [116.4, 0], [119.6, -1.5]], { turns: [[116.4, -1], [120, 1]], y: (t) => -0.72 * ease((t - 111.2) / 1.4) * (1 - ease((t - 117) / 1.6)) }), foot: [POOL[1] - 0.03, 0.05], from: SPRING, to: AFTER, enters: false, leaves: 1.2, walk: 'Walk_Formal_Loop',
    doing: [[113.3, 115.4, 'Idle_Loop', { speed: 0.4 }], [115.4, 117, 'Hit_Chest', { speed: 0.3, blend: 0.15 }], [126, 129.4, 'Idle_Talking_Loop', { speed: 0.8 }], [130.4, 134, 'Idle_Talking_Loop', { speed: 0.8 }]],
  })
  play.person(odd, { path: route([[104.9, -8.6], [109.8, -2.9]], { z: 0.25 }), from: SPRING, to: AFTER, enters: false, leaves: 1.2, doing: [[115.5, 118, 'Hit_Chest', { speed: 0.2, blend: 0.2 }]] })
  play.person(chamel, { path: route([[105.2, -9.6], [110.2, -3.8]], { z: -0.3 }), from: SPRING, to: AFTER, enters: false, leaves: 1.2, doing: [[115.6, 118.2, 'Hit_Head', { speed: 0.2, blend: 0.2 }]] })
  play.person(marigold, { path: route([[105.1, -10.4], [110.7, -4.6]], { z: 0.35 }), from: SPRING, to: AFTER, enters: false, leaves: 1.2 })

  // The overseer is not pleased
  const hall = play.person(overseer, { path: route([[120.4, 7.4], [125, 1.75]]), from: 120.2, to: AFTER, enters: false, leaves: 1.2, doing: [[125.4, 129.8, 'Idle_No_Loop'], [135, 139, 'Idle_Loop', { speed: 0.4 }], [142, 148.6, 'Idle_Loop', { speed: 0.4 }]] })
  hall.raised = (t) => during(t, 125, 129.6, 0.7) + 0.55 * during(t, 142, 148.4, 1)
  play.person(villager, { set: { seed: 2 }, path: route([[121, 8.4], [126, 3.3]], { z: -0.4 }), from: 120.6, to: AFTER, enters: false, leaves: 1.2, doing: [[131, 134, 'Idle_Talking_Loop']], clean: false })
  play.person(villager, { set: { seed: 3 }, path: route([[121.4, 9.2], [126.4, 4.2]], { z: 0.3 }), from: 120.6, to: AFTER, enters: false, leaves: 1.2, clean: false })

  // The Phoenix of Highspire
  const flames = drawn(phoenix, { w: 180, h: 66, below: 66, live: true, fps: 40, hand: 0, res: 5 })
  play.thing(flames.object, (t, bird) => {
    if (t > 132 && t < 142) flames.step(t)
    const up = during(t, 133.4, 140, 2.6, 1.4)
    bird.position.set(0.1, lerp(2.5, 3.05, ease((t - 133.4) / 4)), 0)
    bird.scale.setScalar(0.72 + 0.16 * up)
    return up
  }, { sheet: 'blaze' })

  // A strand of hair from each of them
  const from = [[-1.4, 1.75], [-2.8, 1.75], [-3.7, 1.75], [-4.5, 1.2]]
  from.forEach(([x, y], i) => {
    const lock = strandOf(i)
    play.thing(lock, (t, it) => {
      const k = ease((t - 142.2 - i * 0.7) / 3.2)
      it.position.set(lerp(x, 1.35, k), lerp(y, 1.35, k) + Math.sin(k * Math.PI) * (0.55 + 0.1 * i), 0.6)
      it.rotation.z = 0.5 * Math.sin(t * 1.7 + i) + k * 2
      return ease((t - 142.2 - i * 0.7) / 0.5) * (1 - ease((t - 145.2 - i * 0.7) / 0.5))
    })
  })
}

// The water of the spring, 0,0 in the middle of it: a drop falls in it while they come closer.
// Then it leaps up around him, and turns black from the middle while it ripples
const FALLS = [107, 119.4]
const RIPPLES = [[107, 3], [111.9, 2], [113, 2], [ERUPTS, 5], [119.4, 5], [124, 2], [129, 2], [136, 2], [143, 2]] // when, and how many rings after each other
function spring(c, t) {
  const wide = POOL[2] * 31 * 0.95
  const flat = POOL[3] / POOL[2]
  const black = ease((t - ERUPTS) / 2)
  const stirred = RIPPLES.reduce((most, [at, n]) => Math.max(most, t > at ? (n / 5) * Math.exp(-(t - at) / 1.8) : 0), 0)
  const waves = { at: t * 5, much: 0.014 + 0.05 * stirred }
  c.save()
  c.beginPath(); c.ellipse(0, 0, wide * 1.03, wide * 1.03 * flat, 0, 0, Math.PI * 2); c.clip()
  c.globalAlpha = 0.3
  rings(c, wide, flat, waves)
  if (black > 0) {
    const far = wide * (0.1 + 0.9 * black)
    c.globalAlpha = 1
    rings(c, far, flat, waves)
    c.globalAlpha = 0.5 * ease((t - ERUPTS - 0.6) / 4)
    c.beginPath(); c.ellipse(0, 0, far, far * flat, 0, 0, Math.PI * 2); c.fill()
  }
  // Dark rings on clear water, pale ones on black
  c.fillStyle = '#000'
  for (const [at, many] of RIPPLES) for (let i = 0; i < many; i++) {
    const k = (t - at - 0.1 - i * 0.42) / 2.8
    if (k <= 0 || k >= 1) continue
    const r = wide * (0.06 + 0.97 * k ** 0.75)
    const inBlack = at >= ERUPTS
    c.globalCompositeOperation = inBlack ? 'destination-out' : 'source-over'
    c.globalAlpha = (inBlack ? 0.95 : 0.6) * Math.min(1, k * 8) * (1 - k) ** 0.6
    ring(c, r, flat, (inBlack ? 3.2 : 2.6) * (1 - 0.5 * k) * (0.6 + many / 10), i * 2.1 + at)
  }
  c.globalCompositeOperation = 'source-over'
  c.restore()
  for (const at of FALLS) {
    const s = t - at
    const big = at > ERUPTS ? 74 : 46
    c.globalAlpha = at > ERUPTS ? 1 : 0.8
    if (s > -0.55 && s < 0) { c.save(); c.translate(0, -66 * (1 - ((s + 0.55) / 0.55) ** 2)); thing(c, 'drop', 8, { tone: '#000' }); c.restore() }
    if (s > 0.05 && s < 1.6) { const k = (s - 0.05) / 1.55; const up = Math.sin(Math.PI * k ** 0.7); leap(c, big, up, k < 0.9 ? 1.05 * up - 0.02 : 0) }
  }
  // All around him, as high as his chest
  const s = (t - ERUPTS) / 1.6
  if (s > 0 && s < 1) { c.globalAlpha = 1; c.save(); c.scale(0.8 + 0.4 * s, Math.sin(Math.PI * s ** 0.5)); thing(c, 'liquid.7', 52, { tone: '#000' }); c.restore() }
  c.globalAlpha = 1
}

function strandOf(i) {
  const d = `M-16,0C-9,${-9 - i * 2},-4,8,2,1C7,-5,11,${5 + i},17,-2C11,${8 + i},7,-2,2,4C-4,11,-9,-5,-16,0Z`
  return cutOut(d, 0.014)
}

function after(play) {
  play.place({ from: AFTER, to: Infinity, forms: 1, shot: [[AFTER, 0, 1.9, 4.3], [155, 0, 1.85, 3.9], [161, 0.2, 1.75, 4.5]], dress() {} })
  // But what of the shard?
  play.thing(shard(0.52), (t, it) => {
    it.position.set(0, 1.95 + 0.05 * Math.sin(t * 1.3), 0)
    it.rotation.y = t * 0.8
    it.rotation.z = 0.06 * Math.sin(t)
    return ease((t - 150.9) / 1.1) * (1 - ease((t - 153.3) / 1.5))
  }, { sharp: false })
  play.drops.push([150.5, 0.9, 0, null, 0.05, 5], [153.2, 1.6, 0.1, 2.1, 0.03, 1.2], [153.2, 1.5, -0.1, 1.7, 0.03, -1.6], [156.2, 1, -0.9, null, 0.045, 5], [156.4, 1, 1, null, 0.045, 5])
  play.hits.push([153.5, 0, 1.95, 9])
  const last = { from: 157, enters: 1.6, stand: 'Idle_Loop' }
  play.person(odd, { ...last, path: () => [1.35, 0, 0, Math.PI / 2 - 0.25] })
  play.person(samuel, { ...last, path: () => [0.45, 0, -0.3, Math.PI / 2 - 0.25] })
  play.person(chamel, { ...last, path: () => [-0.45, 0, 0.1, Math.PI / 2 - 0.25] })
  play.person(marigold, { ...last, gap: 0.62, path: () => [-1.25, 0, 0.3, Math.PI / 2 - 0.25] })
}

function scene(play) {
  town(play)
  camp(play)
  nightmares(play)
  sanctuary(play)
  after(play)
  watcher(play)

  const drops = play.drops
  Object.defineProperty(play, 'drops', { get: () => [...(play.whisper(play.now ?? 0)), ...drops] })
  // She falls, and the world turns over: light on black, until the stone is lit
  play.dark = (t) => (t > 71.9 && t < 81 ? [0.5, 0.8, ease((t - 72) / 1.1)] : null)
  play.dawn = (t) => (t > 77 && t < 81 ? [0.2, 0.8, ((t - 77.2) / 3.2) ** 1.6 * (t > 77.2)] : null)
  play.lights = (t) => {
    const wet = 1 - ease((t - 115.4) / 1.4)
    return [
      // The campfire, the stone, and those that are left
      [HEARTH, 0.5, 1.3, 0.34 * during(t, CAMP, 98.6, 1.5)],
      [0.18, 0.86, 0.42 + 0.5 * ease((t - 77) / 2.4), 0.55 * during(t, 76.2, 81, 1.4, 1.8)],
      ...[1, 2, 3, 4].map((i) => [(2 - i) * 0.52, 2.62 + 0.14 * Math.sin((i / 4) * Math.PI) + 0.02 * Math.sin(t * 1.6 + i), 0.24, (0.42 + 0.06 * Math.sin(t * 2 + i)) * during(t, 80.2 + i * 0.3, 86.6, 0.8)]),
      // The healing spring
      [0, 0.22, 1.35, 0.62 * during(t, SPRING, 150, 1.6) * wet],
      // Behind the shard
      [0, 1.95, 1.3, 0.4 * during(t, 150.8, 156, 1.4)],
    ].filter(([, , , strength]) => strength > 0.005)
  }
  play.air = () => 0.3
  play.moon = (t) => (t >= NIGHT - 0.3 && t < SPRING ? [-2.7, 3.15, 0.36] : null)
  play.look = (t) => {
    const opening = ease((t - 1.6) / 2.6)
    const burning = ease((t - FIRE) / 2) * (1 - 0.6 * ease((t - 33) / 5))
    const she = during(t, 40.6, CAMP, 1.6, 1)
    const camping = during(t, CAMP, NIGHT, 1, 0.8)
    const dark = during(t, 115.6, 121.5, 1, 2.4)
    const bird = during(t, 133.6, 139.8, 1.4, 0.8)
    const inTown = t < CAMP - 0.4
    return {
      pool: t > SPRING - 0.3 && t < AFTER ? [...POOL, ease((t - SPRING) / 1.6) * (1 - ease((t - 149) / 1.4))] : undefined,
      still: 0.35, warm: inTown ? 0.6 * burning : 0.45 * camping + 0.5 * bird,
      dim: 1 - 0.3 * she - 0.12 * camping - 0.22 * dark - 0.3 * during(t, 87, 98.8, 1.5, 1),
      night: during(t, NIGHT - 0.4, SPRING - 0.1, 0.5, 0.6),
      ...(t < 6 ? { form: [ease((t - 1.6) / 2.4), ease((t - 1.6) / 2.8), opening], ground: opening } : {}),
      water: {
        ...(t < 6 ? { stir: t < 2 ? 0.28 : 0.5, sink: t < 3.2 ? 1.2 : 0.15, pull: 5 * during(t, 1.3, 4.6, 1, 1.2), fill: lerp(16, 6, ease((t - 4) / 1)) * opening, town: 2.6 * opening, leave: 0.5 * ease((t - 3.6) / 1.5), fade: t < 3.4 ? 0.05 : 0.6 + 1.3 * ease((t - 3.4) / 2.5) } : {}),
        // Where somebody or something takes shape, the ink may stay a little longer
        ...((t > 32.8 && t < 35.4) || (t > 101 && t < SPRING) || (t > FIRE && t < 13) || (t > 115 && t < 120) || t > 150 ? { fade: 0.75, fill: 9 } : {}),
        burn: 7 * (inTown ? burning : 1),
        // It keeps its shape, and only smoulders at the edges
        ...(t > 133 && t < 141 ? { rise: 0.1, cool: 7 } : {}),
        // The bird and the eyes would drift apart in water that is on its way somewhere
        hush: Math.max(bird, during(t, 133, 140.4, 0.6), she),
      },
    }
  }
}

// When he said what in the recording this was written to, in the seconds used above. When
// there is another recording, the scene goes along with his words.
export const build = retold('02-bramlow', {
  '«Bramlow was on fire»': 9.37,
  '«Orcs had come for»': 10.77,
  '«including Bramlows mayor»': 21.62,
  '«did not turn away»': 25.65,
  '«wanted to question»': 33.97,
  '«She comes she hunts»': 42.21,
  '«Probably nothing to worry»': 46.14,
  '«the leader of the»': 50.05,
  '«Something that wasnt true»': 63.11,
  '«decided to follow the»': 65.47,
  '«A young girl got»': 70.55,
  '«did not get up again»': 72.87,
  '«The first of five»': 78.23,
  '«in the flesh of»': 86.95,
  '«found its way into»': 96.58,
  '«suffered nightmares»': 99.63,
  '«something else»': 103.09,
  '«when the shard in»': 111.48,
  '«they erupted turning»': 115.91,
  '«did not please»': 120.83,
  '«the phoenix of highspire»': 132.98,
  '«strands of their hair»': 144.31,
  '«But what of the shard»': 150.47,
  '«where did it come from»': 155.34,
  '«Patience»': 157.26,
}, scene)
