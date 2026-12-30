import { BufferAttribute, BufferGeometry } from 'three'

// Cuts every triangle of a body into four and rounds it off, so that its outline shows no
// corners when it fills the screen. Each new point leans towards the planes that its two
// ends lie in (Phong tessellation), and shares their bones.
const ROUND = 0.62

export function finer(geometry) {
  const [position, normal, bone, weight] = ['position', 'normal', 'skinIndex', 'skinWeight'].map((name) => geometry.getAttribute(name))
  const count = position.count
  // Points that lie in the same place bend the same way, or the seams would open
  const places = new Map()
  const place = new Uint32Array(count)
  for (let i = 0; i < count; i++) {
    const key = [position.getX(i), position.getY(i), position.getZ(i)].map((v) => Math.round(v * 5000)).join()
    if (!places.has(key)) places.set(key, places.size)
    place[i] = places.get(key)
  }
  const even = new Float32Array(places.size * 3)
  for (let i = 0; i < count; i++) { even[place[i] * 3] += normal.getX(i); even[place[i] * 3 + 1] += normal.getY(i); even[place[i] * 3 + 2] += normal.getZ(i) }
  for (let i = 0; i < even.length; i += 3) { const l = Math.hypot(even[i], even[i + 1], even[i + 2]) || 1; even[i] /= l; even[i + 1] /= l; even[i + 2] /= l }

  const [points, normals, bones, weights] = [[], [], [], []]
  for (let i = 0; i < count; i++) {
    points.push(position.getX(i), position.getY(i), position.getZ(i))
    normals.push(normal.getX(i), normal.getY(i), normal.getZ(i))
    for (let k = 0; k < 4; k++) { bones.push(bone.array[i * 4 + k]); weights.push(weight.array[i * 4 + k]) }
  }
  const middles = new Map()
  const between = (a, b) => {
    const key = a < b ? a * count + b : b * count + a
    if (middles.has(key)) return middles.get(key)
    const [p, q, m, n] = [[0, 0, 0], [0, 0, 0], [place[a] * 3, place[b] * 3], [0, 0, 0]]
    for (let k = 0; k < 3; k++) { p[k] = points[a * 3 + k]; q[k] = points[b * 3 + k]; n[k] = normals[a * 3 + k] + normals[b * 3 + k] }
    const mid = p.map((v, k) => (v + q[k]) / 2)
    const onto = (from, at) => { const d = mid.reduce((sum, v, k) => sum + (v - from[k]) * even[at + k], 0); return mid.map((v, k) => v - d * even[at + k]) }
    const [u, v] = [onto(p, m[0]), onto(q, m[1])]
    // Sharp edges stay: a sole, a belt
    const bent = Math.max(0, even[m[0]] * even[m[1]] + even[m[0] + 1] * even[m[1] + 1] + even[m[0] + 2] * even[m[1] + 2])
    const id = points.length / 3
    for (let k = 0; k < 3; k++) points.push(mid[k] + ((u[k] + v[k]) / 2 - mid[k]) * ROUND * bent)
    const l = Math.hypot(...n) || 1
    normals.push(n[0] / l, n[1] / l, n[2] / l)
    const all = new Map()
    for (const i of [a, b]) for (let k = 0; k < 4; k++) if (weights[i * 4 + k]) all.set(bones[i * 4 + k], (all.get(bones[i * 4 + k]) ?? 0) + weights[i * 4 + k] / 2)
    const four = [...all].sort((x, y) => y[1] - x[1]).slice(0, 4)
    const sum = four.reduce((s, [, w]) => s + w, 0) || 1
    for (let k = 0; k < 4; k++) { bones.push(four[k]?.[0] ?? 0); weights.push(Math.round(((four[k]?.[1] ?? 0) / sum) * 255)) }
    middles.set(key, id)
    return id
  }
  const from = geometry.getIndex().array
  const index = []
  for (let i = 0; i < from.length; i += 3) {
    const [a, b, c] = [from[i], from[i + 1], from[i + 2]]
    const [x, y, z] = [between(a, b), between(b, c), between(c, a)]
    index.push(a, x, z, x, b, y, z, y, c, x, y, z)
  }
  const made = new BufferGeometry()
  made.setAttribute('position', new BufferAttribute(new Float32Array(points), 3))
  made.setAttribute('normal', new BufferAttribute(new Float32Array(normals), 3))
  made.setAttribute('skinIndex', new BufferAttribute(new Uint8Array(bones), 4))
  made.setAttribute('skinWeight', new BufferAttribute(new Uint8Array(weights), 4, true))
  made.setIndex(new BufferAttribute(points.length / 3 > 65535 ? new Uint32Array(index) : new Uint16Array(index), 1))
  return made
}
