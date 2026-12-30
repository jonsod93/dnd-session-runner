// Makes what is drawn on a plain canvas look like ink in water: the edges bleed,
// wisps come loose and drift away, and what fades in or out does so in blooms.
// Needs WebGL. Without it the ink is shown as it was drawn.

const MAX_WIDTH = 1700 // pixels. Ink is soft, so sharper than this is a waste

const VERTEX = `
attribute vec2 corner;
varying vec2 uv;
void main() { uv = corner * 0.5 + 0.5; gl_Position = vec4(corner, 0.0, 1.0); }`

const NOISE = `
precision highp float;
varying vec2 uv;
uniform vec2 size; // of the view, in CSS pixels
uniform float time;
float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}
float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
             mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
}
float cloud(vec2 p) { return noise(p) * 0.6 + noise(p * 2.3 + 7.1) * 0.28 + noise(p * 5.1 + 3.7) * 0.12; }
vec2 curl(vec2 p) {
  float n = noise(p);
  return vec2(noise(p + vec2(0.0, 0.15)) - n, n - noise(p + vec2(0.15, 0.0))) / 0.15;
}`

// The loose ink: carried by the water, thinning out
const DRIFT = `${NOISE}
uniform sampler2D ink;
uniform sampler2D loose;
uniform vec2 shift; // how far the map moved, in CSS pixels
uniform float dt;
void main() {
  vec2 at = uv * size;
  vec2 water = curl(at * 0.011 + vec2(0.0, -time * 0.10)) * 40.0
             + curl(at * 0.035 + vec2(time * 0.13, 0.0)) * 20.0 + vec2(3.0, 16.0);
  vec4 before = texture2D(loose, uv - (water * dt + shift) / size);
  before = max(before * exp(-dt * 1.25) - 0.0016, 0.0);
  vec4 now = texture2D(ink, uv);
  gl_FragColor = mix(before, now, smoothstep(-0.04, 0.12, now.a - before.a));
}`

const SHOW = `${NOISE}
uniform sampler2D ink;
uniform sampler2D loose;
void main() {
  vec2 at = uv * size;
  vec2 wobble = (vec2(cloud(at * 0.055 + time * 0.22), cloud(at * 0.055 + 31.0 - time * 0.19)) - 0.5) * 2.8
              + (vec2(noise(at * 0.33), noise(at * 0.33 + 17.0)) - 0.5) * 0.8;
  vec4 solid = texture2D(ink, uv + wobble / size);
  // Whatever is only half there blooms out of the noise
  float grain = cloud(at * 0.045 + vec2(0.0, time * 0.05));
  float there = smoothstep(grain * 0.7, grain * 0.7 + 0.28, solid.a);
  solid *= there / max(solid.a, 0.004);
  // Never one flat black
  solid.rgb += solid.a * vec3(0.10, 0.075, 0.05) * smoothstep(0.45, 0.8, cloud(at * 0.02 + 5.0 + time * 0.03));
  solid *= 0.9 + 0.1 * noise(at * 0.08);

  vec4 wisps = texture2D(loose, uv + wobble * 2.0 / size);
  wisps *= 0.85 * smoothstep(0.24, 0.62, cloud(at * 0.028 - vec2(0.0, time * 0.16)));
  gl_FragColor = solid + wisps * (1.0 - solid.a);
}`

export function createInkWater(canvas) {
  const layer = document.createElement('canvas')
  const ctx = layer.getContext('2d')
  const view = { width: 0, height: 0 }
  let gl = null
  let plain = null
  let drift = null
  let show = null
  let source = null
  let pools = [] // the loose ink, before and after

  function program(fragment) {
    const made = gl.createProgram()
    for (const [type, code] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, fragment]]) {
      const shader = gl.createShader(type)
      gl.shaderSource(shader, code)
      gl.compileShader(shader)
      gl.attachShader(made, shader)
    }
    gl.bindAttribLocation(made, 0, 'corner')
    gl.linkProgram(made)
    if (!gl.getProgramParameter(made, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(made) || 'No ink')
    const places = new Map()
    return {
      made,
      at: (name) => {
        if (!places.has(name)) places.set(name, gl.getUniformLocation(made, name))
        return places.get(name)
      },
    }
  }

  function texture() {
    const made = gl.createTexture()
    gl.bindTexture(gl.TEXTURE_2D, made)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    return made
  }

  function start() {
    drift = program(DRIFT)
    show = program(SHOW)
    source = texture()
    pools = [0, 1].map(() => ({ texture: texture(), frame: gl.createFramebuffer() }))
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
    gl.enableVertexAttribArray(0)
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true)
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true)
    fill()
  }

  // Half the size is plenty for the wisps
  function fill() {
    if (!gl || !pools.length || !layer.width) return
    for (const pool of pools) {
      pool.width = Math.ceil(layer.width / 2)
      pool.height = Math.ceil(layer.height / 2)
      gl.bindTexture(gl.TEXTURE_2D, pool.texture)
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, pool.width, pool.height, 0, gl.RGBA, gl.UNSIGNED_BYTE, null)
      gl.bindFramebuffer(gl.FRAMEBUFFER, pool.frame)
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, pool.texture, 0)
    }
  }

  function pour(pass, target, width, height, time) {
    gl.bindFramebuffer(gl.FRAMEBUFFER, target)
    gl.viewport(0, 0, width, height)
    gl.useProgram(pass.made)
    gl.uniform1i(pass.at('ink'), 0)
    gl.uniform1i(pass.at('loose'), 1)
    gl.uniform2f(pass.at('size'), view.width, view.height)
    gl.uniform1f(pass.at('time'), time % 900)
  }

  // Phones may take the graphics memory back while the page is in the background
  const onLost = (e) => { e.preventDefault(); pools = [] }
  const onRestored = () => { try { start() } catch { pools = [] } }

  try {
    gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false })
    if (gl) {
      start()
      canvas.addEventListener('webglcontextlost', onLost)
      canvas.addEventListener('webglcontextrestored', onRestored)
    }
  } catch {
    gl = null
  }
  if (!gl) plain = canvas.getContext('2d')

  return {
    ctx,

    measure(width, height) {
      const sharpness = Math.min(window.devicePixelRatio || 1, 1.5, MAX_WIDTH / width)
      Object.assign(view, { width, height })
      canvas.width = layer.width = Math.round(width * sharpness)
      canvas.height = layer.height = Math.round(height * sharpness)
      ctx.setTransform(sharpness, 0, 0, sharpness, 0, 0)
      fill()
    },

    // Ready for the next frame to be drawn on ctx
    clear() { ctx.clearRect(0, 0, view.width, view.height) },

    // Forgets the wisps, when the picture jumps to somewhere else
    settle() { fill() },

    render(time, dt, shift = { x: 0, y: 0 }) {
      if (plain) {
        plain.clearRect(0, 0, canvas.width, canvas.height)
        plain.drawImage(layer, 0, 0)
        return
      }
      if (!pools.length || !layer.width) return
      const [before, after] = pools
      gl.activeTexture(gl.TEXTURE0)
      gl.bindTexture(gl.TEXTURE_2D, source)
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, layer)
      gl.activeTexture(gl.TEXTURE1)
      gl.bindTexture(gl.TEXTURE_2D, before.texture)
      pour(drift, after.frame, after.width, after.height, time)
      gl.uniform2f(drift.at('shift'), shift.x, -shift.y)
      gl.uniform1f(drift.at('dt'), dt)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
      gl.bindTexture(gl.TEXTURE_2D, after.texture)
      pour(show, null, canvas.width, canvas.height, time)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
      gl.activeTexture(gl.TEXTURE0)
      pools.reverse()
    },

    dispose() {
      canvas.removeEventListener('webglcontextlost', onLost)
      canvas.removeEventListener('webglcontextrestored', onRestored)
      if (!gl) return
      // The canvas keeps its context, and may be used again
      for (const pool of pools) {
        gl.deleteTexture(pool.texture)
        gl.deleteFramebuffer(pool.frame)
      }
      gl.deleteTexture(source)
      for (const pass of [drift, show]) if (pass) gl.deleteProgram(pass.made)
      pools = []
    },
  }
}
