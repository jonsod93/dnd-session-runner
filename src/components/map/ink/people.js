import { BoxGeometry, CylinderGeometry, ExtrudeGeometry, Group, Mesh, OctahedronGeometry, Shape, SphereGeometry, Vector3 } from 'three'
import { drawHead } from '../scenes/figures'
import * as LOOKS from '../scenes/cast'
import { buildFigure } from './figure'
import { hash } from './hash'
import { inkMaterial } from './ink'
import { axe, crystalStaff, grip, staff, sword, violin, wearOn, bow } from './props'
import { around, grow, wear } from './soft'

// Everybody else in the story. Who they are is the same as in the flat scenes, down to
// their profile and what is on their head (see ../scenes/cast.js), only here they have a
// body that moves and clothes that hang.
// The players see these: no spoilers in names or comments.

const UNIT = 0.0183 // metres to a hundredth of a grown person
const many = (n, make) => Array.from({ length: n }, (_, i) => make(i, i / Math.max(1, n - 1)))
const between = (seed, a, b) => a + (b - a) * hash(seed)
const wearing = (who, ...parts) => parts.map((p) => `${who} ${p}`)

// Takes down what the flat scenes draw, as solid shapes seen from the side
function takeDown(draw, { thick = 0.05, light = 0.42 } = {}) {
  const parts = []
  let thin = 1
  const put = (shape) => parts.push([shape, thin])
  // Drawn with a brush: no sharp corners, except where something ends in a point
  const round = (points) => points.flatMap((q, i) => {
    const [a, b] = [points.at(i - 1), points[(i + 1) % points.length]]
    const [u, v] = [[a[0] - q[0], a[1] - q[1]], [b[0] - q[0], b[1] - q[1]]]
    const [m, n] = [Math.hypot(...u) || 1, Math.hypot(...v) || 1]
    const sharp = (u[0] * v[0] + u[1] * v[1]) / (m * n) > 0.35
    const k = sharp ? 0.06 : 0.27
    return [[q[0] + u[0] * k, q[1] + u[1] * k], [q[0] + v[0] * k, q[1] + v[1] * k]]
  })
  const poly = (given) => { const points = given.length > 4 ? round(round(round(given))) : given; const s = new Shape(); points.forEach(([x, y], i) => (i ? s.lineTo(x, -y) : s.moveTo(x, -y))); s.closePath(); put(s) }
  const dot = ([x, y], rx, ry = rx) => { const s = new Shape(); s.absellipse(x, -y, rx, ry, 0, Math.PI * 2); put(s) }
  const p = {
    use: (tone) => { thin = tone ? light : 1 }, cut() {}, carve() {}, shape() {},
    poly, dot,
    soft: (points) => { const s = new Shape(); const mid = (a, b) => [(a[0] + b[0]) / 2, -(a[1] + b[1]) / 2]; s.moveTo(...mid(points.at(-1), points[0])); points.forEach((q, i) => s.quadraticCurveTo(q[0], -q[1], ...mid(q, points[(i + 1) % points.length]))); put(s) },
    curve: (make) => { const s = new Shape(); make({ moveTo: (x, y) => s.moveTo(x, -y), lineTo: (x, y) => s.lineTo(x, -y), quadraticCurveTo: (a, b, x, y) => s.quadraticCurveTo(a, -b, x, -y), bezierCurveTo: (a, b, c, d, x, y) => s.bezierCurveTo(a, -b, c, -d, x, -y), closePath: () => s.closePath() }); put(s) },
    limb: ([ax, ay], [bx, by], from, to) => { const d = Math.hypot(bx - ax, by - ay) || 1; const [nx, ny] = [-(by - ay) / d, (bx - ax) / d]; poly([[ax + nx * from, ay + ny * from], [bx + nx * to, by + ny * to], [bx - nx * to, by - ny * to], [ax - nx * from, ay - ny * from]]); dot([ax, ay], from); dot([bx, by], to) },
  }
  draw(p)
  const g = new Group()
  parts.forEach(([shape, much], i) => {
    // What is drawn later lies on top, from whichever side they are seen
    const deep = thick + i * 0.003
    const geometry = new ExtrudeGeometry(shape, { depth: deep / UNIT, bevelEnabled: false, curveSegments: 24 }).translate(0, 0, -deep / 2 / UNIT).rotateY(-Math.PI / 2)
    const ink = inkMaterial({ skinned: false })
    ink.userData.thin = much
    const m = new Mesh(geometry, ink)
    m.frustumCulled = false
    g.add(m)
  })
  g.scale.setScalar(UNIT)
  return g
}

// A tabaxi, seen from the side: the head of a leopard, with a ruff unless they are slender
function catHead(p, look) {
  p.poly([[-7.6, -2], [-6.4, -6.6], [-2.4, -9], [2.4, -9.2], [5.6, -7.4], [6.6, -5], [8.8, -4.2], [10.6, -3.6], [11, -2.2], [10.6, -1], [11.2, 0.8], [10.4, 2.4], [8, 3], [10, 3.8], [10.2, 5.8], [8.2, 7.6], [4.4, 8.4], [0, 9.4], [-5, 8], [-8, 3]])
  // Round ears
  for (const [x, y, k] of [[-4.6, -7.4, 0.9], [-0.6, -8.8, 0.74]]) p.curve((c) => { const up = look.slender ? 6.4 : 4.2; c.moveTo(x - 2.6 * k, y + 1.8); c.bezierCurveTo(x - 3.4 * k, y - up * 0.7 * k, x - 0.2 * k, y - up * 1.25 * k, x + 1.4 * k, y - up * 0.5 * k); c.quadraticCurveTo(x + 2.8 * k, y - 1.4 * k, x + 3 * k, y + 0.6) })
  const tuft = (a, from, long, wide = 0.2) => p.poly([[Math.cos(a - wide) * from, Math.sin(a - wide) * from], [Math.cos(a) * (from + long), Math.sin(a) * (from + long)], [Math.cos(a + wide) * from, Math.sin(a + wide) * from]])
  const much = look.slender ? 0.45 : 1
  for (let i = 0; i < 17; i++) tuft(1.15 + i * 0.145, 6.6, much * (4.6 + 3.4 * hash(i * 3 + 1)), 0.17)
  if (!look.slender) for (let i = 0; i < 7; i++) { const x = 6.4 - i * 1.5; p.poly([[x + 1, 5.4], [x - 0.6, 11 + 3.4 * hash(i)], [x - 1.4, 5.6]]) }
  // Whiskers
  for (const [y, d] of [[0.4, 1], [1, 2.2], [1.6, 3.6]]) p.limb([10, y], [14.6, y + d], 0.1, 0.03)
  // A short beard on a strong chin
  if (!look.slender) for (let i = 0; i < 5; i++) { const x = 8.6 - i * 1.3; p.poly([[x + 0.9, 6.6], [x + 0.6, 12.4 - i * 0.5 + 1.6 * hash(i * 7)], [x - 0.9, 7]]) }
  look.crown?.(p, (q) => q)
}

// Somebody's own head on a figure, in place of the one it came with
export function giveHead(figure, look, { size = 0.94 } = {}) {
  const { Head: bone } = figure.bones
  const own = takeDown((p) => (look.cat ? catHead(p, look) : drawHead(p, look, [0, 0], 0, 0, 0.3)))
  const holder = new Group()
  holder.add(own)
  holder.position.set(0, 1.69, 0.012)
  holder.scale.setScalar(size)
  figure.root.add(holder)
  figure.root.updateMatrixWorld(true)
  bone.attach(holder)
  const less = 0.25
  bone.scale.multiplyScalar(less)
  holder.scale.divideScalar(less)
  holder.position.divideScalar(less)
  figure.flat = holder
  return holder
}

const box = (w, h, d, x = 0, y = 0, z = 0) => { const m = new Mesh(new BoxGeometry(w, h, d).translate(x, y, z), inkMaterial({ skinned: false })); return m }
const group = (...parts) => { const g = new Group(); g.add(...parts); return g }
const rod = (length, r = 0.014, y = 0) => new Mesh(new CylinderGeometry(r * 0.85, r, length, 6).translate(0, y, 0), inkMaterial({ skinned: false }))
const point = (r, h, y) => new Mesh(new OctahedronGeometry(1).scale(r, h, r * 0.4).translate(0, y, 0), inkMaterial({ skinned: false }))

// What they hold, along the y axis from the hand
const HELD = {
  sword: () => sword(1), rapier: () => { const w = sword(1.05); w.scale.set(0.45, 1, 0.6); return w },
  // Broad and curved, and longer than some people
  falchion: () => { const w = sword(1.5); w.scale.set(2, 1, 1); return w },
  axe: () => axe(1.1), greataxe: () => { const w = axe(1.45); w.scale.setScalar(1.15); return w },
  knife: () => { const w = sword(0.42); w.scale.set(0.8, 1, 1); return w },
  wand: () => rod(0.36, 0.01, 0.14),
  letter: () => box(0.2, 0.14, 0.012, 0, 0.1),
  vial: () => rod(0.14, 0.022, 0.06),
}
// Held upright, or hanging, whatever the arm does
const UPRIGHT = {
  staff: () => staff(1.95), spear: () => group(rod(2.1, 0.013, 0.02), point(0.045, 0.16, 1.18)), rod: () => crystalStaff(),
  lantern: () => group(rod(0.12, 0.006, -0.08), box(0.13, 0.03, 0.13, 0, -0.15), box(0.1, 0.17, 0.1, 0, -0.25), box(0.14, 0.03, 0.14, 0, -0.345)),
}

// look: as in the flat cast. light: for somebody in a crowd, with fewer folds.
export function dressed(look) {
  return (pack, scene, { light = false, size: times = 1 } = {}) => {
    const { build = 1, robe = 0, seed = 1, coat = 0 } = look
    const small = look.child || look.gnome
    const who = look.woman ? 'woman' : 'man'
    const long = robe >= 0.75
    const rough = look.leather || look.pads || look.held === 'axe'
    const parts = [who, ...wearing(who, 'Peasant_Body', 'Peasant_Arms', 'Peasant_Legs', 'Peasant_Feet')]
    if (who === 'man' && rough) parts.splice(1, 4, ...wearing('man', 'Ranger_Body', 'Ranger_Arms', 'Ranger_Legs', 'Ranger_Feet_Boots', ...(look.pads ? ['Ranger_Acc_Pauldron'] : [])))
    const reach = look.lanky ? 1.34 : small ? 0.96 : 1.1
    const legs = look.gnome ? 0.86 : look.child ? 0.95 : 1.09
    const size = times * (look.gnome ? 0.7 * (look.height / 41) : look.height / (look.child ? 53 : 57))
    const figure = buildFigure(pack, { parts, stretch: { calf_l: legs, calf_r: legs, foot_l: legs, foot_r: legs, lowerarm_l: reach, lowerarm_r: reach, hand_l: reach, hand_r: reach, upperarm_l: look.lanky ? 1.2 : 1, upperarm_r: look.lanky ? 1.2 : 1 }, swell: (build - 1) * 0.075 - 0.01, size, fine: !light })
    const actor = { figure, soft: [], things: [], stoop: ((look.stoop ?? 0) + (look.hunch ?? 0) * 0.6) / 57, armed: () => null }
    giveHead(figure, { ...look, eyes: undefined }, { size: look.child ? 1.08 : 0.94 })

    // What hangs from them
    const fine = light ? 0.62 : 1
    const n = (columns) => Math.round(columns * fine)
    const air = { seed, gravity: 4.4 }
    if (coat) wear(actor, scene, { edge: around('spine_03', 1.43, 0.195 * build, 0.15 * build, n(28), 0.05, 0.95), length: 1.42 * coat, rows: n(17), flare: 0.2, shreds: 0.92, thick: 1, ...air })
    else if (long) wear(actor, scene, { edge: around('spine_03', 1.43, 0.2 * build, 0.155 * build, n(26)), length: 1.4 * robe, rows: n(16), flare: 0.2, closed: true, thick: 1.2, ...air })
    else wear(actor, scene, { edge: around('pelvis', 1.02, 0.17 * build, 0.14 * build, n(20)), length: 0.3 + robe * 0.75, rows: n(9), flare: 0.1, closed: true, thick: 1.1, ...air })
    if (look.cape && !light) wear(actor, scene, { edge: many(20, (k, u) => { const a = Math.PI * (0.45 + u * 1.1); return ['spine_03', Math.sin(a) * 0.23 * build, 1.47, -0.05 + Math.cos(a) * 0.15] }), length: look.cape / 38, rows: 16, flare: 0.28, shreds: 0.8, thick: 0.9, ...air, seed: seed + 3, gravity: 3.6 })
    if (look.sleeves && !light) for (const side of ['l', 'r']) wear(actor, scene, { edge: many(12, (k, u) => { const x = 0.24 + 0.38 * u; return [x < 0.42 ? `upperarm_${side}` : `lowerarm_${side}`, (side === 'l' ? 1 : -1) * x, 1.475, -0.045] }), length: 0.3, rows: 7, flare: 0.02, middle: [0, -0.045], thick: 1.1, ...air })
    if (look.pads) for (const side of ['l', 'r']) {
      const pad = new Mesh(new SphereGeometry(0.115 * build, 12, 8).scale(1.1, 0.8, 1.05), inkMaterial({ skinned: false }))
      wearOn(figure, `upperarm_${side}`, pad, [side === 'l' ? 0.22 : -0.22, 1.5, -0.04])
    }
    const pale = look.pale ? 0.42 : 1
    const locks = (list, how) => { grow(actor, scene, 'Head', list, how); actor.soft.at(-1).mesh.material.userData.thin = pale }
    if (look.hat === 'long' && !light) locks(many(34, (i) => { const aside = between(seed + i, -1, 1); const up = hash(seed + i * 3); return [aside * 0.07, 1.62 + up * 0.13, -0.02 - (1 - Math.abs(aside)) * 0.09, aside * 0.35, up * 0.2 - 0.9, -0.55, ((look.hair ?? 27) / 57) * between(seed + i * 5, 0.8, 1.35), 0.0115] }), { hold: 0.2, joints: 8, gravity: 5.4, drag: 2.2 })
    if (look.noose) locks([[0, 1.5, 0.09, 0.1, -1, 0.35, 0.9, 0.026]], { hold: 0.1, joints: 12, gravity: 5 })
    if (look.noose) actor.soft.at(-1).mesh.material.userData.thin = 1
    // Wings and tails
    if (look.behind) {
      const [hip, up] = [51.6, 31]
      const back = takeDown((p) => look.behind(p, { across: (k, w) => [w * build, -hip - up * k], hip: [0, -hip], shoulder: [0, -79], wind: 0, t: 0.4 }))
      wearOn(figure, 'spine_01', back, [0, 0, 0])
    }

    const make = HELD[look.held]
    if (make) actor.armed = () => grip(figure, 'r', make())
    const upright = UPRIGHT[look.held]
    if (upright) {
      const stick = upright()
      scene.add(stick)
      actor.things.push(stick)
      actor.staff = stick
      actor.raised = () => 0
      const [hand, elbow] = [new Vector3(), new Vector3()]
      const hangs = look.held === 'lantern'
      figure.tweak = (t, bones) => {
        const k = actor.raised(t)
        hand.set(-0.18, (hangs ? 1.18 : 1.02) + 0.5 * k, 0.38 + 0.12 * k).applyMatrix4(figure.root.matrixWorld)
        figure.lead('r', hand, elbow.set(-0.5, 0.7, -0.2).applyMatrix4(figure.root.matrixWorld))
        stick.position.setFromMatrixPosition(bones.middle_01_r.matrixWorld)
        stick.position.z += 0.02
        stick.scale.setScalar(size * (look.lanky ? 0.85 : 1))
        stick.rotation.set(0, 0, hangs ? 0 : Math.sin(figure.root.rotation.y) * (-0.05 - 0.25 * k))
      }
    }
    // A violin, as Chámel has
    if (look.violin) {
      const played = wearOn(figure, 'spine_03', violin(), [0.05, 1.55, 0.1], [1.42, 0, -0.16])
      const stick = bow()
      scene.add(stick)
      actor.things.push(stick)
      actor.instrument = [played, stick]
      const [neck, string, hand, pole] = many(4, () => new Vector3())
      figure.tweak = (t) => {
        const k = actor.playing?.(t) ?? 0
        played.visible = stick.visible = k > 0.5
        if (k <= 0.5) return
        neck.set(0, 0.5, -0.02).applyMatrix4(played.matrixWorld)
        string.set(0, 0.24, 0.05).applyMatrix4(played.matrixWorld)
        figure.lead('l', neck, pole.copy(neck).add(hand.set(0, -0.6, -0.2)))
        const way = Math.sign(Math.sin(figure.root.rotation.y)) || 1
        const stroke = 0.17 * Math.sin(t * 2.6)
        const [x, y] = [-0.42 * way, -0.9]
        hand.set(string.x + x * (0.3 + stroke), string.y + y * (0.3 + stroke), string.z + 0.12)
        figure.lead('r', hand, pole.set(string.x - 0.3 * way, string.y - 0.9, string.z + 0.5))
        stick.position.copy(hand)
        stick.rotation.set(0, 0, Math.atan2(x, -y))
      }
    }
    return actor
  }
}

const women = ['SURVIVOR', 'KIRA', 'FLAY', 'BONESEEKER', 'CALITHA', 'WIDOW', 'SARETHA', 'PEDDLER', 'PEDDLER_REVEALED', 'DRYAD', 'OLD_WOMAN', 'QUEEN', 'MATRIARCH', 'AMARA', 'FELLCREST', 'ELDRINA', 'ANTHRACIA', 'AVALLA', 'LOVER', 'SHIPPER', 'SCOUT', 'RESEARCHER', 'KEEPER', 'KESTRELL', 'NONNA', 'NONNA_ROUSED', 'CAPTAIN']
// Their stiff collars stick out like plates when they are seen this close
const plain = (look) => ({ ...look, tone: undefined, collar: undefined })
const look = (name, more) => ({ ...plain(LOOKS[name]), woman: women.includes(name), ...more })
// By the names in the flat cast, in lower case: 'hanged_king', 'pirates.1' for the second of several
const made = new Map()
export function called(name) {
  if (!made.has(name)) {
    const [key, i] = name.split('.')
    const NAME = key.toUpperCase()
    const base = SPECIAL[key]?.(+i || 0) ?? (i === undefined ? look(NAME) : { ...plain(LOOKS[NAME][+i % LOOKS[NAME].length]), seed: 40 + (+i) * 7 })
    made.set(name, dressed(base))
  }
  return made.get(name)
}

// A tail that curls up behind them
const lash = (long) => (p, { hip: [x, y] }) => { let [px, py] = [x - 3, y + 3]; for (let i = 0; i < 16; i++) { const k = i / 16; const a = 0.5 - 2.3 * k ** 1.6; const [nx, ny] = [px - Math.cos(a) * (long / 15), py + Math.sin(a) * (long / 15)]; p.limb([px, py], [nx, ny], 1.9 - 0.9 * k + (k > 0.85 ? 0.5 : 0), 1.85 - 0.9 * k + (k > 0.8 ? 0.4 : 0)); [px, py] = [nx, ny] } }
const DARK_ONES = { child: true }
const SPECIAL = {
  hanged_king: () => ({ ...look('HANGED_KING'), noose: true, crown: undefined }),
  ruler: () => ({ ...look('HANGED_KING'), crown: (p, q) => p.poly([[6, -7], [9, -15], [4, -11], [1, -18], [-3, -11.4], [-9, -15], [-8, -6]].map(q)) }),
  steward: () => ({ height: 66, build: 0.86, hat: 'hood', robe: 1, sleeves: true, seed: 260 }),
  crowned_queen: () => ({ ...look('QUEEN'), crown: (p, q) => p.poly([[7, -6], [10, -13], [5, -10.6], [3, -18], [-1, -11], [-5, -16], [-6, -9.6], [-11, -11], [-8, -5]].map(q)) }),
  sister: () => ({ ...look('MARIGOLD'), height: 39, seed: 152, hat: 'long', hair: 20, apron: false, held: null, woman: true }),
  corben: () => ({ ...look('CORBEN'), cat: true, height: 64, build: 1.24, held: 'greataxe', pads: true, behind: lash(46) }),
  // The princess of the Emerald Jungle
  kalila: () => ({ height: 58, build: 0.86, seed: 301, cat: true, slender: true, woman: true, robe: 1, sleeves: true, behind: lash(52), crown: (p) => { p.poly([[6.4, -7], [4.6, -9.8], [0, -10.6], [-4.8, -8.6], [-4.6, -7.6], [0, -9.2], [4, -8.6]]); for (const [x, y, l] of [[4.8, -9.6, 4.6], [2, -10.4, 6.6], [-1, -10.2, 4.8]]) p.poly([[x - 1, y + 0.6], [x + 0.4, y - l], [x + 1.2, y + 0.4]]) } }),
  // They all shave their heads, and most of them are women
  voice: (i) => ({ height: [58, 55, 60, 56][i % 4], build: [0.9, 0.86, 0.98, 0.9][i % 4], seed: 310 + i * 7, robe: 1, sleeves: true, cape: i % 2 ? 0 : 50, woman: i % 4 !== 2 }),
  boneseeker: () => ({ ...look('BONESEEKER'), hat: undefined }),
  old_woman: () => ({ ...look('OLD_WOMAN'), held: null }),
  varrox: () => ({ ...look('VARROX'), held: 'falchion' }),
  striker: () => ({ height: 56, build: 1.02, seed: 34, hat: 'short', robe: 0.3, held: 'sword' }),
  goblin: () => ({ height: 36, build: 1.15, seed: 141, face: 'kobold', robe: 0.1, held: 'knife' }),
  goblin_queen: () => ({ height: 48, build: 1.5, seed: 142, face: 'kobold', robe: 0.8, woman: true, held: 'staff', crown: LOOKS.QUEEN.crown }),
  servant: () => ({ height: 54, seed: 34, hat: 'short', robe: 0.3 }),
  little_odd: () => ({ ...DARK_ONES, height: 36, seed: 7, hat: 'short', robe: 0.3 }),
  odds_mother: () => ({ height: 54, seed: 232, hat: 'bun', robe: 0.95, woman: true }),
  raider: () => ({ ...look('SOLDIER'), height: 66, build: 1.35, face: 'orc', cape: 50, held: 'sword' }),
  friend_bard: () => ({ height: 56, build: 0.9, seed: 231, hat: 'shaggy', robe: 0.2, coat: 0.6, violin: true }),
}
