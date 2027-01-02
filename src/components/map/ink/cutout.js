import { BufferAttribute, BufferGeometry, CustomBlending, DoubleSide, Group, LinearFilter, LinearMipmapLinearFilter, MaxEquation, Mesh, OneFactor, Quaternion, RedFormat, ShaderMaterial, Texture, Vector2, Vector3, Vector4 } from 'three'
import CUTOUTS from './cutouts.json'
import { buildFigure, clamp, ease, lerp, turning } from './figure'
import { air } from './ink'
import { grip, sword } from './props'
import { breezeAt } from './soft'

// Shadow puppets in the true sense: a drawn silhouette, cut into parts by
// scripts/build-ink-cutouts.mjs, on a skeleton that nobody sees. The skeleton does what it
// does for everybody else. The parts lie in the picture between its joints and bend there.
// Whoever stands still eases into the very pose of the drawing.
//
// Everything here is thought of as looking to the right, in metres with the ground at 0,
// and turned over when they look to the left.
//
// A flat puppet cannot turn around without looking like a card. So it does that inside the
// ink: for a moment there are two of them, one looking each way, and a stroke of a brush
// goes across them, from the head down, that wipes out the one and paints the other. In the
// middle they are both there, so nobody ever vanishes. Cloth swings round after them.

const FLOOR = 0.015
const sub = (a, b) => [a[0] - b[0], a[1] - b[1]]
const angle = ([x, y]) => Math.atan2(y, x)
const long = ([x, y]) => Math.hypot(x, y)
const turnTo = (a, b, k) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * k
const smooth = (a, b, v) => ease((v - a) / (b - a))

const pictures = new Map()
function picture(name) {
  if (!pictures.has(name)) {
    pictures.set(name, new Promise((done, fail) => { const img = new Image(); img.onload = () => done(img); img.onerror = () => fail(new Error(`no ${name}.webp`)); img.src = `/ink/cutouts/${name}.webp` }))
    pictures.get(name).catch(() => pictures.delete(name))
  }
  return pictures.get(name)
}
// Before the first of them comes on
const drawn = {}
export const loadCutouts = () => Promise.all(Object.keys(CUTOUTS).map(async (name) => { drawn[name] = await picture(name) }))

// Parts of a silhouette on a canvas, where they are in its drawing, for a picture of somebody
const pasted = new Map()
export function paste(c, names, tone) {
  for (const name of names) {
    const sheet = Object.keys(CUTOUTS).find((k) => CUTOUTS[k].parts[name])
    const { size, scale, parts: { [name]: { at, box: [x, y, w, h] } } } = CUTOUTS[sheet]
    const key = `${name} ${tone}`
    if (!pasted.has(key)) {
      const [across, down] = [Math.min(size[0] - at[0], Math.round(w * scale)), Math.min(size[1] - at[1], Math.round(h * scale))]
      const aside = document.createElement('canvas')
      aside.width = across
      aside.height = down
      const g = aside.getContext('2d', { willReadFrequently: true })
      g.fillStyle = tone; g.fillRect(0, 0, 1, 1)
      const [red, green, blue] = g.getImageData(0, 0, 1, 1).data
      g.drawImage(drawn[sheet], ...at, across, down, 0, 0, across, down)
      const picture = g.getImageData(0, 0, across, down)
      for (let i = 0; i < picture.data.length; i += 4) { const a = picture.data[i]; picture.data.set([red, green, blue, a], i) }
      g.putImageData(picture, 0, 0)
      pasted.set(key, aside)
    }
    // Also where the soft spots of the flat scenes are left out (see drawn.js)
    CanvasRenderingContext2D.prototype.drawImage.call(c, pasted.get(key), x, y, w, h)
  }
}

// Only how dark it is counts, so one channel will do
const sheets = new WeakMap()
function mapFor(img) {
  if (!sheets.has(img)) {
    const t = new Texture(img)
    Object.assign(t, { format: RedFormat, premultiplyAlpha: true, minFilter: LinearMipmapLinearFilter, magFilter: LinearFilter, generateMipmaps: true, unpackAlignment: 1, needsUpdate: true })
    // Drawn for this stage alone: once it is on its way to the screen, the canvas is not needed
    if (img.getContext) t.onUpdate = () => { img.width = img.height = 1; t.onUpdate = null }
    sheets.set(img, t)
  }
  return sheets.get(img)
}

const NOISE = 'float hash(vec2 p) { return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); } float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + 1.), f.x), f.y); }'
// uTurn: the middle of them, which way the brush goes, how far it is, and how large they
// are. uSide: 1 for the one it paints, -1 for the one it wipes out, 0 when nobody turns.
// uGone: how far somebody has come apart into threads of ink, 0 to 1, from the head down, where the ground
// is, how large they are, and towards where it is drawn.
// uStiff: a blade or a staff, that is carried round. uCloth: hangs loose, and changes over all at once while it swings past the body.
const material = (map) => new ShaderMaterial({
  side: DoubleSide, transparent: true, depthWrite: false, depthTest: false, blending: CustomBlending, blendEquation: MaxEquation, blendSrc: OneFactor, blendDst: OneFactor,
  uniforms: { ...air, uFoot: { value: new Vector2(-99, 0.1) }, uDensity: { value: 1 }, uShown: { value: 1 }, tMap: { value: map }, uTurn: { value: new Vector4() }, uSide: { value: 0 }, uStiff: { value: 0 }, uCloth: { value: 0 }, uLow: { value: 0 }, uGone: { value: new Vector4(0, 0, 1, 0) }, uDrawn: { value: new Vector2() } },
  vertexShader: `
    uniform vec4 uTurn, uGone; uniform vec2 uDrawn; uniform float uSide, uStiff, uCloth, uLow, uTime; varying vec2 vUv, vRest; varying vec3 vV; varying float vFront, vSeed, vGone;
    ${NOISE}
    void main() {
      vUv = uv; vec3 p = position; vFront = 0.; vSeed = 0.;
      if (uSide != 0.) {
        float across = (p.x - uTurn.x) * uTurn.y / uTurn.w, high = clamp((p.y - uLow) / (1.8 * uTurn.w), 0., 1.);
        // The head first, the feet last
        float k = clamp(uTurn.z * 1.5 - .5 * (1. - high), 0., 1.);
        // Slowly over the body, quickly over whatever sticks out far beyond it
        float u = k * k * (3. - 2. * k) * 2. - 1.;
        vFront = across - .6 * u - .7 * u * u * u * u * u;
        vSeed = high;
        // Wet ink goes along with the brush
        float wet = exp(-vFront * vFront / .035) * sin(3.1416 * k) * (1. - uCloth * .5) * (1. - uStiff) * smoothstep(.8, .35, abs(across));
        vec2 q = vec2(p.y, p.x) / uTurn.w;
        p.x += uTurn.y * uTurn.w * wet * (.16 * noise(q * vec2(9., 4.)) - .045);
        p.y += uTurn.w * wet * .05 * (noise(q.yx * 7. + 3.) - .5);
      }
      vRest = p.xy; vGone = 0.;
      if (uGone.x > 0.) {
        vec2 into = vec2(uGone.w, uDrawn.x);
        // From the head down, or whatever is nearest to where they are drawn
        float high = mix(clamp((p.y - uGone.y) / (1.8 * uGone.z), 0., 1.), 1. - clamp(distance(p.xy, into) / (1.7 * uGone.z), 0., 1.), uDrawn.y);
        vGone = clamp(uGone.x * 1.7 - .7 * (1. - high), 0., 1.);
        float g = vGone * vGone;
        p.x += g * ((uGone.w - p.x) * .2 + .6 * (noise(vec2(p.y * 3. + uTime * .25, p.x * 5.)) - .5) + .14 * sin(p.y * 7. - vGone * 5. + p.x * 9.));
        p.y += g * uGone.z * (.5 + .8 * noise(vec2(p.x * 9., p.y * 2. + 4.))) * (1. - uDrawn.y);
        p.xy = mix(p.xy, into, uDrawn.y * smoothstep(.1, 1., vGone) * .96);
      }
      vec4 mv = modelViewMatrix * vec4(p, 1.); vV = -mv.xyz; gl_Position = projectionMatrix * mv;
    }`,
  fragmentShader: `
    uniform sampler2D tMap; uniform float uDensity, uShown, uNear, uHaze, uSide, uStiff, uCloth; uniform vec2 uFoot; uniform vec4 uTurn; varying vec2 vUv, vRest; varying vec3 vV; varying float vFront, vSeed, vGone;
    ${NOISE}
    void main() {
      float d = texture2D(tMap, vUv).r * uDensity * uShown * exp(-max(0., length(vV) - uNear) * uHaze) * smoothstep(uFoot.x, uFoot.x + uFoot.y, cameraPosition.y - vV.y);
      if (uSide != 0.) {
        vec2 q = vec2(-vV.x, vSeed * 1.8) / uTurn.w;
        float rough = noise(q * vec2(9., 15.)) * .65 + noise(q * vec2(26., 44.)) * .35 - .5;
        float body = vFront + rough * .24;
        float cloth = mix((.5 - smoothstep(.34, .8, uTurn.z)) * 1.1 + rough * .55, .5 - smoothstep(.38, .52, uTurn.z), uStiff);
        // Both of them overlap a little, so that it stays dark in between
        d *= smoothstep(-.09, .05, mix(body, cloth, uCloth) * -uSide + .05);
      }
      if (vGone > 0.) {
        float thread = noise(vec2(vRest.x * 46. + 3. * noise(vRest * 6.), vRest.y * 5.)) * .7 + noise(vec2(vRest.x * 110., vRest.y * 11.)) * .3;
        d *= smoothstep(vGone * 1.1 - .2, vGone * 1.1 - .02, thread) * (1. - smoothstep(.82, 1., vGone));
      }
      gl_FragColor = vec4(vec3(d), 1.);
    }`,
})

// One part, that bends along its joints
class Part {
  constructor(name, sheet, map, metres, cell = 13, turned = false) {
    // Turned over, with what was above it underneath
    this.over = turned ? -1 : 1
    const { at, box: [bx, by, w, h], joints } = sheet.parts[name]
    this.metres = metres
    this.joints = joints.map(([x, y]) => [x * metres, -y * metres])
    const [nx, ny] = [Math.max(3, Math.round(w / cell)), Math.max(3, Math.round(h / cell))]
    this.rest = []
    const [uv, index] = [[], []]
    for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) {
      const [u, v] = [i / nx, j / ny]
      this.rest.push([(bx + u * w) * metres, -(by + v * h) * metres])
      uv.push((at[0] + u * w * sheet.scale) / sheet.size[0], 1 - (at[1] + v * h * sheet.scale) / sheet.size[1])
      if (i < nx && j < ny) { const a = j * (nx + 1) + i; index.push(a, a + 1, a + nx + 1, a + 1, a + nx + 2, a + nx + 1) }
    }
    const bones = this.joints.length - 1
    const ways = Array.from({ length: bones }, (_, i) => { const d = sub(this.joints[i + 1], this.joints[i]); const l = long(d) || 1; return { l, x: d[0] / l, y: d[1] / l } })
    this.ways = ways
    this.angles = ways.map(({ x, y }) => Math.atan2(y, x))
    this.lengths = ways.map(({ l }) => l)
    // How much each piece of it belongs to every bone, softly around the joints
    const soft = Math.min(...ways.map(({ l }) => l)) * 0.3
    this.points = this.rest.map((p) => {
      let left = 1
      const list = []
      for (let i = 0; i < bones; i++) {
        let next = 0
        if (i < bones - 1) { const [a, b] = [ways[i], ways[i + 1]]; const m = Math.hypot(a.x + b.x, a.y + b.y) || 1; const d = sub(p, this.joints[i + 1]); next = smooth(-soft, soft, (d[0] * (a.x + b.x) + d[1] * (a.y + b.y)) / m) }
        const w = left * (1 - next)
        if (w > 0.002) { const d = sub(p, this.joints[i]); list.push([i, w, d[0] * ways[i].x + d[1] * ways[i].y, -d[0] * ways[i].y + d[1] * ways[i].x]) }
        left *= next
      }
      return list
    })
    const geometry = new BufferGeometry()
    this.at = new Float32Array(this.rest.length * 3)
    geometry.setAttribute('position', new BufferAttribute(this.at, 3))
    geometry.setAttribute('uv', new BufferAttribute(new Float32Array(uv), 2))
    geometry.setIndex(index)
    this.mesh = new Mesh(geometry, material(map))
    this.mesh.frustumCulled = false
  }

  // The one that looks the other way, while they turn
  other() {
    if (this.twin) return this.twin
    const { geometry, material: own, layers, parent } = this.mesh
    const mine = new BufferGeometry()
    mine.setAttribute('position', new BufferAttribute(new Float32Array(this.at.length), 3))
    mine.setAttribute('uv', geometry.attributes.uv)
    mine.setIndex(geometry.index)
    this.twin = new Mesh(mine, material(own.uniforms.tMap.value))
    // Just as dark, always
    for (const name of ['uDensity', 'uShown', 'uFoot', 'uTurn', 'uStiff', 'uCloth', 'uLow']) this.twin.material.uniforms[name] = own.uniforms[name]
    this.twin.frustumCulled = false
    this.twin.layers.mask = layers.mask
    parent.add(this.twin)
    return this.twin
  }

  // Where a point of the drawing is, with the joints at `line`. wide: how much wider than
  // drawn it is at each of them
  place(list, line, wide) {
    let [x, y] = [0, 0]
    for (const [i, w, along, across] of list) {
      const [a, b] = [line[i], line[i + 1]]
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1e-6
      const [dx, dy] = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]
      const { l: was } = this.ways[i]
      // Only the bone itself is stretched, not what sticks out beyond it
      const u = along < 0 ? along : along > was ? l + along - was : (along * l) / was
      const off = (wide ? across * lerp(wide[i], wide[i + 1], clamp(u / l)) : across) * this.over
      x += w * (a[0] + dx * u - dy * off)
      y += w * (a[1] + dy * u + dx * off)
    }
    return [x, y]
  }

  // Lays it down: to the world with out(x, y)
  // turn: { at: the middle of them, f: how they look now, dir, k, low, size } while they turn
  lay(line, out, z, shown, wide, floor = -99, cloth = false) {
    this.mesh.visible = shown > 0.01
    const { turn } = this.set
    const turns = this.mesh.visible && turn.k < 1
    if (this.twin) this.twin.visible = turns
    if (!this.mesh.visible) return
    const { uniforms } = this.mesh.material
    uniforms.uShown.value = Math.min(1, shown)
    const put = (at, joints, to) => this.points.forEach((list, i) => { const [x, y] = this.place(list, joints, wide); const o = i * 3; at[o] = to(x); at[o + 1] = Math.max(floor, y); at[o + 2] = z })
    put(this.at, line, out)
    this.mesh.geometry.attributes.position.needsUpdate = true
    uniforms.uSide.value = 0
    if (this.looks && this.looks !== this.set.f) this.mesh.visible = false
    if (!turns) return
    const twin = this.other()
    twin.visible = true
    // Cloth is where it is, and only its outline turns over
    put(twin.geometry.attributes.position.array, cloth ? line.map(([x, y]) => [turn.f * (turn.twin(0) - out(x)), y]) : line, turn.twin)
    twin.geometry.attributes.position.needsUpdate = true
    uniforms.uSide.value = turn.f === turn.dir ? 1 : -1
    twin.material.uniforms.uSide.value = -uniforms.uSide.value
    uniforms.uTurn.value.set(turn.at, turn.dir, turn.k, turn.size)
    uniforms.uCloth.value = cloth ? 1 : 0
    uniforms.uLow.value = turn.low
    if (this.looks && this.looks === turn.f) twin.visible = false
  }
}

// What hangs from them: coat tails, a cape, a skirt. Every joint is drawn back to where it
// hangs in the drawing, the lower the more slowly.
const SPRING = [0, 95, 52, 30, 20]
const SWING = 0.95 // radians
class Tail {
  constructor(part, stiff = 1) { this.part = part; this.stiff = stiff; this.at = part.joints.map(() => [0, 0]); this.speed = part.joints.map(() => [0, 0]); this.last = null }

  // size: of whoever wears it. Wind and speed are in metres, and would be a storm to somebody as small
  // as a thumb, seen from far away: they get no more of it than their share
  step(t, goal, floor, size = 1) {
    const share = size < 0.5 ? size : 1
    const far = this.last === null || t < this.last || t > this.last + 0.4 || long(sub(goal[0], this.at[0])) > 0.45
    if (far) { this.at = goal.map((g) => [...g]); this.speed = goal.map(() => [0, 0]); this.last = t; return }
    const was = this.at[0]
    if (share < 1) for (let i = 1; i < goal.length; i++) for (let k = 0; k < 2; k++) this.at[i][k] += (1 - share) * (goal[0][k] - was[k])
    const n = Math.max(1, Math.ceil((t - this.last) / (1 / 90)))
    const h = (t - this.last) / n
    this.last = t
    if (h <= 0) return
    for (let s = 1; s <= n; s++) for (let i = 1; i < goal.length; i++) {
      const [p, v] = [this.at[i], this.speed[i]]
      const lag = (1 - s / n) * 1
      const wind = breezeAt(p[0], p[1], t)
      for (let k = 0; k < 2; k++) { const g = goal[i][k] - (goal[0][k] - was[k]) * lag * share; v[k] += (SPRING[i] * this.stiff * (g - p[k]) - 7.5 * (v[k] - wind[k] * share * i * 0.5)) * h; p[k] += v[k] * h }
      if (p[1] < floor) { p[1] = floor; v[1] = 0; v[0] *= 0.7 }
    }
    this.at[0] = [...goal[0]]
  }

  // How it looks: cloth and hair do not stretch, and however fast somebody runs or falls, they swing
  // out from how they hang, but never stand straight out like a banner
  seen(goal, floor) {
    const line = [this.at[0]]
    for (let i = 1; i < goal.length; i++) {
      const [hangs, flies] = [sub(goal[i], goal[i - 1]), sub(this.at[i], this.at[i - 1])]
      const [l, far] = [long(hangs), long(flies)]
      const off = far > 1e-5 && l > 1e-5 ? turnTo(0, angle(flies) - angle(hangs), 1) : 0
      const a = angle(hangs) + SWING * Math.sin(off) // back to nothing on the far side, where left becomes right
      const long1 = l * clamp(far / (l || 1), 0.8, 1.08)
      const [x, y] = line[i - 1]
      line.push([x + Math.cos(a) * long1, Math.max(floor, y + Math.sin(a) * long1)])
    }
    return line
  }
}

// How much one of these movements shows at a moment, 0 to 1
const showing = (acts, t, kind) => {
  let n = 0
  while (n < acts.length - 1 && acts[n + 1][0] <= t) n++
  const now = +kind.test(acts[n][1])
  return n ? lerp(+kind.test(acts[n - 1][1]), now, ease((t - acts[n][0]) / (acts[n][2]?.blend ?? 0.25))) : now
}

// How thick an arm is in the drawing, above and below the elbow, in its pixels. The far one is
// often half hidden behind the body, so that there is only a sliver of it to move
const measured = new Map()
function girthOf(name, sheet, img) {
  if (measured.has(name)) return measured.get(name)
  const { at, box: [bx, by, w, h], joints } = sheet.parts[name]
  const [across, down] = [Math.ceil(w), Math.ceil(h)]
  const aside = document.createElement('canvas')
  aside.width = across
  aside.height = down
  const g = aside.getContext('2d', { willReadFrequently: true })
  g.drawImage(img, ...at, w * sheet.scale, h * sheet.scale, 0, 0, w, h)
  const { data } = g.getImageData(0, 0, across, down)
  const there = (x, y) => { const [u, v] = [Math.round(x - bx), Math.round(y - by)]; return u >= 0 && v >= 0 && u < across && v < down && data[(v * across + u) * 4] > 90 }
  const girth = [0, 1].map((i) => {
    const [a, b] = [joints[i], joints[i + 1]]
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1
    const [nx, ny] = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]
    const found = [0.3, 0.42, 0.54, 0.66, 0.78].map((u) => {
      const [x, y] = [lerp(a[0], b[0], u), lerp(a[1], b[1], u)]
      let start = 0
      while (start < l && !there(x + nx * start, y + ny * start)) start = start <= 0 ? 1 - start : -start
      let [lo, hi] = [start, start]
      while (there(x + nx * (lo - 1), y + ny * (lo - 1))) lo--
      while (there(x + nx * (hi + 1), y + ny * (hi + 1))) hi++
      return hi - lo + 1
    }).sort((p, q) => p - q)
    return found[2]
  })
  measured.set(name, girth)
  return girth
}
// How thick they should at least be when they move, in metres, for somebody of full size
const ARM = [0.118, 0.092]

// spec: metres to a pixel, its size, and which part is what. See PUPPETS.
export function cutout(pack, scene, spec, { light = false } = {}) {
  // Drawn by hand, or by the tailor (see tailor.js)
  const sheetOf = (name) => { if (spec.sheet?.parts[name]) return [spec.sheet, mapFor(spec.sheet.picture)]; const s = Object.keys(CUTOUTS).find((k) => CUTOUTS[k].parts[name]); return [CUTOUTS[s], mapFor(drawn[s])] }
  const m = spec.metres
  const { size = 1 } = spec
  const group = new Group()
  // own: how large the tailor's units are, for somebody who also has parts drawn by hand
  const about = { turn: { k: 1 }, parts: [] } // whether they are turning around, for all their parts
  const part = (name, scale = spec.sheet?.parts[name] ? spec.own ?? 1 : 1, turned) => { const p = new Part(name, ...sheetOf(name), m * scale, light ? 26 : 13, turned); p.set = about; about.parts.push(p); group.add(p.mesh); return p }
  // How much wider than drawn an arm is while it moves, at the shoulder, elbow, wrist and tips
  const wideOf = (name, scale) => {
    if (spec.sheet?.parts[name]) return undefined
    const [upper, fore] = girthOf(name, CUTOUTS[Object.keys(CUTOUTS).find((k) => CUTOUTS[k].parts[name])], drawn[Object.keys(CUTOUTS).find((k) => CUTOUTS[k].parts[name])]).map((girth, i) => Math.min(2.4, Math.max(1, (ARM[i] * size * (spec.body === 'woman' ? 0.8 : 1)) / (girth * m * scale))))
    // Not at the shoulder: what is cut off square there would stick out of the chest
    return upper > 1.04 || fore > 1.04 ? [1, (upper + fore) / 2, 1 + (fore - 1) * 0.45, 1] : undefined
  }
  const torso = part(spec.torso)
  const head = part(spec.head, spec.headScale)
  const armsOf = (spec) => Object.fromEntries(['r', 'l'].map((side) => [side, { pocketed: spec.arms[side].pocketed, still: spec.arms[side].still && part(spec.arms[side].still, spec.arms[side].scale), other: spec.arms[side].other && part(spec.arms[side].other), moves: part(spec.arms[side].moves, spec.arms[side].reach, spec.arms[side].turned), rest: spec.arms[side].rest, hidden: spec.arms[side].hidden, stick: spec.arms[side].stick && part(spec.arms[side].stick), tells: spec.arms[side].tells, led: spec.arms[side].led, at: spec.shoulders[side].map((v, i) => v * m * (i ? -1 : 1)), wide: wideOf(spec.arms[side].moves, spec.arms[side].reach ?? 1) }]))
  const arms = armsOf(spec)
  // The bow of a violin is stiff, and as sharp as a staff
  if (arms.r.stick) { arms.r.stick.mesh.layers.set(1); arms.r.stick.mesh.material.uniforms.uStiff.value = 1 }
  // Who is not the same from both sides, such as somebody with one hand: other arms when they look left
  const mirrored = spec.mirrored && armsOf(spec.mirrored)
  if (mirrored) for (const [set, looks] of [[arms, 1], [mirrored, -1]]) for (const side of ['r', 'l']) set[side].moves.looks = looks
  const legs = Object.fromEntries(['r', 'l'].map((side) => [side, { leg: part(spec.legs[side].leg, spec.legs[side].scale), still: part(spec.legs[side].still, spec.legs[side].scale), moves: part(spec.legs[side].moves, spec.legs[side].scale), at: spec.hips?.[side].map((v, i) => v * m * (i ? -1 : 1)), stance: spec.legs[side].stance ?? 0 }]))
  const tails = (spec.tails ?? []).map((set) => ({ ...set, shift: set.shift && [set.shift[0] * m, -set.shift[1] * m], tail: new Tail(part(set.part, set.scale), set.stiff), half: set.half?.map((v) => v * m) }))
  for (const { tail, thin } of tails) if (thin) tail.part.mesh.material.userData.thin = thin
  const fixed = (spec.fixed ?? []).map((set) => ({ ...set, part: part(set.part, set.scale), at: set.at?.map(([x, y]) => [x * m, -y * m]) }))
  const staff = spec.staff && part(spec.staff.part, spec.staff.scale)
  if (staff) staff.mesh.layers.set(1)
  for (const one of [staff, ...fixed.map((set) => set.part)]) if (one) one.mesh.material.uniforms.uStiff.value = 1
  const staffScale = spec.staff && (spec.staff.scale ?? spec.own)
  const held = spec.held && part(spec.held.part, spec.held.scale)
  const worn = spec.held?.worn && part(spec.held.part, spec.held.scale)
  // Somebody with two of them: the other one on their back, and in their other hand
  const [second, twin] = spec.held?.second ? [part(spec.held.second, spec.held.scale), part(spec.held.part, spec.held.scale)] : []
  for (const one of [held, worn, second, twin]) if (one) { one.mesh.layers.set(1); one.mesh.material.uniforms.uStiff.value = 1 }
  scene.add(group)

  // A skeleton of the same proportions
  const bare = buildFigure(pack, { body: spec.body, size: spec.size })
  const has = (name) => bare.bones[name].position.length() * spec.size
  const share = (want, ...names) => { const k = want / names.reduce((sum, n) => sum + has(n), 0); return Object.fromEntries(names.map((n) => [n, k])) }
  const mean = (...list) => list.reduce((a, b) => a + b, 0) / list.length
  const stretch = {}
  for (const side of ['l', 'r']) {
    const [thigh, calf] = [0, 1].map((i) => mean(legs.r.leg.lengths[i], legs.l.leg.lengths[i]))
    const { moves } = arms[side]
    Object.assign(stretch, { [`calf_${side}`]: thigh / has(`calf_${side}`), [`foot_${side}`]: calf / has(`foot_${side}`), [`lowerarm_${side}`]: moves.lengths[0] / has(`lowerarm_${side}`), [`hand_${side}`]: moves.lengths[1] / has(`hand_${side}`) })
  }
  Object.assign(stretch, share(torso.lengths[0] + torso.lengths[1], 'spine_01', 'spine_02', 'spine_03', 'neck_01'))
  const figure = buildFigure(pack, { body: spec.body, size: spec.size, stretch })

  const p = new Vector3()
  const at = (name) => { p.setFromMatrixPosition(figure.bones[name].matrixWorld); return [p.x, p.y] }
  const [q, r] = [new Quaternion(), new Quaternion()]
  figure.root.updateMatrixWorld(true)
  const upright = figure.bones.Head.getWorldQuaternion(new Quaternion()).invert()
  const LIMBS = [['back', 'pelvis', 'spine_03'], ['chest', 'spine_03', 'neck_01'], ...['l', 'r'].flatMap((s) => [[`upper_${s}`, `upperarm_${s}`, `lowerarm_${s}`], [`lower_${s}`, `lowerarm_${s}`, `hand_${s}`], [`hand_${s}`, `hand_${s}`, `middle_01_${s}`], [`thigh_${s}`, `thigh_${s}`, `calf_${s}`], [`calf_${s}`, `calf_${s}`, `foot_${s}`], [`foot_${s}`, `foot_${s}`, `ball_${s}`]])]
  // Which way every bone goes in the picture, and how long it looks
  const read = (f) => {
    const [way, flat] = [Math.sign(f) || 1, Math.max(0.4, Math.abs(f))]
    const found = Object.fromEntries(LIMBS.map(([name, a, b]) => { const d = sub(at(b), at(a)); d[0] *= way / flat; return [name, { angle: angle(d), long: long(d) }] }))
    figure.bones.Head.getWorldQuaternion(q).multiply(upright)
    p.set(0, 1, 0).applyQuaternion(q)
    found.head = { angle: Math.atan2(p.y, (p.x * way) / flat), long: 0 }
    return found
  }
  // How they stand without a drawing to go by
  figure.path = () => [0, 0, 0, Math.PI / 2]
  figure.acts = [[-99, 'Idle_Loop', { speed: 0, start: 1 }]]
  figure.pose(1)
  figure.gather(0.62)
  const idle = read(1)
  const sole3 = Math.min(at('foot_l')[1], at('foot_r')[1])
  const ankle = Object.fromEntries(['r', 'l'].map((s) => [s, Object.fromEntries(['still', 'moves'].map((k) => { const foot = legs[s][k]; return [k, foot.joints[0][1] - Math.min(...foot.rest.map((v) => v[1])) - 3 * m] }))]))

  const actor = {
    figure, things: [group], cut: true, staff: staff ? staff.mesh : undefined, stoop: spec.stoop ?? 0,
    armed: () => { const w = grip(figure, 'r', sword(spec.held?.long ?? 0.9)); w.traverse((x) => { if (x.isMesh) x.visible = false }); return w },
    // Laid out anew for every picture, once the skeleton has taken its pose
    after(t) {
      if (!group.visible) return
      const { stay } = actor
      const turned = Math.sin(figure.root.rotation.y)
      const f = Math.sign(turned) || 1
      const z = figure.root.position.z
      const now = read(turned)
      // Whoever hangs, hangs straight down from the neck: hands tied behind their back, feet
      // together, and the head down over the chest
      const { hangs } = stay
      if (hangs) {
        const sway = figure.path(t)[4] ?? 0
        const down = -Math.PI / 2 - sway * f
        const set = (name, a) => { now[name] = { angle: a, whole: true } }
        set('back', down + Math.PI + 0.02); set('chest', down + Math.PI - 0.06)
        for (const s of ['r', 'l']) { const k = s === 'r' ? 1 : -1; set(`thigh_${s}`, down + 0.05 * k); set(`calf_${s}`, down - 0.07 + 0.03 * k); set(`foot_${s}`, down + 0.5); set(`upper_${s}`, down - 0.42); set(`lower_${s}`, down + 0.16); set(`hand_${s}`, down + 0.3) }
        now.head = { angle: idle.head.angle - 0.82, long: 0 }
      }
      // Whoever gets up off the ground does so with their arms beside them: seen from the side, an arm that
      // swings round in front of the body shoots out of the chest
      const rises = showing(stay.acts, t, /^LayToIdle/) * ease((Math.sin(now.back.angle) - 0.1) / 0.5)
      if (rises > 0) for (const s of ['r', 'l']) for (const [name, a] of [['upper', -0.34], ['lower', 0.3], ['hand', 0.36]]) {
        const one = now[`${name}_${s}`]
        one.angle = turnTo(one.angle, -Math.PI / 2 + a * (s === 'r' ? 1 : 0.7), rises)
        if (name !== 'hand') one.long = lerp(one.long, 0.27 * size, rises)
      }
      const calm = stay.path.flat?.(t) ? 0 : stay.path.calm ? stay.path.calm(t) : showing(stay.acts, t, /^Idle_/)
      const idles = calm * showing(stay.acts, t, arms.r.tells ? /^Idle_/ : /^Idle_Loop/)
      // A weapon is drawn and put away in a moment, and not from one picture to the next
      const { armedFrom = Infinity, armedTo = -Infinity } = stay
      const wields = held && actor.weapon ? (armedFrom <= stay.from + 0.05 ? +(t >= armedFrom) : ease((t - armedFrom + 0.2) / 0.4)) * (armedTo >= stay.to - 0.05 ? 1 : 1 - ease((t - armedTo + 0.2) / 0.4)) : 0
      const armed = wields > 0.01 ? 1 : 0
      const base = at('pelvis')
      const out = (x) => base[0] + f * x + aside
      const { k: gone = 1, dir = f } = stay.path.looks ? turning(stay.path.looks, t) : {}
      actor.turns = Math.sin(Math.PI * gone)
      // A step with one foot, and then the other
      const steps = { r: Math.sin(Math.PI * clamp(gone / 0.6)) * calm, l: Math.sin(Math.PI * clamp((gone - 0.4) / 0.6)) * calm }
      // Cloth hangs from where the body is, on its way round
      const round = ease((gone - 0.12) / 0.66)
      // Nobody stands right above their hips. While they turn, both of them move over to
      // where the other stands, so that there is one body and not two.
      let [middle, aside] = [0, 0]

      // Which way a bone of a part goes: as the skeleton does, or as in the drawing
      const way = (name, rest, k) => turnTo(now[name].angle, rest + now[name].angle - idle[name].angle, k)
      const reach = (name, rest, k) => now[name].whole ? rest : lerp(Math.max(rest * 0.42, Math.min(rest * 1.12, now[name].long)), rest, k)
      const go = ([x, y], a, l) => [x + Math.cos(a) * l, y + Math.sin(a) * l]

      const P = [0, hangs ? figure.root.position.y - 0.3 * size : base[1]]
      // Whoever stands there for long may breathe: the shoulders go up and down, and a little back
      const breath = stay.breathes ? calm * Math.sin(t * 1.5 + stay.breathes) : 0
      const C = go(P, way('back', torso.angles[0], calm), torso.lengths[0] * (1 + 0.012 * breath))
      const N = go(C, way('chest', torso.angles[1], calm) + 0.014 * breath, torso.lengths[1] * (1 + 0.03 * breath))
      const spine = [P, C, N]
      const nod = now.head.angle - idle.head.angle
      const lean = turnTo(now.chest.angle, torso.angles[1], calm) - torso.angles[1]
      const top = go(N, head.angles[0] + turnTo(lean * 0.4 + nod, nod, 0.75) - (spec.gaze ?? 0), head.lengths[0])
      // Where something of the body is that is not a joint
      const on = (point) => {
        if (!torso.found) torso.found = new Map()
        const key = point.join()
        if (!torso.found.has(key)) {
          const [w0, w1] = torso.ways
          const d = sub(point, torso.joints[1])
          const k = smooth(-0.1, 0.1, d[0] * w1.x + d[1] * w1.y)
          const list = []
          for (const [i, w] of [[0, 1 - k], [1, k]]) if (w > 0.002) { const e = sub(point, torso.joints[i]); const u = i ? w1 : w0; list.push([i, w, e[0] * u.x + e[1] * u.y, -e[0] * u.y + e[1] * u.x]) }
          torso.found.set(key, list)
        }
        return torso.place(torso.found.get(key), spine)
      }

      // And of the head
      const onHead = (point) => { const [w] = head.ways; const d = sub(point, head.joints[0]); return head.place([[0, 1, d[0] * w.x + d[1] * w.y, -d[0] * w.y + d[1] * w.x]], [N, top]) }

      // Legs from the hips
      const stand = {}
      for (const s of ['r', 'l']) {
        const { leg, still, moves } = legs[s]
        const H = on(legs[s].at ?? leg.joints[0])
        const { stance } = legs[s]
        const K = go(H, way(`thigh_${s}`, leg.angles[0] + stance, calm) + 0.3 * steps[s], reach(`thigh_${s}`, leg.lengths[0], calm))
        const A = go(K, way(`calf_${s}`, leg.angles[1] + stance * 0.5, calm) - 0.42 * steps[s], reach(`calf_${s}`, leg.lengths[1], calm))
        const toes = (foot, k) => go(A, way(`foot_${s}`, foot.angles[0], k) - 0.3 * steps[s], foot.lengths[0])
        stand[s] = { line: [H, K, A], still: [A, toes(still, 1)], moves: [A, toes(moves, calm)] }
      }
      // Whatever the hips do, they stand on the ground
      const steady = clamp((Math.sin(now.back.angle) - 0.35) / 0.4)
      const low = Math.min(...['r', 'l'].map((s) => stand[s].line[2][1] - lerp(ankle[s].moves, ankle[s].still, ease(calm))))
      const should = Math.min(at('foot_l')[1], at('foot_r')[1]) - sole3
      const lift = hangs ? 0 : (should - low) * steady
      const up = (line) => line.map(([x, y]) => [x, y + lift])

      if (hangs) aside = figure.root.position.x - base[0] - f * N[0]
      else if (gone < 1) {
        middle = mean(top[0], top[0], N[0], stand.r.line[2][0], stand.l.line[2][0], 0)
        // From where they were put down, the hips lean over with the rest
        const { x: put, y: low } = figure.root.position
        const hips = (base[0] - put) * f
        const over = 2 * dir * (hips + middle) * ease(gone)
        const from = over - 2 * dir * (hips + middle)
        aside = f === dir ? from : over
        about.turn = { at: put - dir * (hips + middle) + over, f, dir, k: gone, low, size, twin: (x) => put - f * (hips + x) + (f === dir ? over : from) }
      } else about.turn = { k: 1 }
      about.f = f
      // On its way round in front of them: where that is, and that place as `lay` wants it
      const swung = (x) => about.turn.at + dir * lerp(-1, 1, round) * (x - middle)
      const back = (x) => (x - base[0] - aside) * f
      const carry = (one, line, much) => one.lay(gone < 1 ? line.map(([x, y]) => [back(swung(x)), y]) : line, out, z + 0.02, much, undefined, undefined, true)

      // Those who lie down lie on the ground, not half in it
      const bed = Math.min(figure.root.position.y - 0.01, at('foot_l')[1] - 0.12 * size, at('foot_r')[1] - 0.12 * size)
      const under = steady < 0.3 ? bed : -99
      torso.lay(up(spine), out, z, 1, undefined, under)
      head.lay(up([N, top]), out, z, 1, undefined, under)
      for (const s of ['r', 'l']) {
        legs[s].leg.lay(up(stand[s].line), out, z, 1)
        legs[s].still.lay(up(stand[s].still), out, z, legs[s].still === legs[s].moves ? 1 : calm * 2)
        legs[s].moves.lay(up(stand[s].moves), out, z, (1 - calm) * 2)
      }

      // Somebody who conducts, larger than life: where the tips of the fingers are led. They are
      // meant to be nearer to us than the flat puppet is, so that is taken into account
      if (typeof actor.hands === 'function') { actor.conducts = [stay, actor.hands]; actor.hands = null }
      const led = {}
      if (actor.conducts?.[0] === stay && actor.eye) for (const [side, [x, y, depth, k, open = 0, , down = 8]] of Object.entries(actor.conducts[1](t))) {
        if (k <= 0 || (staff && side === spec.staff.side && size < 2)) continue
        const { x: ex, y: ey, z: ez } = actor.eye
        const near = (ez - z) / (ez - depth)
        const aim = 0.1 + 0.3 * open - (down * Math.PI) / 180
        const l = arms[side].moves.lengths[2]
        led[side] = [(ex + (x - ex) * near - base[0]) / f - Math.cos(aim) * l, ey + (y - ey) * near - Math.sin(aim) * l, k, 0, 1, aim]
      }
      // Arms, and whatever they are up to
      const wants = actor.wants?.(t) ?? {}
      // A staff is leant on, or raised
      const down = actor.asleep || stay.path.flat?.(t)
      if (staff) { const k = actor.raised?.(t) ?? 0; const y = spec.staff.hangs ? base[1] + 0.16 * size : figure.root.position.y - 0.03 * size + spec.staff.below * m * staffScale; actor.hands = down || (armed && spec.held.part === spec.staff.part) ? null : { [spec.staff.side ?? 'r']: [((spec.staff.out ?? 0.33) + 0.1 * k) * size, y + 0.5 * k * size, 1, spec.staff.turned ?? 0.5, spec.staff.bend] } }
      // On guard, with the blade up in front of them where it is seen
      const guard = armed && !actor.hands ? wields * showing(stay.acts, t, /^Sword_Idle/) : 0
      // Simply standing there it points at the ground
      const eased = armed && !actor.hands ? wields * (spec.held.steady ? 1 - showing(stay.acts, t, /^(Sword|Spell|Death|Hit|Roll)/) : idles) : 0
      const trail = mirrored && f < 0 ? spec.mirrored.trail : spec.held?.trail // the way the blade points when the arm hangs as in the drawing
      const seated = showing(stay.acts, t, /^Sitting/)
      const theirs = {}
      // With both hands on a pickaxe: from 0, over the shoulder, to 1, in the ground
      const dug = armed ? actor.digs?.(t) : undefined
      // With one hand on a hammer: from 0, above the head, to 1, on the anvil. The other holds what lies there.
      const struck = armed ? actor.hammers?.(t) : undefined
      const pick = dug !== undefined ? lerp(2.2, -0.98, dug) : struck !== undefined ? lerp(1.62, -0.13, struck) : undefined
      if (struck !== undefined) {
        const [X, Y] = on(arms.r.at)
        const arc = Math.sin(Math.PI * struck)
        actor.hands = { r: [X + lerp(0.12, 0.34, struck) * size + 0.12 * arc * size, Y + lift + lerp(0.3, -0.5, struck) * size, 1], l: [X + 0.5 * size, Y + lift - 0.5 * size, 1] }
      }
      if (dug !== undefined) {
        const [X, Y] = on(arms.r.at)
        const arc = Math.sin(Math.PI * dug)
        const grasp = [X + lerp(0.02, 0.4, dug) * size + 0.16 * arc * size, Y + lift + lerp(0.16, -0.42, dug) * size]
        // The other one lower down the haft
        actor.hands = { r: [...grasp, 1], l: [...go(grasp, pick + Math.PI, 0.2 * size), 1] }
      }
      for (const own of mirrored ? [arms, mirrored] : [arms]) {
        const mine = own === mirrored
        // The weapon goes with the hand of those we see
        const hands = mirrored && mine !== (f < 0) ? {} : theirs
        for (const s of ['r', 'l']) {
          const set = own[s]
          // In their pockets, whatever the rest of them does
          if (set.pocketed) {
            hands[s] = set.moves.joints.map(on)
            set.moves.lay(up(hands[s]), out, z + 0.01, 1)
            continue
          }
          const S = on(set.at)
          const read2 = clamp(wants[s] ?? 0)
          const rest = s === 'r' && armed && !trail ? idles * (1 - wields) : idles
          const lay = (one, k, shown) => {
            if (!one) return null
            const line = [S]
            const stroke = set.tells && one === set.still ? showing(stay.acts, t, /^Idle_Talk/) * (0.09 * Math.sin(t * 1.7) + 0.04 * Math.sin(t * 2.9)) : 0
            ;['upper', 'lower', 'hand'].slice(0, one.lengths.length).forEach((name, i) => line.push(go(line[i], way(`${name}_${s}`, one === set.moves && set.rest ? set.rest[i] : one.angles[i], k) + stroke * i, name === 'hand' ? one.lengths[i] : reach(`${name}_${s}`, one.lengths[i], k))))
            // Playing an instrument, the hands are where that is
            const natural = led[s] ?? actor.hands?.[s] ?? (s === 'r' && eased > 0.01 && !trail ? [S[0] + 0.16 * size, S[1] + lift - 0.56 * size, eased, 0.1] : s === 'r' && guard > 0.01 ? [S[0] + 0.36 * size, S[1] + lift - 0.4 * size, guard, 0.5] : null)
            // A hand in the lap stays there, and does not reach past the knee
            const lap = natural ? 0 : seated * clamp((line[2][0] - S[0] - 0.06 * size) / (0.08 * size))
            const to = lap > 0 ? [S[0] + 0.06 * size, Math.max(line[2][1] + lift, base[1] + 0.15 * size), lap] : natural
            if (to && to[2] > 0) {
              const [a, b] = [one.lengths[0], one.lengths[1]]
              const goal = [to[0], to[1] - lift]
              const d = Math.min(long(sub(goal, S)), (a + b) * 0.995)
              const w = angle(sub(goal, S))
              const bend = Math.acos(clamp((a * a + d * d - b * b) / (2 * a * d) * 0.5 + 0.5) * 2 - 1)
              const E = go(S, w - bend * (to[4] ?? 1), a)
              const W = go(E, angle(sub(goal, E)), b)
              for (const [i, v] of [[1, E], [2, W]]) line[i] = line[i].map((c, n) => lerp(c, v[n], to[2]))
              if (line[3]) line[3] = go(line[2], to[5] ?? angle(sub(line[2], line[1])) + (to[3] ?? 0), one.lengths[2])
            }
            // The bow goes to and fro over the strings, along itself, and the hand goes with it
            if (set.stick && one === set.still) {
              const [grip, tip] = set.stick.joints.map(on)
              const wrist = on(one.joints[2])
              const along = angle(sub(tip, grip))
              const goal = go(line[2], along, (actor.playing?.(t) ?? 0) * (0.028 * Math.sin(t * 2.3) + 0.007 * Math.sin(t * 5.1)) * size)
              const [a, b] = one.lengths
              const d = Math.min(long(sub(goal, S)), (a + b) * 0.995)
              const w = angle(sub(goal, S))
              const side = Math.sign(Math.sin(angle(sub(line[1], S)) - angle(sub(line[2], S)))) || 1
              const E = go(S, w + side * Math.acos(clamp((a * a + d * d - b * b) / (2 * a * d))), a)
              const W = go(E, angle(sub(goal, E)), b)
              const moved = sub(W, line[2])
              line[1] = E; line[2] = W
              if (line[3]) line[3] = [line[3][0] + moved[0], line[3][1] + moved[1]]
              const off = sub(W, wrist)
              // As pale as he is, when he stands far back
              set.stick.mesh.layers.set((actor.recede?.(t) ?? 0) > 0.3 ? 0 : 1)
              carry(set.stick, up([grip, tip].map(([x, y]) => [x + off[0], y + off[1]])), clamp(shown))
            }
            one.lay(up(line), out, z + 0.01, set.hidden ? 0 : set.led ? shown * clamp((led[s]?.[2] ?? 0) * 1.4) : shown, one === set.moves && set.wide ? set.wide.map((v) => lerp(v, 1, k)) : undefined)
            return line
          }
          // The hand on a staff stays there, until it is needed for something else
          const leads = led[s]?.[2] ?? 0
          // Somebody who plays in their drawing, but not now: without the instrument, arms down
          const rests = stay.rests && set.still ? 1 : 0
          const still = rests ? 0 : set.still ? (staff && actor.hands && s === spec.staff.side && !leads ? 1 : rest * (1 - read2)) * (1 - clamp(leads * 1.4)) : 0
          if (set.still) { const mine = led[s]; if (mine) delete led[s]; lay(set.still, Math.max(rest, 0.001), still * 2); if (mine) led[s] = mine }
          if (set.other) lay(set.other, Math.max(rest, read2), read2 * 2)
          hands[s] = lay(set.moves, rests ? 0 : set.still ? rest : Math.max(rest, 0), set.still ? (1 - still) * 2 * (1 - read2) : (1 - read2) * 2)
        }
      }

      const hands = theirs
      // Whatever hangs from them does not go through the floor when they kneel
      const ground = figure.root.position.y + 0.03
      const clear = ([a, b]) => { if (b[1] >= ground || steady < 0.3) return [a, b]; const l = long(sub(b, a)); const deep = Math.min(l * 0.98, Math.max(0, a[1] - ground)); return [a, [a[0] + (Math.sign(b[0] - a[0]) || 1) * Math.sqrt(l * l - deep * deep), a[1] - deep]] }
      // A weapon at the hip, or in the hand
      if (held) {
        const [, , W, F] = hands.r
        const hand = F ? [lerp(W[0], F[0], 0.62), lerp(W[1], F[1], 0.62)] : W
        if (armed) {
          const e = actor.weapon.matrixWorld.elements
          const d = [(e[4] * Math.sign(f)) / Math.max(0.4, Math.abs(turned)), e[5]]
          const l = long(d)
          const a = pick !== undefined ? pick : turnTo(turnTo(angle(d), 1.02, guard), trail ?? (held.lengths[0] > 0.95 * size ? -0.72 : -0.98), eased)
          // A curved blade is turned over in a fight, so that the point bends up
          if (spec.held.curved) held.over = lerp(-1, 1, eased)
          carry(held, up([hand, go(hand, a, held.lengths[0] * lerp(Math.max(0.5, Math.min(1, l)), 1, Math.max(guard, eased, pick === undefined ? 0 : 1)))]), wields)
          if (twin) {
            const [, , V, G] = hands.l
            const other = G ? [lerp(V[0], G[0], 0.62), lerp(V[1], G[1], 0.62)] : V
            carry(twin, up([other, go(other, turnTo(a, -1, 0.35), twin.lengths[0])]), wields)
          }
        } else for (const one of [held, twin]) if (one) one.mesh.visible = false
        if (second) carry(second, clear(up(second.joints.map(on))), 1 - wields)
        if (worn) carry(worn, clear(up((spec.held.wears?.map(([x, y]) => [x * m, -y * m]) ?? worn.joints).map(on))), 1 - wields)
      }
      if (staff) {
        const [, , W, F] = hands[spec.staff.side ?? 'r']
        const hand = [lerp(W[0], F[0], 0.6), lerp(W[1], F[1], 0.6)]
        const k = actor.raised?.(t) ?? 0
        const a = spec.staff.hangs ? -Math.PI / 2 : (spec.staff.lean ? staff.angles[0] : Math.PI / 2 - 0.05) - 0.22 * k
        if (down || !actor.hands) staff.mesh.visible = false
        else carry(staff, up([hand, go(hand, a, staff.lengths[0])]), 1 - clamp((led[spec.staff.side ?? 'r']?.[2] ?? 0) * 2))
      }
      for (const set of fixed) if (set.own && set.on !== 'head' && set.on !== 'lower') carry(set.part, clear(up((set.at ?? set.part.joints).map(on))), set.when ? set.when({ idles, calm, armed: wields, wants, actor, t }) : 1)
      else set.part.lay(set.on === 'lower' ? up((() => { const [, E, W] = hands[set.side]; const [x, y] = [lerp(E[0], W[0], 0.55), lerp(E[1], W[1], 0.55)]; const l = set.part.lengths[0] / 2; return [[x - 0.01, y + l], [x + 0.01, y - l]] })()) : (set.own ? clear : (x) => x)(up((set.at ?? set.part.joints).map(set.on === 'head' ? onHead : on))), out, z, set.when ? set.when({ idles, calm, armed: wields, wants, actor, t }) : 1)

      // Cloth comes last. Legs push it ahead of them, or behind.
      for (const { tail, side, from, free: loose, falls: heavy, gather, half, shift, behind } of tails) {
        const { part: cloth } = tail
        const joints = shift ? cloth.joints.map(([x, y]) => [x + shift[0], y + shift[1]]) : cloth.joints
        const hang = joints.map(from === 'head' ? onHead : on)
        const wide = gather ? [...gather] : half?.map(() => 1)
        // What streams out in the drawing, but should fall: each length of it hangs more than the last
        if (heavy) {
          const lengths = hang.slice(1).map((g, i) => sub(g, hang[i]))
          lengths.forEach((d, i) => { hang[i + 1] = go(hang[i], turnTo(angle(d), -Math.PI / 2, heavy[i] * steady), long(d)) })
        }
        // Below the waist it hangs, however they bend
        const goal = hang.map((g, i) => {
          if (!i || loose) return g
          const free = joints[i]
          const straight = [hang[0][0] + free[0] - joints[0][0], hang[0][1] + free[1] - joints[0][1]]
          const k = clamp((from === 'back' ? 0.55 : from === 'head' ? 0.7 : 0.75) + 0.1 * i) * steady + (1 - steady) * 0.15
          const [x, y] = [lerp(g[0], straight[0], k), lerp(g[1], straight[1], k)]
          if (from === 'head') {
            // Down the back, or out over the ground
            const far = hang[0][1] - straight[1]
            const loose = [hang[0][0] + (Math.sign(top[0] - N[0]) || -1) * far * 0.5, FLOOR + 0.02 - lift]
            const back = lerp(P[0], N[0], clamp((y - P[1]) / Math.max(0.1, N[1] - P[1]))) - ((behind ?? 0.1) + 0.03 * i) * size
            const down = [y < N[1] ? Math.min(x, back) : x, y]
            const flat = clamp((0.62 - Math.sin(now.back.angle)) / 0.3)
            return [lerp(down[0], loose[0], flat), lerp(down[1], loose[1], flat)]
          }
          if (half && steady > 0.3) {
            // A robe makes room for the legs
            let [lo, hi] = [Infinity, -Infinity]
            for (const s of ['r', 'l']) { const [H, K, A] = stand[s].line; const [a, b] = y > K[1] ? [H, K] : [K, A]; const at = lerp(a[0], b[0], clamp((a[1] - y) / Math.max(0.05, a[1] - b[1]))); lo = Math.min(lo, at); hi = Math.max(hi, at) }
            const k = (1 - calm) * steady
            // Over the knees of somebody who sits
            const sits = k * clamp((0.7 - Math.max(...['r', 'l'].map((s) => { const [H, K] = stand[s].line; return (H[1] - K[1]) / (long(sub(K, H)) || 1) }))) / 0.35)
            if (sits > 0) {
              const [H, K, A] = stand.l.line
              const far = long(sub(joints[i], joints[0]))
              const thigh = long(sub(K, H))
              const [p0, p1, u] = far < thigh ? [H, K, far / thigh] : [K, A, Math.min(0.8, (far - thigh) / (long(sub(A, K)) || 1))]
              wide[i] = lerp(1, 0.75, sits)
              return [lerp(lerp(x, (lo + hi) / 2, 0.7 * k), lerp(p0[0], p1[0], u), sits), lerp(y, lerp(p0[1], p1[1], u), sits)]
            }
            wide[i] = lerp(1, Math.min(1.5, Math.max(1, ((hi - lo) / 2 + 0.085 * size) / half[i])), k)
            return [lerp(x, (lo + hi) / 2, 0.7 * k), y]
          }
          if (!side || steady < 0.3) return [x, y]
          let push = x
          for (const s of ['r', 'l']) {
            const [H, K, A] = stand[s].line
            const [a, b] = y > K[1] ? [H, K] : [K, A]
            const u = clamp((a[1] - y) / Math.max(0.05, a[1] - b[1]))
            const leg = lerp(a[0], b[0], u)
            push = side > 0 ? Math.max(push, leg + 0.03) : Math.min(push, leg - 0.03)
          }
          return [lerp(x, push, (1 - calm) * 0.8), y]
        })
        // What flies out behind them falls while they turn, and flies out again after
        const falls = gone < 1 ? 0.85 * Math.sqrt(1 - (2 * round - 1) ** 2) : 0
        // Somebody who rises out of the ground, or looms behind the stage, brings it along
        const floor = Math.min(FLOOR, figure.root.position.y + 0.3)
        const wanted = up(goal).map(([x, y]) => [gone < 1 ? swung(x) : out(x), Math.max(floor, y - falls * Math.abs(x - goal[0][0]))])
        tail.step(t, wanted, floor, size)
        cloth.lay(tail.seen(wanted, floor).map(([x, y]) => [back(x), y]), out, z - 0.01, 1, wide, hangs ? -99 : steady < 0.3 ? bed : figure.root.position.y - 0.03, true)
      }
      for (const { mesh, twin } of about.parts) if (twin && !mesh.visible) twin.visible = false
      actor.spot = { up, out, on, z, f, lift, neck: N, top }
    },
  }
  return actor
}
