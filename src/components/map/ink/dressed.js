import { limb, shape, spline } from './art'
import { bodied } from './bodies'
import { cutout } from './cutout'
import { drawn } from './drawn'
import { ease } from './figure'
import { tailor } from './tailor'

// Somebody, from their look: a shadow puppet with parts that the tailor drew, or with the
// body of one of those that were drawn by hand (see bodies.js).
// light: for somebody in a crowd. size: how much larger than usual.
export const dressed = (look) => (pack, scene, { light = false, size = 1 } = {}) => {
  const fine = light ? 0.8 : 1.2
  const spec = look.body ? bodied(look, scene, fine) : tailor(look, scene, { fine })
  const actor = cutout(pack, scene, size === 1 ? spec : { ...spec, metres: spec.metres * size, size: spec.size * size }, { light })
  return look.violin ? fiddle(actor, scene, spec.size * size) : actor
}

// A violin and its bow, along x from under the chin
const violinDrawn = () => drawn((c) => {
  c.fillStyle = c.strokeStyle = '#110905'
  c.lineCap = 'round'
  shape(c, spline([[-0.4, 0], [0.2, -2.6], [2.2, -3.7], [4.4, -3.1], [5.3, -2], [6.4, -2], [7.4, -2.8], [9.2, -2.9], [10.9, -1.7], [11.4, 0], [10.9, 1.7], [9.2, 2.9], [7.4, 2.8], [6.4, 2], [5.3, 2], [4.4, 3.1], [2.2, 3.7], [0.2, 2.6]], { closed: true, fine: 8 }))
  limb(c, [[10.6, 0], [17.4, -0.2]], (k) => 0.72 - 0.16 * k)
  limb(c, spline([[17.2, -0.2], [18.6, -0.3], [19.8, -0.9], [20, -1.9], [19.2, -2.3], [18.7, -1.7]], { fine: 6 }), (k) => 0.62 - 0.26 * k)
  for (const [x, s] of [[17.7, 1], [18.5, -1], [18.9, 1]]) { limb(c, [[x, 0], [x + 0.2, s * 1.5]], () => 0.2); c.beginPath(); c.ellipse(x + 0.2, s * 1.9, 0.42, 0.55, 0, 0, 7); c.fill() }
  c.globalCompositeOperation = 'destination-out'; c.lineWidth = 0.3
  for (const s of [-1, 1]) { c.beginPath(); c.moveTo(4.9, s * 1.2); c.quadraticCurveTo(5.9, s * 0.8, 6.9, s * 1.3); c.stroke() }
  c.globalAlpha = 0.5; c.lineWidth = 0.14; for (const y of [-0.3, 0, 0.3]) { c.beginPath(); c.moveTo(1.6, y); c.lineTo(17, y * 0.7); c.stroke() }
}, { w: 44, h: 6, below: 6, hand: 0, res: 14 }).object
const bowDrawn = () => drawn((c) => {
  c.fillStyle = c.strokeStyle = '#110905'
  limb(c, spline([[-1.6, 0], [8, 0.45], [17, 0.25], [22, -0.5]], { fine: 8 }), (k) => 0.34 - 0.14 * k)
  c.lineWidth = 0.22; c.beginPath(); c.moveTo(0.4, 1.1); c.lineTo(21.8, 0.5); c.stroke()
  c.fillRect(-0.4, 0, 1.6, 1.3)
}, { w: 50, h: 4, below: 4, hand: 0, res: 14 }).object

// Lets somebody play. playing(t): how much, 0 to 1.
export function fiddle(actor, scene, size = 1) {
  const [played, stick] = [violinDrawn(), bowDrawn()]
  scene.add(played)
  scene.add(stick)
  actor.things.push(played, stick)
  actor.instrument = [played, stick]
  actor.playing = () => 0
  const { after } = actor
  actor.after = (t) => {
    // It is taken up, and put away, in a moment: first the hands, and then it is there
    let k = 0
    for (let i = -3; i <= 3; i++) k += (actor.playing?.(t + i * 0.13) ?? 0) / 7
    actor.plays = ease((k - 0.35) / 0.5)
    for (const one of actor.instrument) one.material.userData.thin = actor.plays
    played.visible = stick.visible = k > 0.01
    actor.hands = null
    if (!played.visible) { after(t); return }
    if (!actor.spot) after(t)
    // Under the chin, and long, slow strokes
    const [nx, ny] = actor.spot.neck
    const stroke = 0.15 * Math.sin(t * 2.6) + 0.05 * Math.sin(t * 6.1)
    const chin = [nx + 0.05 * size, ny + 0.02 * size + actor.spot.lift]
    const tilt = -0.16 + 0.03 * Math.sin(t * 1.3)
    const on = (u) => [chin[0] + Math.cos(tilt) * u * size, chin[1] + Math.sin(tilt) * u * size]
    const string = on(0.27)
    const way = -1.95
    const hand = [string[0] + Math.cos(way) * (0.3 + stroke) * size, string[1] + Math.sin(way) * (0.3 + stroke) * size]
    const neck = on(0.5)
    actor.hands = { l: [neck[0], neck[1] - 0.03, ease(k / 0.8), 1.2], r: [hand[0], hand[1], ease(k / 0.8), 0.4] }
    after(t)
    const { out, z, f } = actor.spot
    const s = Math.sign(f)
    played.position.set(out(chin[0]), chin[1], z + 0.02)
    played.rotation.z = s > 0 ? tilt : Math.PI - tilt
    played.scale.set(size, s * size, 1)
    const a = way + Math.PI
    stick.position.set(out(hand[0]), hand[1], z + 0.03)
    stick.rotation.z = s > 0 ? a : Math.PI - a
    stick.scale.set(size, s * size, 1)
  }
  return actor
}
