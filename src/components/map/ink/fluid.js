import { HalfFloatType, LinearFilter, NoBlending, ShaderMaterial, Vector2, Vector3, Vector4, WebGLRenderTarget } from 'three'

// Ink in water. The puppets stand in it: whatever moves pushes the water, and leaves some
// of its ink behind to curl away. Drops that fall in sink, bloom, and are drawn together
// into the shapes.
//
// Speeds are in picture heights per second. The water remembers, so after a jump in time
// it starts out clear.

const STEP = 1 / 60
export const DROPS = 10
const FACES = 5

const vertex = 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }'
const COMMON = `
  varying vec2 vUv; uniform float uAspect; uniform vec2 uCell; uniform vec3 uView;
  // Where this spot was in the picture before the camera moved
  vec2 old(vec2 uv) { return (uv - .5) * uView.z + .5 + uView.xy; }
  float hash(vec2 p) { return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); }
  float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + 1.), f.x), f.y); }
  vec2 swirl(vec2 p, float t) { float e = .01; vec2 q = p + vec2(t * .13, -t * .1); return vec2(noise(q + vec2(0, e)) - noise(q - vec2(0, e)), noise(q - vec2(e, 0)) - noise(q + vec2(e, 0))) / e; }`

// How the water is pushed
const PUSH = `${COMMON}
  uniform sampler2D tVel, tInk, tNow, tWas, tWide; uniform float uDt, uTime, uSink, uPull, uStir, uRise, uCalm, uDrag, uPace; uniform vec4 uDrops[${DROPS}], uBurst;
  void main() {
    vec2 per = vec2(1. / uAspect, 1.);
    vec2 v = texture2D(tVel, old(vUv - texture2D(tVel, old(vUv)).xy * per * uDt * uPace)).xy * exp(-uDt * uCalm);
    vec2 c = uCell * 2.;
    float now = texture2D(tNow, vUv).r, was = texture2D(tWas, old(vUv)).r;
    vec2 g = vec2(texture2D(tNow, vUv + vec2(c.x, 0)).r - texture2D(tNow, vUv - vec2(c.x, 0)).r, texture2D(tNow, vUv + vec2(0, c.y)).r - texture2D(tNow, vUv - vec2(0, c.y)).r) / (2. * c.y);
    // An edge that moves drags the water along with it
    float change = (now - was) / uDt;
    vec2 drag = -change * g / (dot(g, g) + 14.);
    drag *= min(1., 1.1 / max(length(drag), 1e-3));
    v = mix(v, drag * uDrag, smoothstep(.15, 1.6, abs(change)) * .55);
    // Shapes that are forming draw the ink to them
    vec2 pull = vec2(texture2D(tWide, vUv + vec2(c.x * 3., 0)).r - texture2D(tWide, vUv - vec2(c.x * 3., 0)).r, texture2D(tWide, vUv + vec2(0, c.y * 3.)).r - texture2D(tWide, vUv - vec2(0, c.y * 3.)).r) / (6. * c.y);
    v += pull * uPull * uDt * (1. - now);
    vec2 inks = texture2D(tInk, old(vUv)).rg;
    v.y -= inks.r * uSink * uDt;
    v.y += inks.g * uRise * uDt;
    vec2 p = vec2(vUv.x * uAspect, vUv.y);
    // A blow sends a ring through the water
    vec2 b = p - vec2(uBurst.x * uAspect, uBurst.y);
    v += normalize(b + 1e-4) * uBurst.w * exp(-dot(b, b) / (uBurst.z * uBurst.z)) * uDt;
    v += (swirl(p * 2.6, uTime) * .5 + swirl(p * 6.5 + 9., uTime * 1.7) * .22) * uStir * uDt;
    for (int i = 0; i < ${DROPS}; i++) { vec4 d = uDrops[i]; vec2 q = p - vec2(d.x * uAspect, d.y); v += vec2(.12 * sin(uTime * 7. + d.x * 40.), -1.) * d.w * exp(-dot(q, q) / (d.z * d.z)) * uDt; }
    gl_FragColor = vec4(v, 0., 1.);
  }`
const CURL = `${COMMON} uniform sampler2D tVel; void main() {
    float c = texture2D(tVel, vUv + vec2(uCell.x, 0)).y - texture2D(tVel, vUv - vec2(uCell.x, 0)).y - texture2D(tVel, vUv + vec2(0, uCell.y)).x + texture2D(tVel, vUv - vec2(0, uCell.y)).x;
    gl_FragColor = vec4(c * .5, 0., 0., 1.); }`
// Keeps small eddies from dying out
const EDDY = `${COMMON} uniform sampler2D tVel, tCurl; uniform float uDt, uEddy; void main() {
    float l = texture2D(tCurl, vUv - vec2(uCell.x, 0)).r, r = texture2D(tCurl, vUv + vec2(uCell.x, 0)).r, b = texture2D(tCurl, vUv - vec2(0, uCell.y)).r, t = texture2D(tCurl, vUv + vec2(0, uCell.y)).r, c = texture2D(tCurl, vUv).r;
    vec2 f = vec2(abs(t) - abs(b), abs(l) - abs(r)); f /= length(f) + 1e-4;
    gl_FragColor = vec4(texture2D(tVel, vUv).xy + f * c * uEddy * uDt, 0., 1.); }`
const SPREAD = `${COMMON} uniform sampler2D tVel; void main() {
    vec2 l = texture2D(tVel, vUv - vec2(uCell.x, 0)).xy, r = texture2D(tVel, vUv + vec2(uCell.x, 0)).xy, b = texture2D(tVel, vUv - vec2(0, uCell.y)).xy, t = texture2D(tVel, vUv + vec2(0, uCell.y)).xy, c = texture2D(tVel, vUv).xy;
    if (vUv.x < uCell.x) l.x = -c.x; if (vUv.x > 1. - uCell.x) r.x = -c.x; if (vUv.y < uCell.y) b.y = -c.y; if (vUv.y > 1. - uCell.y) t.y = -c.y;
    gl_FragColor = vec4(.5 * (r.x - l.x + t.y - b.y), 0., 0., 1.); }`
const PRESS = `${COMMON} uniform sampler2D tPress, tSpread; void main() {
    float s = texture2D(tPress, vUv - vec2(uCell.x, 0)).r + texture2D(tPress, vUv + vec2(uCell.x, 0)).r + texture2D(tPress, vUv - vec2(0, uCell.y)).r + texture2D(tPress, vUv + vec2(0, uCell.y)).r;
    gl_FragColor = vec4((s - texture2D(tSpread, vUv).r) * .25, 0., 0., 1.); }`
const SETTLE = `${COMMON} uniform sampler2D tVel, tPress; void main() {
    vec2 g = vec2(texture2D(tPress, vUv + vec2(uCell.x, 0)).r - texture2D(tPress, vUv - vec2(uCell.x, 0)).r, texture2D(tPress, vUv + vec2(0, uCell.y)).r - texture2D(tPress, vUv - vec2(0, uCell.y)).r);
    gl_FragColor = vec4(texture2D(tVel, vUv).xy - .5 * g, 0., 1.); }`

// How the ink goes along. Sampled back and forth, so that thin threads stay thin.
const FLOW = `${COMMON}
  uniform sampler2D tVel, tInk, tNow, tWas, tFire, tTown, tStroke, tBlaze; uniform float uDt, uTime, uFade, uLeave, uFill, uBurn, uCool, uTownFill, uPace; uniform vec4 uDrops[${DROPS}], uBurst, uFaces[${FACES}];
  void main() {
    vec2 per = vec2(1. / uAspect, 1.) * uDt * uPace;
    vec2 v = texture2D(tVel, vUv).xy, from = vUv - v * per; from = vUv - (v + texture2D(tVel, from).xy) * .5 * per;
    vec2 there = from + texture2D(tVel, from).xy * per;
    vec3 a = texture2D(tInk, old(from)).rgb, back = texture2D(tInk, old(there)).rgb, here = texture2D(tInk, old(vUv)).rgb;
    vec2 e = uCell, o = old(from);
    vec3 n1 = texture2D(tInk, o + e).rgb, n2 = texture2D(tInk, o - e).rgb, n3 = texture2D(tInk, o + vec2(e.x, -e.y)).rgb, n4 = texture2D(tInk, o + vec2(-e.x, e.y)).rgb;
    vec3 inks = clamp(a + .5 * (here - back), min(a, min(min(n1, n2), min(n3, n4))), max(a, max(max(n1, n2), max(n3, n4))));
    // What only now has come into the picture is still clean: nothing from its edge is drawn out over it
    vec2 was = old(vUv), in2 = step(vec2(-.002), was) * step(was, vec2(1.002));
    float known = in2.x * in2.y;
    float ink = inks.r * known, ember = inks.g * known, pale = inks.b;
    float now = texture2D(tNow, vUv).r;
    vec2 p = vec2(vUv.x * uAspect, vUv.y);
    ink *= exp(-uDt * uFade * (.6 + 1.2 * (1. - smoothstep(0., .5, ink))) * (1. - now));
    // What a shape has just moved away from, along the way it went
    float rush = length(v), left = 0.;
    vec2 trail = v / max(rush, 1e-3) * vec2(1. / uAspect, 1.) * .011;
    for (int i = 0; i < 5; i++) { vec2 q = vUv - trail * (float(i) / 2. - 1.); left += max(0., texture2D(tWas, old(q)).r - texture2D(tNow, q).r); }
    left *= uLeave * .42 * (1. - now) * known;
    ink = max(ink, min(1., ink * .6 + left) * step(.004, left) * smoothstep(.12, .8, noise(p * vec2(9., 12.) + uTime * .8) * .7 + noise(p * 26. - uTime) * .3 + .2));
    // The shapes are ink themselves: it wells up inside them, thicker here and thinner there
    float well = now * (.5 + 1.15 * noise(p * 7. + vec2(uTime * .3, uTime * .5)) * noise(p * 17. - uTime * .4) + .25);
    ink += max(0., well - ink) * (1. - exp(-uFill * uDt));
    // A weapon sweeps through like a loaded brush
    ink = max(ink, texture2D(tStroke, vUv).r * 1.15);
    // So does the town, in paler ink, and always a little on its way somewhere else
    float town = texture2D(tTown, vUv).r;
    pale *= exp(-uDt * 1.1 * (1. - town));
    pale += (town * (.35 + 1.1 * noise(p * 4.3 + vec2(0., uTime * .12)) * (.5 + noise(p * 13. + 7.))) - pale) * step(.02, town) * (1. - exp(-uTownFill * uDt));
    // Fire burns as another colour, and cools into smoke
    float burning = texture2D(tFire, vUv).r;
    float blaze = texture2D(tBlaze, vUv).r;
    ember = ember * exp(-uDt * uCool * (1. - blaze)) + burning * uBurn * uDt;
    // A shape of fire wells up like the figures do, with veins of black in it
    float vein = noise(p * vec2(8., 5.) + vec2(noise(p * 3. + uTime * .05) * 2.2, uTime * .06));
    ember += max(0., blaze * (.75 + 1.5 * noise(p * 6.5 - uTime * .07) * (.6 + .7 * noise(p * 15.))) - ember) * (1. - exp(-5. * uDt));
    ink += max(0., blaze * smoothstep(.5, .78, vein) * .95 - ink) * (1. - exp(-4. * uDt));
    pale += ember * smoothstep(.45, .05, ember) * min(uCool, 7.) * .12 * uDt;
    for (int i = 0; i < ${DROPS}; i++) { vec4 d = uDrops[i]; vec2 q = p - vec2(d.x * uAspect, d.y); ink += smoothstep(0., 1.5, abs(d.w)) * 16. * uDt * smoothstep(1., .1, length(q) / d.z * 1.3); }
    vec2 b = p - vec2(uBurst.x * uAspect, uBurst.y);
    ink += step(.01, uBurst.w) * 9. * uDt * smoothstep(1., .2, length(b) / uBurst.z * 2.2) * step(.45, noise(p * 60.));
    // The water in front of a face stays clear
    for (int i = 0; i < ${FACES}; i++) { vec4 f = uFaces[i]; vec2 q = p - vec2(f.x * uAspect, f.y); ink *= 1. - (1. - now) * smoothstep(1., .35, length(q) / f.z) * min(1., f.w * 16. * uDt); }
    gl_FragColor = vec4(min(ink, 2.), min(ember, 1.8), min(pale, 1.5), 1.);
  }`
const COPY = 'varying vec2 vUv; uniform sampler2D tMap; void main() { gl_FragColor = vec4(texture2D(tMap, vUv).rgb, 1.); }'

export function createFluid({ renderer, print, smear }) {
  const make = () => new WebGLRenderTarget(4, 4, { type: HalfFloatType, minFilter: LinearFilter, magFilter: LinearFilter, depthBuffer: false })
  const pair = () => ({ now: make(), next: make(), swap() { [this.now, this.next] = [this.next, this.now] } })
  const [vel, press, ink, mask] = [pair(), pair(), pair(), pair()]
  const [spread, curl, wide, via] = [make(), make(), make(), make()]
  const aspect = { value: 1 }
  const [coarse, fine] = [{ value: new Vector2() }, { value: new Vector2() }]
  const drops = { value: Array.from({ length: DROPS }, () => new Vector4(0, 0, 0.01, 0)) }
  const burst = { value: new Vector4(0, 0, 0.01, 0) }
  const faces = { value: Array.from({ length: FACES }, () => new Vector4(0, 0, 0.01, 0)) }
  const moved = { value: new Vector3(0, 0, 1) }
  const shared = { uView: moved, uFaces: faces, uBurst: burst, uAspect: aspect, uDt: { value: STEP }, uTime: { value: 0 }, uDrops: drops }
  const pass = (fragmentShader, uCell, names, values = {}) => new ShaderMaterial({
    vertexShader: vertex, fragmentShader, depthTest: false, depthWrite: false, blending: NoBlending,
    uniforms: { ...shared, uCell, ...Object.fromEntries(names.map((n) => [n, { value: null }])), ...Object.fromEntries(Object.entries(values).map(([k, value]) => [k, { value }])) },
  })
  const push = pass(PUSH, coarse, ['tVel', 'tInk', 'tNow', 'tWas', 'tWide'], { uSink: 0.5, uPull: 0, uStir: 1, uRise: 1.6, uCalm: 0.55, uDrag: 1, uPace: 1 })
  const measure = pass(CURL, coarse, ['tVel'])
  const eddy = pass(EDDY, coarse, ['tVel', 'tCurl'], { uEddy: 7 })
  const diverge = pass(SPREAD, coarse, ['tVel'])
  const relax = pass(PRESS, coarse, ['tPress', 'tSpread'])
  const settle = pass(SETTLE, coarse, ['tVel', 'tPress'])
  const flow = pass(FLOW, fine, ['tVel', 'tInk', 'tNow', 'tWas', 'tFire', 'tTown', 'tStroke', 'tBlaze'], { uPace: 1, uFade: 0.7, uLeave: 0.8, uFill: 0, uTownFill: 0, uBurn: 0, uCool: 2.4 })
  const copy = pass(COPY, fine, ['tMap'])
  const draw = (material, textures, to) => { for (const [k, t] of Object.entries(textures)) material.uniforms[k].value = t.texture; print(material, to) }
  const wipe = () => { for (const t of [vel.now, vel.next, press.now, press.next, ink.now, ink.next]) { renderer.setRenderTarget(t); renderer.clear() } }

  let effort = 18
  let clock = null
  let fresh = true
  let was = null
  return {
    ink: () => ink.now.texture,
    water: () => vel.now.texture,
    // level: 0 for the full picture, 3 for the slowest computers
    resize(w, h, level = 0) {
      aspect.value = w / h
      effort = [18, 14, 10, 7][level]
      const [y, fy] = [[160, 128, 96, 72][level], Math.min([720, 540, 400, 280][level], h)]
      const [x, fx] = [Math.round(y * aspect.value), Math.round(fy * aspect.value)]
      coarse.value.set(1 / x, 1 / y)
      fine.value.set(1 / fx, 1 / fy)
      for (const t of [vel.now, vel.next, press.now, press.next, spread, curl, wide, via]) t.setSize(x, y)
      for (const t of [ink.now, ink.next, mask.now, mask.next]) t.setSize(fx, fy)
      fresh = true
    },
    // shapes: the sheet of shadow that stands in the water. set: { sink, pull, stir,
    // rise: how fire climbs, calm: how soon the water comes to rest, eddy: how small swirls
    // live on, drag: how hard whatever moves pulls it along, pace: how fast ink travels, cool,
    // fade, leave, fill, burn, town: how fast the town fills, drops: [[x, y,
    // size, speed]], burst: [x, y, size, force], faces: [[x, y, size, how clean]],
    // elsewhere: the camera has cut to another place }. view: the
    // middle of the picture and its height, so that the water stays put as the camera moves
    step(t, { shapes, fire, town, stroke, blaze }, view, set = {}) {
      if (clock === null || t < clock - 0.02 || t > clock + 0.4) { clock = t; fresh = true }
      const steps = Math.min(3, Math.floor((t - clock) / STEP + 1e-3))
      if (!steps && !fresh) return
      if (fresh) { wipe(); draw(copy, { tMap: shapes }, mask.now) }
      const dt = steps ? Math.min(0.05, t - clock) / steps : STEP
      clock = t
      fresh = false
      shared.uDt.value = dt
      shared.uTime.value = t
      for (const [name, value] of Object.entries({ uSink: set.sink ?? 0.35, uPull: set.pull ?? 0, uStir: set.stir ?? 0.5, uRise: set.rise ?? 1.6, uCalm: set.calm ?? 0.55, uDrag: set.drag ?? 1, uPace: set.pace ?? 1 })) push.uniforms[name].value = value
      for (const [name, value] of Object.entries({ uFade: set.fade ?? 0.8, uLeave: set.leave ?? 0.75, uFill: set.fill ?? 14, uBurn: set.burn ?? 0, uTownFill: set.town ?? 2.5, uCool: set.cool ?? 2.4, uPace: set.pace ?? 1 })) flow.uniforms[name].value = value
      eddy.uniforms.uEddy.value = set.eddy ?? 7
      drops.value.forEach((d, i) => { const [x, y, z, w] = set.drops?.[i] ?? [0, 0, 0.01, 0]; d.set(x, y, z, w) })
      faces.value.forEach((f, i) => { const [x, y, z, w] = set.faces?.[i] ?? [0, 0, 0.01, 0]; f.set(x, y, z, w) })
      if (fresh || !was || set.elsewhere) was = view
      moved.value.set((view.x - was.x) / (was.span * aspect.value), (view.y - was.y) / was.span, view.span / was.span)
      was = { ...view }
      burst.value.set(...(set.burst ?? [0, 0, 0.01, 0]))
      draw(copy, { tMap: shapes }, mask.next)
      smear(shapes, via, wide, 0.09)
      for (let n = 0; n < steps; n++) {
        const before = n ? mask.next : mask.now
        draw(push, { tVel: vel.now, tInk: ink.now, tNow: mask.next, tWas: before, tWide: wide }, vel.next)
        vel.swap()
        draw(measure, { tVel: vel.now }, curl)
        draw(eddy, { tVel: vel.now, tCurl: curl }, vel.next)
        vel.swap()
        draw(diverge, { tVel: vel.now }, spread)
        for (let i = 0; i < effort; i++) { draw(relax, { tPress: press.now, tSpread: spread }, press.next); press.swap() }
        draw(settle, { tVel: vel.now, tPress: press.now }, vel.next)
        vel.swap()
        draw(flow, { tVel: vel.now, tInk: ink.now, tNow: mask.next, tWas: before, tFire: fire, tTown: town, tStroke: stroke, tBlaze: blaze }, ink.next)
        ink.swap()
        moved.value.set(0, 0, 1)
      }
      mask.swap()
    },
    close() { for (const t of [vel.now, vel.next, press.now, press.next, ink.now, ink.next, mask.now, mask.next, spread, curl, wide, via]) t.dispose() },
  }
}
