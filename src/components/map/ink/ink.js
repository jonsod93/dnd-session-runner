import { DoubleSide, ShaderMaterial, Vector2, Vector3 } from 'three'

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

export function inkMaterial({ density = 1, rim = 0, tear = 0 } = {}) {
  return new ShaderMaterial({
    side: DoubleSide,
    uniforms: { ...air, ...whole(), uDensity: { value: density }, uRim: { value: rim }, uTear: { value: tear } },
    vertexShader: `
      #include <common>
      varying vec3 vN; varying vec3 vV; varying vec2 vUv2;
      void main() {
        #include <beginnormal_vertex>
        #include <begin_vertex>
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
