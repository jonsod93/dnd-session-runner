import {
  AddEquation, CustomBlending, HalfFloatType, LinearFilter, Mesh, NoBlending, OneFactor, OrthographicCamera, PerspectiveCamera, PlaneGeometry, Scene, ShaderMaterial, Vector2, Vector3, Vector4, WebGLRenderer, WebGLRenderTarget,
} from 'three'
import { createFluid } from './fluid'
import { air } from './ink'

// The stage: paper lit from behind, with sheets of ink on it. From back to front: far and
// mid are thin washes, act is who and what moves.
export const SHEETS = ['far', 'mid', 'act', 'arms', 'stroke', 'blaze', 'near']
// Weapons are drawn on their own, so that the water does not take them for ink
export const ARMS = 1
const EXTRA = ['stroke', 'blaze', 'near'] // often empty
export const LIGHTS = 9
export const FAR = 60 // from the camera to the stage

const vertex = 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }'

const BLUR = `
  uniform sampler2D tMap; uniform vec2 uStep; varying vec2 vUv;
  void main() {
    vec4 c = vec4(0.); float w = 0.;
    for (int i = -8; i <= 8; i++) { float k = float(i) / 8.; float g = exp(-k * k * 2.6); c += texture2D(tMap, vUv + uStep * k) * g; w += g; }
    gl_FragColor = c / w;
  }`

// Ink on wet paper: everything takes light away from the page, nothing gives any
const FINAL = `
  uniform sampler2D tFar, tMid, tAct, tArms, tGlow, tBlaze, tNear, tInk, tWater; uniform vec3 uForm, uMoon; uniform vec4 uDark, uDawn; uniform vec4 uLights[${LIGHTS}]; uniform vec2 uHeart; uniform float uReveal, uNight, uGroundInk, uRed, uBack, uStill, uLeaving, uDeep, uPooled; uniform vec4 uPool;
  uniform vec2 uSun; uniform float uTime, uAspect, uWarm, uDim, uFade, uFire, uGround, uSpan;
  varying vec2 vUv;
  float hash(vec2 p) { return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); }
  float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + 1.), f.x), f.y); }
  float fbm(vec2 p) { float s = 0., a = .5; for (int i = 0; i < 5; i++) { s += a * noise(p); p = p * 2.03 + 11.7; a *= .5; } return s; }
  // Shapes come out of the ink from the bottom up, and in threads rather than evenly
  float formed(float k, vec2 p) {
    if (k >= 1.) return 1.;
    vec2 q = p * 4.2;
    float n = (noise(q) * .6 + noise(q * 2.3 + 5.) * .28 + noise(q * 5.1 + 9.) * .12) * .8 + p.y * .3;
    return smoothstep(n - .17, n + .17, k * 1.44 - .17);
  }
  // How far something has spread through the water from a point: xy, and how far in w
  float spread(vec4 from, vec2 p) {
    if (from.w <= 0.) return 0.;
    float wide = length(p - vec2(from.x * uAspect, from.y)) + (fbm(p * 3.1 + 8.) - .5) * .5 + (noise(p * 24. + uTime * .3) - .5) * .035;
    return from.w >= 1. ? 1. : smoothstep(0., .2, from.w * 2.6 - .25 - wide);
  }
  vec3 stain(float d) { return exp(-d * vec3(1.75, 2.15, 2.75)); }
  // A shadow is never quite black: what is pale stays as it is, and nothing gets darker than uDeep
  float shade(float d) { float k = d / uDeep; return d * pow(1. + k * k * k, -.3333); }
  void main() {
    vec2 p = vec2(vUv.x * uAspect, vUv.y), sun = vec2(uSun.x * uAspect, uSun.y);
    float stains = fbm(p * 2.2 + 3.), clouds = fbm(p * vec2(1.3, 2.) + vec2(uTime * .02, 0.)), fibres = noise(p * vec2(90., 60.) + stains * 9.) * .5 + noise(p * vec2(230., 38.) + clouds * 14.) * .5;
    float paper = .78 + .3 * stains + .085 * (fibres - .5) + .05 * (noise(p * 420.) - .5);
    float d = length((p - sun) * vec2(.7, 1.));
    float lamp = (.92 * exp(-d * d * 1.1) + .3 * exp(-d * .9)) * (1. + (.02 * sin(uTime * 9.) * sin(uTime * 5.3) + .015 * sin(uTime * 2.1)) * uStill);
    vec3 warm = mix(vec3(1., .83, .54), vec3(1., .77, .46), uWarm), deep = mix(vec3(.46, .3, .15), vec3(.46, .27, .12), uWarm);
    vec3 c = mix(deep, warm, smoothstep(0., 1.05, lamp)) * (.2 + .8 * lamp) * paper * uDim;

    // Lamps, stones and springs: the paper glows there
    float bright = 0.;
    for (int i = 0; i < ${LIGHTS}; i++) { vec4 l = uLights[i]; vec2 q = (p - vec2(l.x * uAspect, l.y)) / l.z; bright += l.w * (exp(-dot(q, q) * 1.6) + .35 * exp(-dot(q, q) * .35)); }
    c *= 1. - uNight * .62;
    c = mix(c, vec3(dot(c, vec3(.35, .45, .2))) * vec3(.94, .98, 1.), uNight * .55);
    float moon = smoothstep(uMoon.z, uMoon.z * .93, length(p - vec2(uMoon.x * uAspect, uMoon.y)));
    c = mix(c, vec3(.96, .9, .76) * (.86 + .2 * fbm(p * 14.)), moon * step(.001, uMoon.z));
    vec3 unlit = c;
    c += vec3(1., .84, .52) * bright * (.8 + .3 * stains);

    vec3 page0 = c, through = vec3(1.);
    vec2 r4 = vec2(.012 / uAspect, .012), flow = (texture2D(tWater, vUv + r4).xy + texture2D(tWater, vUv - r4).xy) * .5, drift = flow * vec2(1. / uAspect, 1.);
    vec3 inks = texture2D(tInk, vUv).rgb;
    // The town: pale ink in the same water, with just enough of an outline left to know it by
    vec2 q0 = vUv - drift * .09 + (vec2(noise(p * 7. + uTime * .09 * uStill), noise(p * 7. + 31. - uTime * .07 * uStill)) - .5) * .014 + (vec2(noise(p * 27.), noise(p * 27. + 17.)) - .5) * .004;
    float bones = max(texture2D(tMid, q0).r, texture2D(tFar, q0).r * .5) * formed(uForm.y, p + 1.3);
    float town = (inks.b * .27 + bones * (.03 + .1 * noise(p * 5. + 3.))) * uBack;
    // Fire: orange ink, red where it is thin, with a little light of its own
    float blaze = texture2D(tBlaze, vUv - drift * .03).r;
    float ember = (inks.g + blaze * mix(.3 * noise(p * 9. + 4.), .95, uRed)) * uFire;
    vec3 burnt = exp(-ember * mix(vec3(.02, .62, 2.3), vec3(.46, 3.1, 3.4), uRed)), flare = mix(vec3(1., .5, .14), vec3(.42, .02, .01), uRed) * smoothstep(.2, 1.2, ember) * .22 + texture2D(tGlow, vUv).rgb * .05 * uFire;

    // The ground is one stroke of a wet brush. It is uneven, but never lower than where they stand: a few
    // centimetres of their soles are in it, or they would hover
    float line = uGround + (.004 + noise(vec2(p.x * 2.1, 3.)) * .042 + noise(vec2(p.x * 9., 8.)) * .02) * max(1., uSpan / 5.) / uSpan + max(0., flow.y) * .004;
    float under = (line - vUv.y) * uSpan;
    float bristles = noise(vec2(p.x * 1.7, vUv.y * 150.)) * .6 + noise(vec2(p.x * 5., vUv.y * 60.)) * .4;
    float stroke = smoothstep(-.012, .03, under) * (exp(-max(0., under) * 4.2) * 1.25 + .16 * smoothstep(.5, .75, bristles) * exp(-max(0., under) * 1.6)) * (.7 + .5 * noise(p * vec2(3., 11.)));
    stroke *= smoothstep(-.05, .12, vUv.x + .1 * bristles) * smoothstep(-.05, .12, 1. - vUv.x + .1 * bristles) * uGroundInk;
    // A pool in it, where the page shows again
    vec2 pool = (vUv - uPool.xy + flow * vec2(0., .006)) / uPool.zw;
    stroke *= 1. - .94 * uPooled * (1. - smoothstep(.9, 1.03, length(pool) + (noise(p * 7. + 3.) - .5) * .12));

    // The figures: a core that keeps its shape, in ink that does not quite
    float ragged = (noise(p * 46. + flow * 2.) - .5) * .3 + (noise(p * 110.) - .5) * .18;
    vec2 at = vUv - drift * (.012 + .06 * (1. - uForm.z)) + (vec2(noise(p * 21. + uTime * .5 * uStill), noise(p * 21. + 50. - uTime * .5 * uStill)) - .5) * .0032, off = vec2(.0045 / uAspect, .0045);
    float body = texture2D(tAct, at).r;
    // Torn only along the edges: those who stand far back are pale, not full of holes
    float edge = min(1., 5. * abs(body - .25 * (texture2D(tAct, at + off).r + texture2D(tAct, at - off).r + texture2D(tAct, at + vec2(off.x, -off.y)).r + texture2D(tAct, at + vec2(-off.x, off.y)).r)));
    float core = smoothstep(.16, .5, body + ragged * edge * .8) * body * formed(uForm.z, p);
    // Loose ink thins out quickly, so that the shapes stay clear
    float loose = inks.r * mix(.62, 1.25, smoothstep(.25, .95, inks.r)) * mix(1., .8, uFire);
    // Weapons keep their edge
    float arms = texture2D(tArms, vUv - drift * .004).r;
    // Close to us, dark and out of focus
    float close = texture2D(tNear, vUv).r;
    float ink = max(loose, max(core, smoothstep(.2, .6, arms) * formed(uForm.z, p)) * (1.05 + .5 * min(inks.r, 1.)));
    // What is behind them does not shine through them
    vec3 whole = stain(town + ink + stroke + close * 1.9);
    through = stain(town * (1. - .7 * min(1., ink)) + shade(ink) + stroke);
    through *= stain(close * 1.4);
    // A stone that still has its light is white: on the sheet it is only in the green
    vec2 kept = texture2D(tArms, vUv - drift * .004).rg;
    float gem = clamp(kept.g - kept.r, 0., 1.);
    c = (page0 * burnt + flare) * through;
    // In the darkest moments it is the other way around: light on black
    float dark = spread(uDark, p) * (1. - spread(uDawn, p));
    if (dark > 0.) {
      float lit = 1. - dot(whole, vec3(.34, .33, .33));
      vec3 night = (unlit + (page0 - unlit) * .3) * vec3(1., .97, .86) * (.035 + .98 * pow(lit, 1.25)) * (1. - close * .9) + vec3(1., .47, .12) * smoothstep(.12, 1.1, ember) * .8 + vec3(1., .84, .52) * bright * .55;
      c = mix(c, night, dark);
    }
    c = mix(c, vec3(1.18, 1.14, 1.04), gem);

    vec2 q = vUv - .5; c *= 1. - .6 * smoothstep(.38, .9, length(q * vec2(1.05, 1.1)));
    c += (hash(gl_FragCoord.xy + fract(uTime) * 91.7) - .5) * .02;
    c = pow(max(c * uFade, 0.), vec3(.88));
    // Over the map: ink first, then the paper spreads from where the drops fell
    float wide = length(p - vec2(uHeart.x * uAspect, uHeart.y)) + (fbm(p * 3.4 + 2.) - .5) * .42 + (noise(p * 26.) - .5) * .03;
    float page = uReveal >= 1. ? 1. : smoothstep(0., .16, uReveal * 2.3 - .2 - wide);
    float over = (1. - exp(-(ink + stroke) * 2.2)) * smoothstep(0., .06, uReveal) * (1. - page) * (1. - uLeaving);
    float rim = page * (1. - page) * 1.6 * step(uReveal, .999);
    gl_FragColor = vec4(c * page * (1. - rim * .5) + vec3(.05, .03, .015) * over, page + over);
  }`

export function openStage(canvas, { width, height, ratio = 1 }) {
  const renderer = new WebGLRenderer({ canvas, antialias: false, alpha: true, powerPreference: 'high-performance' })
  renderer.autoClear = false
  renderer.setClearColor(0, 1)
  renderer.debug.checkShaderErrors = false
  const camera = new PerspectiveCamera(30, width / height, 25, 120)
  const sheets = Object.fromEntries(SHEETS.map((name) => [name, new Scene()]))
  const fires = new Scene() // what feeds the orange ink
  const target = (samples, type) => new WebGLRenderTarget(4, 4, { samples, type, minFilter: LinearFilter, magFilter: LinearFilter, depthBuffer: samples > 0 })
  const drawn = Object.fromEntries(SHEETS.map((name) => [name, target(4)]))
  const soft = Object.fromEntries(SHEETS.map((name) => [name, target(0)]))
  const [fireDrawn, fireSoft, glowA, glowB, spare] = [target(1, HalfFloatType), target(0, HalfFloatType), target(0, HalfFloatType), target(0, HalfFloatType), target(0)]

  const flat = new OrthographicCamera(-1, 1, 1, -1, 0, 1)
  const quad = new Mesh(new PlaneGeometry(2, 2))
  quad.frustumCulled = false
  const page = new Scene().add(quad)
  const pass = (fragmentShader, uniforms) => new ShaderMaterial({ vertexShader: vertex, fragmentShader, uniforms, depthTest: false, depthWrite: false, blending: NoBlending })
  const maps = () => ({ tFar: { value: soft.far.texture }, tMid: { value: soft.mid.texture }, tAct: { value: soft.act.texture }, tArms: { value: soft.arms.texture } })
  const blur = pass(BLUR, { tMap: { value: null }, uStep: { value: new Vector2() } })
  const final = pass(FINAL, {
    ...maps(), tGlow: { value: glowB.texture }, tBlaze: { value: soft.blaze.texture }, tNear: { value: soft.near.texture }, uDark: { value: new Vector4() }, uDawn: { value: new Vector4() }, tInk: { value: null }, tWater: { value: null }, uForm: { value: new Vector3(1, 1, 1) }, uSun: { value: new Vector2() },
    uTime: air.uTime, uAspect: { value: 1 }, uWarm: { value: 0 }, uDim: { value: 1 }, uFade: { value: 1 }, uDeep: { value: 0.72 }, uFire: { value: 1 }, uGround: { value: 0.1 }, uSpan: { value: 3 }, uGroundInk: { value: 1 }, uNight: { value: 0 }, uRed: { value: 0 }, uBack: { value: 1 }, uStill: { value: 1 }, uLeaving: { value: 0 }, uMoon: { value: new Vector3() }, uReveal: { value: 1 }, uHeart: { value: new Vector2(0.5, 0.35) }, uPool: { value: new Vector4(0, 0, 1, 1) }, uPooled: { value: 0 },
    uLights: { value: Array.from({ length: LIGHTS }, () => new Vector4(0, 0, 1, 0)) },
  })
  const print = (material, to) => { quad.material = material; renderer.setRenderTarget(to); renderer.render(page, flat) }
  const smear = (from, via, to, amount) => {
    blur.uniforms.tMap.value = from.texture
    blur.uniforms.uStep.value.set(amount / camera.aspect, 0)
    print(blur, via)
    blur.uniforms.tMap.value = via.texture
    blur.uniforms.uStep.value.set(0, amount)
    print(blur, to)
  }

  const fluid = createFluid({ renderer, print, smear })

  let level = 0
  const resize = (w, h, r = ratio) => {
    r = [r, Math.min(r, 1), Math.min(r, 0.75), Math.min(r, 0.5)][level]
    renderer.setPixelRatio(r)
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    const [x, y] = [Math.round(w * r), Math.round(h * r)]
    for (const name of SHEETS) { drawn[name].setSize(x, y); soft[name].setSize(x, y) }
    spare.setSize(x, y)
    for (const t of [fireDrawn, fireSoft]) t.setSize(x >> 1, y >> 1)
    for (const t of [glowA, glowB]) t.setSize(x >> 2, y >> 2)
    final.uniforms.uAspect.value = w / h
    fluid.resize(x, y, level)
  }
  resize(width, height)

  const at = new Vector3()
  let view = { x: 0, y: 0, span: 4 }
  const busy = Object.fromEntries(EXTRA.map((name) => [name, true]))
  const seen = (x, y, z = 0) => { at.set(x, y, z).project(camera); return [at.x / 2 + 0.5, at.y / 2 + 0.5] }
  return {
    camera, sheets, fires, renderer, resize, seen,
    // A lighter picture for slower computers: 0 to 3
    get level() { return level },
    setLevel(next, w, h) { level = next; resize(w, h) },
    // Prepares every material now, rather than when it first shows
    warm() {
      for (const sheet of Object.values(sheets)) sheet.traverse((x) => { const map = x.material?.uniforms?.tMap?.value; if (map) renderer.initTexture(map) })
      for (const scene of [...new Set(Object.values(sheets)), fires]) renderer.compile(scene, camera)
    },
    // Looks straight at the stage from far away, so that everything lies flat: the middle of
    // the picture and its height, in metres
    frame(x, y, span) {
      camera.position.set(x, y, FAR)
      camera.rotation.set(0, 0, 0)
      camera.fov = (Math.atan(span / 2 / FAR) * 360) / Math.PI
      camera.updateProjectionMatrix()
      camera.updateMatrixWorld()
      view = { x, y, span }
      final.uniforms.uSpan.value = span
      final.uniforms.uGround.value = seen(x, 0)[1]
    },
    // look: { warm, dim, night, red: whether what burns is red instead, back: how dark the
    // backdrop is, still: how restless the page is, 1 or less, fade, fire, sun: [x, y] in the picture, moon: [x, y, size], dark, dawn: [x, y, 0,
    // how far] light on black, and back, spreading from a point, eye: [x, y, size,
    // strength],
    // pool: [x, y, half its width, half its height, how open it is] an opening in the ground,
    // lights: [[x, y, size, strength]], ground, form, reveal: how far the page covers the
    // map, heart: [x, y] from where, water: see fluid.js }
    render(t, look) {
      air.uTime.value = t
      for (const [key, value] of Object.entries({ uWarm: look.warm ?? 0, uDim: look.dim ?? 1, uFade: look.fade ?? 1, uDeep: look.deep ?? 0.72, uFire: look.fire ?? 1, uNight: look.night ?? 0, uRed: look.red ?? 0, uBack: look.back ?? 1, uStill: look.still ?? 1, uGroundInk: look.ground ?? 1, uReveal: look.reveal ?? 1, uLeaving: look.leaving ? 1 : 0 })) final.uniforms[key].value = value
      final.uniforms.uSun.value.fromArray(look.sun ?? [0.5, 0.55])
      final.uniforms.uMoon.value.fromArray(look.moon ?? [0, 0, 0])
      final.uniforms.uPool.value.fromArray(look.pool ?? [0, 0, 1, 1])
      final.uniforms.uPooled.value = look.pool?.[4] ?? 0
      final.uniforms.uDark.value.fromArray(look.dark ?? [0, 0, 0, 0])
      final.uniforms.uDawn.value.fromArray(look.dawn ?? [0, 0, 0, 0])
      final.uniforms.uHeart.value.fromArray(look.heart ?? [0.5, 0.35])
      final.uniforms.uLights.value.forEach((l, i) => l.fromArray(look.lights?.[i] ?? [0, 0, 1, 0]))
      for (const name of SHEETS) {
        // Nothing there, and nothing there before
        if (EXTRA.includes(name)) {
          const used = sheets[name].children.some((x) => x.visible)
          if (!used && !busy[name]) continue
          busy[name] = used
        }
        // Whoever stands further back is painted in thinner ink
        air.uNear.value = 61
        air.uHaze.value = name === 'act' ? 0.26 : 0
        camera.layers.set(name === 'arms' ? ARMS : 0)
        renderer.setRenderTarget(drawn[name])
        renderer.clear()
        renderer.render(sheets[name === 'arms' ? 'act' : name], camera)
        smear(drawn[name], spare, soft[name], { act: 0.0022, arms: 0.0012, stroke: 0.005, blaze: 0.003, near: 0.016 }[name] ?? 0.0025)
      }
      camera.layers.set(0)
      renderer.setRenderTarget(fireDrawn)
      renderer.clear()
      renderer.render(fires, camera)
      smear(fireDrawn, glowA, fireSoft, 0.004)
      smear(fireDrawn, glowA, glowB, 0.16)
      fluid.step(t, { shapes: soft.act, fire: fireSoft, town: soft.mid, stroke: soft.stroke, blaze: soft.blaze }, view, look.water)
      final.uniforms.tInk.value = fluid.ink()
      final.uniforms.tWater.value = fluid.water()
      // How far the far, middle and nearest sheets have formed, 0 to 1
      final.uniforms.uForm.value.fromArray(look.form ?? [1, 1, 1])
      print(final, null)
    },
    close() {
      fluid.close()
      for (const t of [...Object.values(drawn), ...Object.values(soft), fireDrawn, fireSoft, glowA, glowB, spare]) t.dispose()
      renderer.dispose()
      renderer.forceContextLoss()
    },
  }
}

export const glowing = { blending: CustomBlending, blendEquation: AddEquation, blendSrc: OneFactor, blendDst: OneFactor, depthWrite: false, depthTest: false, transparent: true }
