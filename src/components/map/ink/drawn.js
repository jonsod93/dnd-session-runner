import { handmade, withHands } from './handmade'
import { CanvasTexture, CustomBlending, DoubleSide, LinearFilter, MaxEquation, Mesh, OneFactor, PlaneGeometry, ShaderMaterial, Vector2 } from 'three'

// What the flat scenes draw on a canvas, as ink in the water: houses, trees, ships and
// animals. Only how dark it is counts.

export const PER_UNIT = 1 / 31 // metres to a unit of the flat scenes, where a person is 54 or so

// draw(ctx, t), with the ground at 0,0. w, h: the space it needs, in units. below: under the
// ground. live: redrawn as it moves. fps: how often. glows: with the soft spots they paint
// smoke, fog and light with, or any other picture. solid: as dark all over, whatever its colours.
// hand: how unsteady the hand is that draws it, 0 for a drawing that has its own details.
export function drawn(draw, { w = 300, h = 200, below = 8, res = 2.6, live = false, fps = 60, dark = 1, glows = false, solid = false, hand = 1 } = {}) {
  // As sharp as the screen, for what stands still. What moves is painted again and again.
  const area = w * (h + below)
  const sharp = Math.min(live ? res * 1.3 : res * 2, 4096 / w, 3000 / (h + below), Math.sqrt((live ? 1.1e6 : 4.2e6) / area))
  const canvas = document.createElement('canvas')
  canvas.width = Math.ceil(w * sharp)
  canvas.height = Math.ceil((h + below) * sharp)
  const ctx = canvas.getContext('2d')
  // Their soft spots of light and dark become stains here
  if (!glows) ctx.drawImage = () => {}
  if (hand) handmade(ctx, hand)
  const map = new CanvasTexture(canvas)
  if (live) map.minFilter = LinearFilter
  // Once it is on its way to the screen, the canvas itself is not needed any more
  else map.onUpdate = () => { canvas.width = canvas.height = 1; map.onUpdate = null }
  map.generateMipmaps = !live
  const paint = (t) => {
    ctx.setTransform(1, 0, 0, 1, 0, 0)
    ctx.globalAlpha = 1
    ctx.globalCompositeOperation = 'source-over'
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    ctx.setTransform(sharp, 0, 0, sharp, canvas.width / 2, h * sharp)
    hand ? withHands(() => draw(ctx, t)) : draw(ctx, t)
    map.needsUpdate = true
  }
  paint(1)
  const object = new Mesh(
    new PlaneGeometry(w * PER_UNIT, (h + below) * PER_UNIT).translate(0, ((h - below) / 2) * PER_UNIT, 0),
    new ShaderMaterial({
      side: DoubleSide, transparent: true, depthWrite: false, blending: CustomBlending, blendEquation: MaxEquation, blendSrc: OneFactor, blendDst: OneFactor,
      uniforms: { tMap: { value: map }, uDensity: { value: 1 }, uDark: { value: dark }, uLit: { value: 0 }, uSolid: { value: solid ? 0 : 1.05 }, uFoot: { value: new Vector2(-99, 0.1) } },
      vertexShader: 'varying vec2 vUv, vP; varying float vY; void main() { vUv = uv; vP = position.xy; vec4 mv = modelViewMatrix * vec4(position, 1.); vY = cameraPosition.y + mv.y; gl_Position = projectionMatrix * mv; }',
      // The canvas holds its colours multiplied by how solid they are
      fragmentShader: 'uniform sampler2D tMap; uniform float uDensity, uDark, uSolid, uLit; uniform vec2 uFoot; varying vec2 vUv, vP; varying float vY; float hash(vec2 p) { return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); } float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + 1.), f.x), f.y); } void main() { vec4 c = texture2D(tMap, vUv); float wash = .8 + .26 * noise(vP * 1.7) + .16 * noise(vP * vec2(5., 7.) + 9.) + .1 * noise(vP * vec2(34., 11.)); float d = wash * max(0., c.a - dot(c.rgb, vec3(.36, .46, .18)) * uSolid) * uDensity * uDark * smoothstep(uFoot.x, uFoot.x + uFoot.y, vY); gl_FragColor = vec4(vec3(min(d, 1.)) * vec3(1. - uLit, 1., 1. - uLit), 1.); }',
    }),
  )
  object.frustumCulled = false
  let last = 1
  return { object, step(t) { if (live && Math.abs(t - last) >= 1 / fps - 0.002) { last = t; paint(t) } } }
}
