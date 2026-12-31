// Music, background sounds and effects under the narrator of the 3D journey.
//
// This goes through Web Audio, not audio elements like the narrator, because
// iPhones ignore the volume of an audio element, and everything here fades.

const SCENE_FADE = 1.8 // seconds to cross from one place to the next
const MUSIC_FADE = 2.5 // short enough for a new theme to be heard on the road there
const DUCK_FADE = 0.8
const DETAIL_FADE = 0.5 // many recordings end in the middle of the sound
const HUSH_FADE = 2.5
const LOOP_OVERLAP = 1.5 // the end of a loop is blended into its start
const MUSIC_OVERLAP = 5
const REFERENCE = 0.1 // the narrator's loudness (RMS), which every sound is brought to first
const DUCKED = { ambience: 0.6, music: 0.4 } // how much is left under the voice
const SWELL = 1.7 // the music on the road, where it is all there is to hear

const SOUNDS_KEY = 'mythranos-journey-sounds'

// Whether they were left on. Without localStorage (private browsing) they are.
export function savedSounds() {
  try { return localStorage.getItem(SOUNDS_KEY) !== 'off' } catch { return true }
}

export function saveSounds(on) {
  try { localStorage.setItem(SOUNDS_KEY, on ? 'on' : 'off') } catch { /* on again next time */ }
}

let shared = null

// One for the whole page. Call this while handling a tap, or phones stay silent.
export function unlockSounds() {
  shared ??= new AudioContext()
  // Otherwise the mute switch on iPhones silences this but not the narrator
  if (navigator.audioSession) navigator.audioSession.type = 'playback'
  shared.resume().catch(() => {})
  return shared
}

// Loudness of the parts where something is heard, so that a distant crow with
// silence around it is not mistaken for a quiet sound. `from` is the second at
// which it first gets that loud, give or take, for music with a slow beginning.
function measure(buffer) {
  const data = buffer.getChannelData(0)
  const size = Math.round(buffer.sampleRate * 0.4)
  const blocks = []
  for (let from = 0; from < data.length; from += size) {
    const to = Math.min(from + size, data.length)
    let sum = 0
    for (let i = from; i < to; i++) sum += data[i] * data[i]
    blocks.push(sum / (to - from))
  }
  const audible = Math.max(...blocks) / 10
  const heard = blocks.filter((b) => b >= audible)
  const loudness = heard.reduce((a, b) => a + b, 0) / heard.length
  return {
    level: REFERENCE / Math.max(Math.sqrt(loudness), 0.001),
    from: blocks.findIndex((b) => b >= loudness / 2) * 0.4,
  }
}

// Shortens a recording so that it can repeat without a seam or a gap
function makeLoop(context, buffer, seconds) {
  const overlap = Math.min(Math.round(seconds * buffer.sampleRate), Math.floor(buffer.length / 3))
  const length = buffer.length - overlap
  const loop = context.createBuffer(buffer.numberOfChannels, length, buffer.sampleRate)
  for (let c = 0; c < buffer.numberOfChannels; c++) {
    const from = buffer.getChannelData(c)
    const to = loop.getChannelData(c)
    to.set(from.subarray(0, length))
    for (let i = 0; i < overlap; i++) {
      const turn = (i / overlap) * (Math.PI / 2)
      to[i] = from[i] * Math.sin(turn) + from[length + i] * Math.cos(turn)
    }
  }
  return loop
}

// Scenes, music and effects are described in src/data/soundscape.js. `effects` are
// the ones to have ready at all times, because they must be heard at once.
export function createSoundscape({ enabled = true, effects = [] } = {}) {
  const context = unlockSounds()
  const sounds = new Map() // src -> promise of { buffer, level, from }
  const wanted = { scene: null, music: null }
  const playing = { scene: null, music: null }
  let on = enabled
  let speaking = false
  let travelling = false
  let disposed = false
  let muted = false
  let story = null // what was heard at a moment of it, and may still ring

  const gain = (value, to) => {
    const node = context.createGain()
    node.gain.value = value
    node.connect(to)
    return node
  }
  const master = gain(1, context.destination)
  const buses = { ambience: gain(1, master), music: gain(1, master), effects: gain(1, master) }

  function fade(node, value, seconds) {
    const now = context.currentTime
    node.gain.cancelScheduledValues(now)
    node.gain.setValueAtTime(node.gain.value, now)
    node.gain.linearRampToValueAtTime(value, now + seconds)
  }

  function load(src, overlap = 0) {
    if (!sounds.has(src)) {
      const loading = fetch(src)
        .then((res) => {
          if (!res.ok) throw new Error(`${src}: ${res.status}`)
          return res.arrayBuffer()
        })
        .then((bytes) => context.decodeAudioData(bytes))
        .then((buffer) => ({
          ...measure(buffer),
          buffer: overlap ? makeLoop(context, buffer, overlap) : buffer,
        }))
      // The journey goes on without it, and tries again the next time
      loading.catch(() => sounds.delete(src))
      sounds.set(src, loading)
    }
    return sounds.get(src)
  }

  const loadScene = (scene) => [
    ...(scene.loops ?? []).map((l) => load(l.src, LOOP_OVERLAP)),
    ...(scene.details ?? []).map((d) => load(d.src)),
    ...(scene.moments ?? []).map(([, sound]) => load(sound.src)),
  ]

  function source({ buffer, level }, volume, to, fadeIn = 0) {
    const node = context.createBufferSource()
    const amp = gain(fadeIn ? 0 : level * volume, to)
    if (fadeIn) fade(amp, level * volume, fadeIn)
    node.buffer = buffer
    node.connect(amp)
    node.addEventListener('ended', () => amp.disconnect())
    return node
  }

  // Sounds that belong together, and fade out together before they stop
  function group(bus) {
    const out = gain(1, bus)
    const live = new Set()
    const loops = new Map() // src -> its own volume
    const hushed = new Set()
    let stopped = false
    return {
      out,
      get stopped() { return stopped || disposed },
      add(node, when = 0, from = 0) {
        live.add(node)
        node.addEventListener('ended', () => live.delete(node))
        node.start(when, from)
      },
      repeat({ src, volume }, overlap, fadeIn, skipIntro = false) {
        load(src, overlap).then((sound) => {
          if (stopped || disposed) return
          const own = gain(hushed.has(src) ? 0 : 1, out)
          loops.set(src, own)
          const node = source(sound, volume, own, fadeIn)
          node.loop = true
          // Past the blend, which can be faint
          this.add(node, 0, skipIntro ? Math.max(overlap, Math.min(sound.from, node.buffer.duration / 2)) : overlap)
        }).catch(() => {})
      },
      hush(src, on) {
        if (on === hushed.has(src)) return
        if (on) hushed.add(src)
        else hushed.delete(src)
        if (loops.has(src)) fade(loops.get(src), on ? 0 : 1, HUSH_FADE)
      },
      stop(fadeOut) {
        stopped = true
        fade(out, 0, fadeOut)
        live.forEach((node) => node.stop(context.currentTime + fadeOut))
      },
    }
  }

  // A detail is heard now and then, never at the same interval. Timed by the
  // audio itself, so that it waits while the journey is paused.
  function scatter(voice, detail, sound, first) {
    const [min, max] = detail.every
    const wait = (min + Math.random() * (max - min)) * (first ? 0.4 : 1)
    const pan = context.createStereoPanner()
    pan.pan.value = Math.random() * 1.4 - 0.7
    pan.connect(voice.out)
    const end = gain(1, pan)
    const node = source(sound, detail.volume, end)
    node.addEventListener('ended', () => {
      pan.disconnect()
      if (!voice.stopped) scatter(voice, detail, sound, false)
    })
    const when = context.currentTime + wait
    const stop = when + sound.buffer.duration
    end.gain.setValueAtTime(1, stop - DETAIL_FADE)
    end.gain.linearRampToValueAtTime(0, stop)
    voice.add(node, when)
  }

  function startScene(scene) {
    const voice = group(buses.ambience)
    scene.loops?.forEach((l) => voice.repeat(l, LOOP_OVERLAP, SCENE_FADE))
    scene.details?.forEach((d) => load(d.src).then((sound) => {
      if (!voice.stopped) scatter(voice, d, sound, true)
    }).catch(() => {}))
    return voice
  }

  function startMusic(music) {
    const voice = group(buses.music)
    voice.repeat(music, MUSIC_OVERLAP, MUSIC_FADE, true)
    return voice
  }

  function change(kind, next, start, seconds) {
    if (next === wanted[kind]) return
    wanted[kind] = next
    playing[kind]?.stop(seconds)
    playing[kind] = next && on ? start(next) : null
  }

  // Decoded sounds are large, so forget the ones that are not needed any more
  function forget(coming) {
    const keep = new Set([wanted.scene, coming].flatMap((s) => [...(s?.loops ?? []), ...(s?.details ?? []), ...(s?.moments ?? []).map(([, sound]) => sound)]).map((s) => s.src))
    keep.add(wanted.music?.src)
    effects.forEach((e) => keep.add(e.src))
    for (const src of sounds.keys()) if (!keep.has(src)) sounds.delete(src)
  }

  function ready(src, start) {
    if (!on) return
    const asked = context.currentTime
    load(src).then((sound) => {
      // Too late to belong to what is seen
      if (!disposed && on && context.currentTime - asked <= 0.5) start(sound)
    }).catch(() => {})
  }

  function balance() {
    const music = speaking ? DUCKED.music : travelling ? SWELL : 1
    fade(buses.ambience, speaking ? DUCKED.ambience : 1, DUCK_FADE)
    fade(buses.music, music, speaking ? DUCK_FADE : DUCK_FADE * 2)
  }

  const loadEffects = () => effects.forEach((e) => load(e.src).catch(() => {}))
  if (on) loadEffects()

  return {
    get enabled() { return on },
    get muted() { return muted },

    setScene(scene, seconds = SCENE_FADE) {
      story?.stop(0.6)
      story = null
      change('scene', scene, startScene, seconds)
    },
    setMusic(music, seconds = MUSIC_FADE) { change('music', music, startMusic, seconds) },

    // Fetches what the next place needs
    prepare(scene) {
      if (!on) return
      forget(scene)
      if (scene) loadScene(scene).forEach((p) => p.catch(() => {}))
    },

    effect({ src, volume }) {
      ready(src, (sound) => source(sound, volume, buses.effects).start())
    },

    // The same, but it belongs to the story told here and ends with it
    moment({ src, volume }) {
      const here = story ??= group(buses.effects)
      ready(src, (sound) => { if (!here.stopped) here.add(source(sound, volume, here.out)) })
    },

    // One of the background sounds here is over, or back if he is rewound
    hush(src, on) { playing.scene?.hush(src, on) },

    // Makes room for the voice
    setSpeaking(next) {
      speaking = next
      balance()
    },

    setTravelling(next) {
      travelling = next
      balance()
    },

    setEnabled(next) {
      if (next === on) return
      on = next
      if (on) loadEffects()
      for (const [kind, start] of [['scene', startScene], ['music', startMusic]]) {
        playing[kind]?.stop(0.4)
        playing[kind] = on && wanted[kind] ? start(wanted[kind]) : null
      }
      story?.stop(0.4)
      story = null
      if (on && wanted.scene) loadScene(wanted.scene).forEach((p) => p.catch(() => {}))
    },

    hold(held) {
      if (held) context.suspend().catch(() => {})
      else context.resume().catch(() => {})
    },

    setMuted(next) {
      muted = next
      fade(master, muted ? 0 : 1, 0.15)
    },

    dispose() {
      disposed = true
      playing.scene?.stop(0)
      playing.music?.stop(0)
      master.disconnect()
      context.suspend().catch(() => {})
    },
  }
}
