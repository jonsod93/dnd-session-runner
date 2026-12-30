import {
  BoxGeometry, BufferAttribute, BufferGeometry, CatmullRomCurve3, ConeGeometry, CylinderGeometry, DoubleSide, ExtrudeGeometry, Group, Matrix4, Mesh, OctahedronGeometry, Path, PlaneGeometry, Quaternion, ShaderMaterial, Shape,
  ShapeGeometry, SphereGeometry, TubeGeometry, Vector3,
} from 'three'
import { SVGLoader } from 'three/addons/loaders/SVGLoader.js'
import { NIGHTMARE } from '../scenes/traced'
import { air, inkMaterial } from './ink'
import { glowing } from './stage'
import { soften } from './art'
import { hash } from './hash'

const solid = (o = {}) => inkMaterial({ skinned: false, rim: 0, ...o })
const extrude = (shape, depth) => new ExtrudeGeometry(shape, { depth, bevelEnabled: false })
const outline = (points) => { const s = new Shape(); points.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); return s }

// A crooked timbered house, on fire or not. Light comes through its windows.
export function house(seed, { w = 3.6, h = 2.5, d = 3.2, roof = 2.6, ruin = 0.4, crook = 1 } = {}) {
  const g = new Group()
  const ink = solid()
  const add = (geometry, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { const m = new Mesh(geometry, ink); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); g.add(m); return m }
  const lean = (hash(seed) - 0.5) * 0.9 * crook
  const wall = outline([[-w / 2, 0], [w / 2, 0], [w / 2 + lean * 0.4 + 0.12, h], [lean, h + roof], [-w / 2 + lean * 0.4 - 0.12, h]])
  const hole = (x, y, ww, hh, arch) => { const p = new Path(); p.moveTo(x - ww / 2, y); p.lineTo(x + ww / 2, y); p.lineTo(x + ww / 2, y + hh); if (arch) p.quadraticCurveTo(x, y + hh + ww * 0.6, x - ww / 2, y + hh); else p.lineTo(x - ww / 2, y + hh); wall.holes.push(p) }
  hole(-w * 0.27, 0.95, 0.62, 0.8)
  hole(w * 0.28, 0.02, 0.8, 1.5, true)
  hole(lean * 0.6 - 0.1, h + 0.35, 0.6, 0.75, true)
  hole(w * 0.05, 1.05, 0.42, 0.6)
  for (const z of [d / 2, -d / 2]) add(extrude(wall, 0.12), 0, 0, z)
  // Bars in the windows and beams over the walls
  for (const [x, y, l, r] of [[-w * 0.27, 1.35, 0.7, 0], [-w * 0.27, 1.35, 0.85, Math.PI / 2], [w * 0.05, 1.35, 0.7, Math.PI / 2], [lean * 0.6 - 0.1, h + 0.72, 0.9, Math.PI / 2]]) add(new BoxGeometry(l, 0.05, 0.05), x, y, d / 2 + 0.1, 0, 0, r)
  for (const y of [0.05, h]) add(new BoxGeometry(w + 0.5, 0.16, d + 0.3), 0, y, 0)
  for (const side of [-1, 1]) {
    // Rafters under a roof with holes burnt in it
    const slope = Math.atan2(roof, w / 2 + 0.3 - side * lean)
    const length = Math.hypot(roof, w / 2) + 0.75
    const mid = [side * (w / 4 + 0.13) + lean / 2, h + roof / 2 - 0.12]
    for (let i = 0; i < 6; i++) add(new BoxGeometry(length * (0.9 + 0.16 * hash(seed + i * 3 + side)), 0.09, 0.09), mid[0], mid[1], -d / 2 - 0.2 + (i / 5) * (d + 0.4), 0, 0, -side * slope)
    const cover = new Mesh(new PlaneGeometry(length, d + 0.7, 24, 12), solid({ tear: ruin * (0.6 + 0.8 * hash(seed + side)) }))
    const sway = cover.geometry.attributes.position
    for (let i = 0; i < sway.count; i++) sway.setZ(i, (hash(seed + i) - 0.5) * 0.09)
    cover.position.set(mid[0], mid[1] + 0.1, 0)
    cover.quaternion.setFromAxisAngle(new Vector3(0, 0, 1), -side * slope).multiply(new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), -Math.PI / 2))
    g.add(cover)
    for (let i = 0; i < 7; i++) add(new BoxGeometry(0.5 + hash(seed * 7 + i) * 0.5, 0.05, 0.12), mid[0] + side * (length / 2 - 0.1) * Math.cos(slope), mid[1] - (length / 2 - 0.1) * Math.sin(slope), (hash(seed + i * 5) - 0.5) * d, 0, 0, -side * slope + (hash(i + seed) - 0.5) * 0.5)
  }
  add(new BoxGeometry(0.55, roof + 1.1, 0.55), w * 0.24 * (hash(seed + 9) > 0.5 ? 1 : -1), h + roof * 0.6, -0.4, 0, 0, lean * 0.2)
  g.rotation.z = -lean * 0.13
  return g
}

// A bare tree with crooked, hanging branches
export function tree(seed, height = 6) {
  const g = new Group()
  const ink = solid({ rim: 0 })
  const grow = (from, way, length, thick, depth, n) => {
    const to = from.clone().addScaledVector(way, length)
    const m = new Mesh(new CylinderGeometry(thick * 0.62, thick, length * 1.04, 5), ink)
    m.position.lerpVectors(from, to, 0.5)
    m.quaternion.setFromUnitVectors(new Vector3(0, 1, 0), way)
    g.add(m)
    if (!depth) return
    const forks = depth > 3 ? 2 : 2 + (hash(n) > 0.55 ? 1 : 0)
    for (let i = 0; i < forks; i++) {
      const turn = new Vector3(hash(n + i * 7) - 0.5, hash(n + i * 11) * 0.5 - 0.16, (hash(n + i * 13) - 0.5) * 0.6).multiplyScalar(1.9)
      grow(to, way.clone().add(turn).normalize(), length * (0.62 + 0.25 * hash(n + i)), thick * 0.6, depth - 1, n * 3 + i + 1)
    }
  }
  grow(new Vector3(), new Vector3((hash(seed) - 0.5) * 0.4, 1, 0).normalize(), height * 0.3, height * 0.035, 5, seed)
  return g
}

const NOISE = `
  float hash(vec2 p) { return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); }
  float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + 1.), f.x), f.y); }
  float fbm(vec2 p) { float s = 0., a = .5; for (int i = 0; i < 5; i++) { s += a * noise(p); p = p * 2.07 + 7.3; a *= .5; } return s; }`
// Always turned towards the camera, but upright
const BOARD = 'varying vec2 vUv; varying float vFar; void main() { vUv = uv; vec4 c = modelViewMatrix * vec4(0., 0., 0., 1.); vec3 up = normalize((viewMatrix * vec4(0., 1., 0., 0.)).xyz); vec2 s = vec2(length(modelMatrix[0].xyz), length(modelMatrix[1].xyz)); c.xyz += vec3(1., 0., 0.) * position.x * s.x + up * position.y * s.y; vFar = -c.z; gl_Position = projectionMatrix * c; }'
const board = new PlaneGeometry(1, 1).translate(0, 0.5, 0)

export function flame(seed, w, h, strength = 1) {
  const m = new Mesh(board, new ShaderMaterial({
    ...glowing, side: DoubleSide, uniforms: { uTime: air.uTime, uSeed: { value: seed * 13.7 }, uStrength: { value: strength } }, vertexShader: BOARD,
    fragmentShader: `uniform float uTime, uSeed, uStrength; varying vec2 vUv; ${NOISE}
      void main() {
        vec2 p = vec2(vUv.x * 2. - 1., vUv.y);
        float rise = uTime * 1.15 + uSeed;
        // Tongues torn loose by the wind
        p.x += (fbm(vec2(p.x * 1.1 + uSeed, p.y * 1.7 - rise)) - .47) * 2.3 * p.y + (noise(vec2(p.x * 3.5, p.y * 5. - rise * 2.6)) - .5) * .5 * p.y;
        float lick = fbm(vec2(p.x * 2.7 + uSeed, p.y * 2.1 - rise * 1.9)), thin = fbm(vec2(p.x * 7. - uSeed, p.y * 3.4 - rise * 2.8));
        float height = .34 + .85 * fbm(vec2(p.x * 1.9 + uSeed, rise * .55));
        float f = smoothstep(.02, .5, (1. - p.y / height) * .75 + (lick - .5) * 1.5 + (thin - .5) * .7 - pow(abs(p.x), 2.) * .9);
        f *= smoothstep(1., .55, abs(vUv.x * 2. - 1.)) * smoothstep(0., .16, vUv.y) * smoothstep(1., .6, vUv.y);
        vec3 c = mix(vec3(.5, .08, .01), vec3(1.15, .42, .08), smoothstep(.1, .75, f)); c = mix(c, vec3(1.6, 1.02, .42), smoothstep(.7, 1., f) * smoothstep(.75, .1, p.y));
        gl_FragColor = vec4(c * f * uStrength, 1.);
      }`,
  }))
  m.scale.set(w, h, 1)
  m.frustumCulled = false
  return m
}

// Puts a weapon in a hand: along the knuckles, the way a hand closes around a hilt
export function grip(figure, hand, weapon, { twist = 0, flip = 1 } = {}) {
  const at = (n) => figure.bones[`${n}_01_${hand}`].position.clone()
  const along = at('index').sub(at('pinky')).normalize().multiplyScalar(flip)
  const fingers = at('middle').normalize()
  const palm = new Vector3().crossVectors(along, fingers).normalize()
  const reach = new Vector3().crossVectors(palm, along).normalize()
  const holder = figure.hold(`hand_${hand}`, weapon)
  holder.position.copy(at('middle')).multiplyScalar(0.86).addScaledVector(palm, (hand === 'r' ? 1 : -1) * 0.035)
  holder.quaternion.setFromRotationMatrix(new Matrix4().makeBasis(reach, along, palm.negate())).multiply(new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), twist))
  return holder
}
const flat = (points, thick) => { const g = extrude(outline(points), thick); g.translate(0, 0, -thick / 2); return g }

export function sword(length = 0.95) {
  const g = new Group()
  const ink = solid({ rim: 0 })
  g.add(new Mesh(flat([[-0.028, 0.09], [-0.026, length - 0.1], [0, length + 0.05], [0.026, length - 0.1], [0.028, 0.09]], 0.012), ink))
  g.add(new Mesh(flat([[-0.14, 0.06], [-0.13, 0.1], [-0.02, 0.085], [0.02, 0.085], [0.13, 0.1], [0.14, 0.06], [0.02, 0.05], [-0.02, 0.05]], 0.03), ink))
  g.add(new Mesh(new CylinderGeometry(0.014, 0.017, 0.24, 6).translate(0, -0.05, 0), ink))
  g.add(new Mesh(new CylinderGeometry(0.03, 0.03, 0.03, 8).rotateX(Math.PI / 2).translate(0, -0.18, 0), ink))
  return g
}

export function axe(length = 1.05) {
  const g = new Group()
  const ink = solid({ rim: 0 })
  g.add(new Mesh(new CylinderGeometry(0.018, 0.024, length, 6).translate(0, length / 2 - 0.25, 0), ink))
  const top = length - 0.34
  const blade = new Shape()
  blade.moveTo(0.01, top - 0.07)
  blade.quadraticCurveTo(0.14, top - 0.1, 0.25, top - 0.27)
  blade.quadraticCurveTo(0.36, top, 0.24, top + 0.24)
  blade.lineTo(0.215, top + 0.13)
  blade.quadraticCurveTo(0.14, top + 0.07, 0.01, top + 0.06)
  const head = extrude(blade, 0.025)
  head.translate(0, 0, -0.0125)
  g.add(new Mesh(head, ink))
  g.add(new Mesh(flat([[0, top - 0.04], [-0.19, top + 0.03], [0, top + 0.05]], 0.03), ink))
  return g
}

// Tufts, thorns and ears: cones pointing outwards from a bone
export function spikes(figure, bone, list) {
  const ink = solid({ rim: 0 })
  figure.root.updateMatrixWorld(true)
  const inverse = new Matrix4().copy(figure.bones[bone].matrixWorld).invert()
  const holder = new Group()
  for (const [x, y, z, dx, dy, dz, length, thick] of list) {
    const m = new Mesh(new ConeGeometry(thick, length, 5).translate(0, length * 0.42, 0), ink)
    m.position.set(x, y, z)
    m.quaternion.setFromUnitVectors(new Vector3(0, 1, 0), new Vector3(dx, dy, dz).normalize())
    holder.add(m)
  }
  const placed = new Group()
  placed.applyMatrix4(inverse.multiply(figure.root.matrixWorld))
  placed.add(holder)
  figure.bones[bone].add(placed)
  return placed
}

// Things people carry. Along the y axis, like the weapons.
const joined = (list) => { const g = new Group(); const ink = solid(); for (const [geometry, x = 0, y = 0, z = 0, sx = 1, sy = 1, sz = 1] of list) { const m = new Mesh(geometry, ink); m.position.set(x, y, z); m.scale.set(sx, sy, sz); g.add(m) } return g }
const ball = new SphereGeometry(1, 14, 10)

// 0,0 is under the chin, the scroll at the far end
export const violin = () => joined([
  [ball, 0, 0.1, 0, 0.105, 0.1, 0.03], [ball, 0, 0.27, 0, 0.085, 0.085, 0.028], [new BoxGeometry(0.11, 0.16, 0.045), 0, 0.18],
  [new BoxGeometry(0.026, 0.3, 0.022), 0, 0.47], [ball, 0, 0.63, 0.005, 0.03, 0.03, 0.03], [new BoxGeometry(0.1, 0.016, 0.016), 0, 0.59],
])
export const bow = () => joined([[new BoxGeometry(0.009, 0.72, 0.009), 0, 0.3], [new BoxGeometry(0.02, 0.05, 0.02), 0, -0.05], [new BoxGeometry(0.004, 0.7, 0.004), 0.026, 0.3]])

// A gnarled staff with a curled top. 0,0 is where the hand holds it.
export function staff(length = 1.9) {
  const points = [[0, -length * 0.43], [0.02, -0.5], [-0.02, -0.1], [0.018, 0.25], [-0.01, length * 0.33]]
  const top = length * 0.33
  for (let i = 1; i <= 14; i++) { const a = (i / 14) * Math.PI * 2.7; const w = 0.135 * (1 - i / 19); points.push([-0.01 + 0.12 - Math.cos(a) * w * 0.95, top + Math.sin(a) * w + 0.06]) }
  const curve = new CatmullRomCurve3(points.map(([x, y]) => new Vector3(x, y, 0)))
  const g = new Group()
  g.add(new Mesh(new TubeGeometry(curve, 70, 0.021, 6), solid()))
  return g
}

// Cosmos, on all fours, walking towards +x. step(t, pace): pace 0 for standing still.
export function raccoon() {
  const g = joined([
    [ball, 0, 0.2, 0, 0.17, 0.095, 0.085], [ball, -0.09, 0.215, 0, 0.11, 0.1, 0.09], [ball, 0.13, 0.2, 0, 0.08, 0.085, 0.07],
  ])
  const head = joined([[ball, 0, 0, 0, 0.068, 0.06, 0.066], [ball, 0.062, -0.018, 0, 0.042, 0.022, 0.022], [ball, -0.022, 0.062, 0.03, 0.019, 0.03, 0.02], [ball, 0.004, 0.06, -0.03, 0.019, 0.03, 0.02], [ball, -0.02, -0.025, 0, 0.05, 0.05, 0.06]])
  head.position.set(0.24, 0.245, 0)
  const legs = [[0.12, 0.035], [0.1, -0.035], [-0.14, 0.04], [-0.16, -0.04]].map(([x, z]) => { const leg = joined([[ball, 0, -0.05, 0, 0.034, 0.075, 0.03], [ball, 0.003, -0.125, 0, 0.02, 0.055, 0.02], [ball, 0.018, -0.17, 0, 0.03, 0.013, 0.02]]); leg.position.set(x, 0.18, z); g.add(leg); return leg })
  // The rings of its tail, light and dark
  const rings = Array.from({ length: 6 }, (_, i) => { const ring = joined([[ball, 0, 0, 0, i === 5 ? 0.04 : 0.021, 0.05 - Math.abs(i - 2) * 0.006, 0.045]]); g.add(ring); return ring })
  g.add(head)
  return {
    object: g,
    step(t, pace) {
      legs.forEach((leg, i) => { leg.rotation.z = 0.55 * pace * Math.sin(t * 9 + [0, Math.PI, Math.PI * 0.9, Math.PI * 1.9][i]) })
      head.rotation.z = 0.08 * Math.sin(t * 1.7) - 0.05 * pace
      head.position.y = 0.245 + 0.008 * pace * Math.sin(t * 18)
      let [x, y, a] = [-0.21, 0.235, Math.PI - 0.55]
      rings.forEach((ring, i) => { const bend = a + 0.16 * Math.sin(t * 2.1 - i * 0.7) - i * 0.07; x += Math.cos(bend) * 0.05; y += Math.sin(bend) * 0.05; ring.position.set(x, y, 0); ring.rotation.z = bend })
    },
  }
}

// One stroke of a brush that follows a path, thick in front and thin behind.
// path(t): [x, y]. long: how many seconds of it are seen.
export function ribbon(path, { long = 1.6, thick = 0.05 } = {}) {
  const STEPS = 40
  const positions = new Float32Array((STEPS + 1) * 6)
  const index = []
  for (let i = 0; i < STEPS; i++) index.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2)
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new BufferAttribute(positions, 3))
  geometry.setAttribute('normal', new BufferAttribute(new Float32Array(positions.length).fill(0.577), 3))
  geometry.setIndex(index)
  const object = new Mesh(geometry, solid())
  object.frustumCulled = false
  return {
    object,
    step(t) {
      for (let i = 0; i <= STEPS; i++) {
        const u = i / STEPS
        const [x, y] = path(t - u * long)
        const [nx, ny] = path(t - u * long + 0.02)
        const d = Math.hypot(nx - x, ny - y) || 1
        const w = thick * Math.min(1, u * 9) ** 0.5 * (1 - u) ** 0.8
        positions.set([x - ((ny - y) / d) * w, y + ((nx - x) / d) * w, 0, x + ((ny - y) / d) * w, y - ((nx - x) / d) * w, 0], i * 6)
      }
      geometry.attributes.position.needsUpdate = true
    },
  }
}

// Tall grass, 1 high and about 6 wide
export function grass(seed, count) {
  const g = new Group()
  const ink = solid()
  for (let i = 0; i < count; i++) {
    const x = (i / count - 0.5) * 6 + (hash(seed + i) - 0.5) * 0.3
    const tall = 0.35 + 0.65 * hash(seed + i * 3) ** 1.5
    const bend = (hash(seed + i * 7) - 0.5) * 0.7 * tall
    const s = new Shape()
    s.moveTo(x - 0.035, 0)
    s.quadraticCurveTo(x - 0.02 + bend * 0.2, tall * 0.6, x + bend, tall)
    s.quadraticCurveTo(x + 0.04 + bend * 0.2, tall * 0.55, x + 0.035, 0)
    const m = new Mesh(new ShapeGeometry(s, 5), ink)
    m.frustumCulled = false
    g.add(m)
  }
  return g
}

// Hangs something on a bone, given where it is on the figure at rest
export function wearOn(figure, bone, object, [x, y, z], [rx, ry, rz] = [0, 0, 0]) {
  object.position.set(x, y, z)
  object.rotation.set(rx, ry, rz)
  figure.root.add(object)
  figure.root.updateMatrixWorld(true)
  figure.bones[bone].attach(object)
  return object
}

// What a weapon has just swept through, as one stroke of a brush. from, to: which part of
// it is wet, in metres from the hand.
export function sweep(from, to) {
  const STEPS = 30
  const positions = new Float32Array((STEPS + 1) * 6)
  const wet = new Float32Array((STEPS + 1) * 4)
  const index = []
  for (let i = 0; i <= STEPS; i++) { wet.set([i / STEPS, 0, i / STEPS, 1], i * 4); if (i < STEPS) index.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2) }
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new BufferAttribute(positions, 3))
  geometry.setAttribute('uv', new BufferAttribute(wet, 2))
  geometry.setIndex(index)
  const mesh = new Mesh(geometry, new ShaderMaterial({
    side: DoubleSide, depthTest: false, uniforms: { uForce: { value: 0 } }, vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform float uForce; varying vec2 vUv; ${NOISE}
      // Only the freshest part gives off ink: the water keeps the rest of the stroke
      void main() { float hair = noise(vec2(3., vUv.y * 24.)) * .6 + noise(vec2(8., vUv.y * 60.)) * .4; float d = uForce * smoothstep(.42, .05, vUv.x) * smoothstep(0., .2, vUv.y) * smoothstep(1.02, .9, vUv.y) * (.55 + .45 * smoothstep(.25, .55, hair)); gl_FragColor = vec4(d, d, d, 1.); }`,
  }))
  mesh.frustumCulled = false
  const point = new Vector3()
  return {
    mesh,
    // Goes back a moment to see where the weapon came from
    update(figure, weapon, t, span = 0.16) {
      let fastest = 0
      let last = null
      for (let i = STEPS; i >= 0; i--) {
        figure.pose(t - (i / STEPS) * span)
        point.set(0, from, 0).applyMatrix4(weapon.matrixWorld).toArray(positions, i * 6)
        point.set(0, to, 0).applyMatrix4(weapon.matrixWorld).toArray(positions, i * 6 + 3)
        if (last) fastest = Math.max(fastest, (last.distanceTo(point) * STEPS) / span)
        last = point.clone()
      }
      mesh.material.uniforms.uForce.value = Math.min(1, Math.max(0, (fastest - 5) / 9))
      mesh.visible = fastest > 5
      geometry.attributes.position.needsUpdate = true
    },
  }
}

export function crystalStaff() {
  const g = new Group()
  const ink = solid()
  g.add(new Mesh(new CylinderGeometry(0.016, 0.021, 1.75, 6).translate(0, -0.05, 0), ink))
  g.add(new Mesh(new OctahedronGeometry(0.085).scale(0.75, 1.5, 0.75).translate(0, 0.98, 0), ink))
  for (const side of [-1, 1]) g.add(new Mesh(new TubeGeometry(new CatmullRomCurve3([[0, 0.78], [side * 0.1, 0.86], [side * 0.115, 1], [side * 0.05, 1.12]].map(([x, y]) => new Vector3(x, y, 0))), 12, 0.011, 5), ink))
  return g
}

export function tent(seed, w = 2.6, h = 2) {
  const g = new Group()
  const ink = solid()
  const s = outline([[-w / 2, 0], [w / 2, 0], [0.06, h], [-0.06, h]])
  const door = new Path()
  door.moveTo(-0.32, 0.001)
  door.quadraticCurveTo(-0.1, h * 0.3, 0.02, h * 0.58)
  door.quadraticCurveTo(0.12, h * 0.25, 0.26, 0.001)
  s.holes.push(door)
  g.add(new Mesh(extrude(s, 0.1), ink))
  for (const a of [-0.5, -0.12, 0.22, 0.52]) { const pole = new Mesh(new CylinderGeometry(0.018, 0.03, 0.8, 5), ink); pole.position.set(a * 0.24, h + 0.18, 0); pole.rotation.z = -a * (0.8 + 0.3 * hash(seed)); g.add(pole) }
  return g
}

export function palisade(seed, count) {
  const g = new Group()
  const ink = solid()
  for (let i = 0; i < count; i++) {
    const tall = 1.7 + hash(seed + i) * 0.7
    const stake = new Mesh(flat([[-0.09, 0], [0.09, 0], [0.085, tall - 0.24], [0, tall], [-0.085, tall - 0.24]], 0.1), ink)
    stake.position.x = (i - count / 2) * 0.2
    stake.rotation.z = (hash(seed + i * 3) - 0.5) * 0.12
    g.add(stake)
  }
  for (const y of [0.6, 1.25]) { const rope = new Mesh(new BoxGeometry(count * 0.2, 0.05, 0.12), ink); rope.position.set(-0.1, y, 0.04); g.add(rope) }
  return g
}

export function logs() {
  const g = new Group()
  const ink = solid()
  for (const a of [-0.45, 0.4, 0.05]) { const log = new Mesh(new CylinderGeometry(0.05, 0.06, 0.85, 7), ink); log.position.y = 0.09; log.rotation.z = Math.PI / 2 + a; g.add(log) }
  return g
}

export const shard = (size = 0.2) => { const m = new Mesh(new OctahedronGeometry(size).scale(0.42, 1.25, 0.42), solid()); return m }
export const pebble = (size = 0.07) => new Mesh(new SphereGeometry(size, 12, 9).scale(0.82, 1.1, 0.7), solid())

export function column(h = 3.4) {
  const g = new Group()
  const ink = solid()
  g.add(new Mesh(flat([[-0.17, 0.14], [0.17, 0.14], [0.13, h - 0.18], [-0.13, h - 0.18]], 0.3), ink))
  g.add(new Mesh(flat([[-0.26, 0], [0.26, 0], [0.24, 0.14], [-0.24, 0.14]], 0.4), ink))
  g.add(new Mesh(flat([[-0.13, h - 0.18], [0.13, h - 0.18], [0.27, h], [-0.27, h]], 0.4), ink))
  return g
}

export function pediment(w = 7.6, h = 1.15) {
  const s = outline([[-w / 2, 0], [w / 2, 0], [w / 2, 0.24], [0, h + 0.24], [-w / 2, 0.24]])
  const inside = new Path()
  inside.moveTo(-w / 2 + 1, 0.32)
  inside.lineTo(w / 2 - 1, 0.32)
  inside.lineTo(0, h + 0.02)
  s.holes.push(inside)
  return new Mesh(extrude(s, 0.3), solid())
}

// A flat shape from an outline drawn by hand, as in scenes/traced.js. y goes down there.
export function cutOut(d, scale, { density = 1 } = {}) {
  // Traced with straight cuts, but not to be seen that way
  d = d.split('M').filter(Boolean).map((loop) => `M${soften(loop.replace(/Z/g, '').split('L').map((p) => p.split(',').map(Number))).map((p) => p.map((v) => v.toFixed(2)).join()).join('L')}Z`).join('')
  const shapes = new SVGLoader().parse(`<svg xmlns="http://www.w3.org/2000/svg"><path fill-rule="evenodd" d="${d}"/></svg>`).paths.flatMap((path) => path.toShapes())
  const geometry = new ShapeGeometry(shapes, 6)
  geometry.scale(scale, -scale, 1)
  geometry.computeVertexNormals()
  const mesh = new Mesh(geometry, solid({ density }))
  mesh.frustumCulled = false
  return mesh
}

// A great bird, seen from the front with its wings raised, about 4 wide. One single shape
// that fills with orange ink. Only the tips of the wings move, and slowly.
export function phoenix() {
  // The right half, from the crown down to the tail. The left mirrors it.
  const wing = [[0.075, 0.62], [0.13, 0.5], [0.3, 0.46], [0.62, 0.62], [0.98, 0.92], [1.34, 1.3], [1.72, 1.62], [2.06, 1.78]]
  // The feathers along the back of the wing, long at the tip and short by the body
  const feathers = [[2.02, 1.42], [1.9, 1.5], [2, 0.98], [1.76, 1.16], [1.86, 0.58], [1.55, 0.84], [1.62, 0.22], [1.3, 0.55], [1.32, -0.06], [1.02, 0.3], [1, -0.24], [0.76, 0.1], [0.7, -0.3], [0.5, -0.04], [0.43, -0.34], [0.29, -0.14]]
  const tail = [[0.21, -0.42], [0.36, -0.86], [0.62, -1.34], [0.4, -1.14], [0.42, -1.72], [0.23, -1.3], [0.17, -2.02], [0.075, -1.42]]
  const half = [...wing, ...feathers, ...tail]
  const s = new Shape()
  s.moveTo(0, 0.8)
  const draw = (side, list) => {
    for (let i = 0; i < list.length; i++) {
      const [x, y] = list[i]
      const [px, py] = list[i - 1] ?? [0, side > 0 ? 0.8 : -1.5]
      // Bent rather than straight, as if put down by a brush
      s.quadraticCurveTo(side * ((px + x) / 2 + (y - py) * 0.1), (py + y) / 2 - (x - px) * 0.1, side * x, y)
    }
  }
  draw(1, half)
  s.lineTo(0, -1.5)
  draw(-1, [...half].reverse())
  s.closePath()
  const geometry = new ShapeGeometry(s, 5)
  // Its head, turned to the side
  const head = new Shape()
  head.moveTo(-0.11, 0.6)
  head.bezierCurveTo(-0.15, 0.86, -0.08, 1.05, 0.08, 1.06)
  head.bezierCurveTo(0.17, 1.06, 0.22, 1, 0.36, 0.9)
  head.bezierCurveTo(0.24, 0.92, 0.17, 0.9, 0.14, 0.83)
  head.bezierCurveTo(0.12, 0.76, 0.13, 0.68, 0.11, 0.58)
  const crest = [[-0.02, 1.03, -0.3, 1.36], [-0.06, 0.98, -0.42, 1.2], [-0.09, 0.9, -0.44, 1.02]].map(([x, y, tx, ty]) => { const c = new Shape(); c.moveTo(x + 0.05, y + 0.02); c.quadraticCurveTo((x + tx) / 2 + 0.02, ty, tx, ty); c.quadraticCurveTo((x + tx) / 2, ty - 0.12, x - 0.02, y - 0.06); return c })
  const uniforms = { uTime: air.uTime, uDensity: { value: 0 } }
  const fire = new ShaderMaterial({
    side: DoubleSide, depthTest: false, depthWrite: false, uniforms,
    vertexShader: 'uniform float uTime; varying vec2 vP; void main() { vec3 p = position; float out2 = p.x * p.x; p.y += out2 * .045 * sin(uTime * .9) * step(-.4, p.y); p.x += .02 * p.y * p.y * sin(uTime * .7) * step(p.y, -.4); vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.); }',
    // Solid by the body, thinner towards the tips
    fragmentShader: 'uniform float uDensity; varying vec2 vP; void main() { float d = uDensity * (1. - .32 * smoothstep(.5, 2., length(vP))); gl_FragColor = vec4(d, d, d, 1.); }',
  })
  const g = new Group()
  for (const shape of [geometry, ...[head, ...crest].map((x) => new ShapeGeometry(x, 8))]) { const m = new Mesh(shape, fire); m.frustumCulled = false; g.add(m) }
  return g
}

// Two eyes, nothing but black ink, about 3 wide. Their edges are torn, and they run a
// little. open: 0 to 1.
export function eyes() {
  const g = new Group()
  const ink = new ShaderMaterial({
    side: DoubleSide, depthTest: false, depthWrite: false, uniforms: { uTime: air.uTime, uDensity: { value: 0 }, uOpen: { value: 0 } },
    vertexShader: 'varying vec2 vP; void main() { vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform float uTime, uDensity, uOpen; varying vec2 vP; ${NOISE}
      void main() {
        // The inner corner is at -1 and lies lower than the outer one
        vec2 p = vP / vec2(.7, .7);
        p += (vec2(fbm(vP * 5. + uTime * .06), fbm(vP * 5. + 9. - uTime * .05)) - .5) * .2;
        float x = p.x, along = max(0., 1. - x * x);
        float middle = .2 * x + .07 * x * x;
        // A heavy lid above, a rounder edge below
        float upper = middle + .3 * pow(along, .75) * uOpen, lower = middle - .46 * pow(along, .62) * uOpen;
        float inside = smoothstep(-.05, .07, upper - p.y) * smoothstep(-.05, .07, p.y - lower) * smoothstep(0., .12, along);
        // Ink that runs from the lower edge
        float runs = smoothstep(.6, .85, noise(vec2(vP.x * 11., uTime * .05))) * smoothstep(.55, 0., lower - p.y) * step(p.y, lower + .05) * smoothstep(.1, .5, along) * uOpen;
        float d = uDensity * max(inside * (.82 + .3 * noise(vP * 9. - uTime * .1)), runs * .34) * smoothstep(.04, .3, uOpen);
        if (d < .02) discard;
        gl_FragColor = vec4(d, d, d, 1.);
      }`,
  })
  for (const side of [-1, 1]) {
    const m = new Mesh(new PlaneGeometry(1.7, 1.5), ink)
    m.frustumCulled = false
    m.position.x = side * 0.92
    m.scale.x = side
    g.add(m)
  }
  return { object: g, open(k) { ink.uniforms.uOpen.value = k } }
}

// The Nightmare whose corpse they find later on, 3.3 high. Not in any scene yet.
export function nightmare() {
  const object = cutOut(NIGHTMARE, 3.3 / 115)
  return {
    object,
    step(t) {
      object.rotation.z = 0.025 * Math.sin(t * 1.7)
      object.scale.set(1 + 0.012 * Math.sin(t * 2.3), 1 + 0.02 * Math.sin(t * 1.9), 1)
    },
  }
}
