// Packs the skeletons and movements of the ink scenes into public/ink/figures.bin.
//
//   node scripts/build-ink-figures.mjs <folder>
//
// The folder holds these free packs by Quaternius (CC0, https://quaternius.itch.io), of
// which only bones and movements are kept, since the shadow puppets are drawn:
//   ual1.glb, ual2.glb   Universal Animation Library 1 and 2, the Unreal-Godot files
//   base/                Universal Base Characters: Superhero_*_FullBody
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const from = process.argv[2]
if (!from || !existsSync(join(from, 'ual1.glb'))) { console.error('Usage: node scripts/build-ink-figures.mjs <folder with the packs>'); process.exit(1) }

const BODIES = { man: 'base/Superhero_Male_FullBody', woman: 'base/Superhero_Female_FullBody' }
const MOVES = [
  'Walk_Loop', 'Walk_Formal_Loop', 'Jog_Fwd_Loop', 'Sprint_Loop', 'Idle_Loop', 'Idle_Talking_Loop', 'Idle_No_Loop', 'Idle_FoldArms_Loop', 'Sword_Idle', 'Sword_Block', 'Sword_Attack', 'Sword_Regular_A', 'Sword_Regular_A_Rec',
  'Sword_Regular_C', 'Hit_Chest', 'Hit_Head', 'Hit_Knockback', 'Death01', 'LayToIdle', 'Fixing_Kneeling', 'Crouch_Idle_Loop', 'Spell_Simple_Idle_Loop', 'Spell_Simple_Shoot', 'Interact', 'Push_Loop', 'Sitting_Idle_Loop', 'Yes',
  'Sitting_Talking_Loop', 'Idle_Lantern_Loop', 'Idle_Rail_Call', 'Consume', 'OverhandThrow', 'PickUp_Table', 'TreeChopping_Loop', 'Walk_Carry_Loop', 'Zombie_Idle_Loop', 'Zombie_Scratch', 'Zombie_Walk_Fwd_Loop', 'Swim_Idle_Loop', 'Dance_Loop', 'Sword_Dash',
]

function open(file) {
  const path = [`${file}`, `${file}.gltf`].map((f) => join(from, f)).find(existsSync)
  const raw = readFileSync(path)
  if (raw.toString('latin1', 0, 4) === 'glTF') {
    const size = raw.readUInt32LE(12)
    return { json: JSON.parse(raw.toString('utf8', 20, 20 + size)), bin: raw.subarray(28 + size) }
  }
  return { json: JSON.parse(raw), bin: readFileSync(path.replace(/gltf$/, 'bin')) }
}
const READ = { 5120: ['readInt8', 1], 5121: ['readUInt8', 1], 5122: ['readInt16LE', 2], 5123: ['readUInt16LE', 2], 5125: ['readUInt32LE', 4], 5126: ['readFloatLE', 4] }
const WIDTH = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4, MAT4: 16 }
function values({ json, bin }, index) {
  const a = json.accessors[index]
  const view = json.bufferViews[a.bufferView]
  const [read, size] = READ[a.componentType]
  const width = WIDTH[a.type]
  const stride = view.byteStride ?? width * size
  const start = (view.byteOffset ?? 0) + (a.byteOffset ?? 0)
  const top = a.normalized ? { 5121: 255, 5123: 65535, 5122: 32767, 5120: 127 }[a.componentType] : 1
  return Array.from({ length: a.count * width }, (_, i) => bin[read](start + Math.floor(i / width) * stride + (i % width) * size) / top)
}

const chunks = []
let length = 0
const store = (array) => {
  const bytes = Buffer.from(array.buffer, array.byteOffset, array.byteLength)
  const at = length
  const padding = (4 - (bytes.length % 4)) % 4
  chunks.push(bytes, Buffer.alloc(padding))
  length += bytes.length + padding
  return [at, array.length]
}
const pack = { bodies: {}, moves: {} }

for (const [name, file] of Object.entries(BODIES)) {
  const { json } = open(file)
  const { joints } = json.skins[0]
  pack.bodies[name] = joints.map((node) => {
    const { name: bone, translation: t = [0, 0, 0], rotation: q = [0, 0, 0, 1] } = json.nodes[node]
    return [bone, joints.findIndex((j) => json.nodes[j].children?.includes(node)), ...t.map((v) => +v.toFixed(5)), ...q.map((v) => +v.toFixed(5))]
  })
}

for (const library of ['ual1.glb', 'ual2.glb']) {
  const source = open(library)
  for (const { name, channels, samplers } of source.json.animations) {
    if (!MOVES.includes(name) || pack.moves[name]) continue
    const tracks = []
    let duration = 0
    for (const { sampler, target } of channels) {
      const bone = source.json.nodes[target.node].name
      const turns = target.path === 'rotation'
      // Only the hips travel. The rest keep the lengths of whoever makes the movement.
      if (/leaf/.test(bone) || !(turns || (target.path === 'translation' && bone === 'pelvis'))) continue
      const times = values(source, samplers[sampler].input)
      const all = values(source, samplers[sampler].output)
      const width = turns ? 4 : 3
      duration = Math.max(duration, times.at(-1))
      const still = all.every((v, i) => Math.abs(v - all[i % width]) < 1e-4)
      // Every other moment will do, as they are blended anyway
      const keep = still ? [0] : times.map((_, i) => i).filter((i) => i % 2 === 0 || i === times.length - 1)
      const out = keep.flatMap((i) => all.slice(i * width, i * width + width))
      tracks.push([bone, turns ? 1 : 0, store(Float32Array.from(keep, (i) => times[i])), store(turns ? Int16Array.from(out, (v) => Math.round(v * 32767)) : Float32Array.from(out))])
    }
    pack.moves[name] = { duration, tracks }
  }
}
const missing = MOVES.filter((m) => !pack.moves[m])
if (missing.length) throw new Error(`Missing movements: ${missing}`)

const header = Buffer.from(JSON.stringify(pack))
const start = Buffer.alloc(4)
start.writeUInt32LE(header.length + ((4 - (header.length % 4)) % 4))
mkdirSync('public/ink', { recursive: true })
const file = Buffer.concat([start, header, Buffer.alloc((4 - (header.length % 4)) % 4, ' '), ...chunks])
writeFileSync('public/ink/figures.bin', file)
console.log(`public/ink/figures.bin: ${(file.length / 1e6).toFixed(2)} MB`)
