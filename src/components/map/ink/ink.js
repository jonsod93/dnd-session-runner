import { AddEquation, CustomBlending, DoubleSide, OneFactor, OneMinusDstColorFactor, ShaderMaterial, Vector2, Vector3 } from 'three'

// Everything on the stage is a shadow. A shadow has no colour, only a density: 1 lets no
// light through, 0 is empty air. The further away something is, the more haze lies in
// front of it, and light spills around the edges that face it.

export const air = {
  uNear: { value: 4 }, // where the haze begins
  uHaze: { value: 0.09 }, // how quickly it thickens
  uLight: { value: new Vector3(0, 0.4, -1) }, // towards the light, as the camera sees it
  uTime: { value: 0 },
}
// Whoever comes up out of the ground is only seen above this height, in metres. fade: over how much.
const whole = () => ({ uFoot: { value: new Vector2(-99, 0.1) } })
const ABOVE = 'smoothstep(uFoot.x, uFoot.x + uFoot.y, cameraPosition.y - vV.y)'

export function inkMaterial({ skinned = true, density = 1, swell = 0, rim = 0, tear = 0 } = {}) {
  return new ShaderMaterial({
    side: DoubleSide,
    uniforms: { ...air, ...whole(), uDensity: { value: density }, uSwell: { value: swell }, uRim: { value: rim }, uTear: { value: tear } },
    vertexShader: `
      #include <common>
      ${skinned ? '#include <skinning_pars_vertex>' : ''}
      uniform float uSwell;
      varying vec3 vN; varying vec3 vV; varying vec2 vUv2;
      void main() {
        #include <beginnormal_vertex>
        ${skinned ? '#include <skinbase_vertex>\n#include <skinnormal_vertex>' : ''}
        #include <begin_vertex>
        // Slimmer or fuller, but not the head: a face would lose its lips and chin
        transformed += normal * uSwell * (1. - smoothstep(1.5, 1.57, position.y));
        ${skinned ? '#include <skinning_vertex>' : ''}
        vec4 mv = vec4(transformed, 1.0);
        #ifdef USE_INSTANCING
          mv = instanceMatrix * mv;
          objectNormal = mat3(instanceMatrix) * objectNormal;
        #endif
        mv = modelViewMatrix * mv;
        vN = normalMatrix * objectNormal; vV = -mv.xyz; vUv2 = uv;
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: `
      uniform float uDensity, uRim, uNear, uHaze, uTear; uniform vec2 uFoot; uniform vec3 uLight;
      varying vec3 vN; varying vec3 vV; varying vec2 vUv2;
      float hash(vec2 p) { return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); }
      float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + 1.), f.x), f.y); }
      void main() {
        // Rags: holes that grow towards the hem
        if (uTear > 0.) { float n = noise(vUv2 * vec2(26., 9.)) * .7 + noise(vUv2 * vec2(70., 22.)) * .3; if (n < smoothstep(1. - uTear, 1.15, vUv2.y)) discard; }
        vec3 n = normalize(vN), v = normalize(vV);
        float facing = abs(dot(n, v));
        float spill = pow(1. - facing, 3.) * (.35 + .65 * smoothstep(-.3, .9, dot(n * sign(dot(n, v)), normalize(uLight))));
        float haze = exp(-max(0., length(vV) - uNear) * uHaze);
        float d = uDensity * haze * (1. - uRim * spill) * ${ABOVE};
        if (d < .004) discard;
        gl_FragColor = vec4(d, d, d, 1.);
      }`,
  })
}

// Thin cloth. Light gets through it, less where it is folded or seen edge-on, and every
// layer behind another takes a little more.
export function clothMaterial(thick) {
  return new ShaderMaterial({
    side: DoubleSide, transparent: true, depthWrite: false, blending: CustomBlending, blendEquation: AddEquation, blendSrc: OneMinusDstColorFactor, blendDst: OneFactor,
    uniforms: { ...air, ...whole(), uThick: { value: thick }, uDensity: { value: 1 } },
    vertexShader: 'varying vec3 vN; varying vec3 vV; varying vec3 vP; void main() { vec4 mv = modelViewMatrix * vec4(position, 1.); vN = normalMatrix * normal; vV = -mv.xyz; vP = position; gl_Position = projectionMatrix * mv; }',
    fragmentShader: `uniform float uThick, uNear, uHaze, uDensity; uniform vec2 uFoot; varying vec3 vN; varying vec3 vV; varying vec3 vP;
      void main() {
        float facing = abs(dot(normalize(vN), normalize(vV)));
        float d = 1. - exp(-uThick * .8 / max(.34, facing));
        d *= ${ABOVE} * uDensity * exp(-max(0., length(vV) - uNear) * uHaze);
        gl_FragColor = vec4(d, d, d, 1.);
      }`,
  })
}
