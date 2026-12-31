import gsap from 'gsap'

const FADE = 0.3
const SILENCE = 'data:audio/wav;base64,UklGRsQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YaAAAACAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICA'

// Call this while handling a tap, and give the element to createNarrator. It may
// then start by itself later, also on phones.
export function unlockAudio() {
  const audio = new Audio(SILENCE)
  audio.play().catch(() => {})
  return audio
}

// Plays one recording at a time. Everything goes through a single audio element,
// because phones only let an element play by itself after it was started by a tap.
//
// Status: idle | playing | paused | blocked (the browser wants a tap first) |
// ended | failed
export function createNarrator(onStatus, audio = new Audio()) {
  const listening = new AbortController()
  audio.preload = 'auto'
  let current = null
  let handlers = {}
  let status = 'idle'
  let fade = null

  function setStatus(next) {
    status = next
    onStatus(next)
  }

  function use(src) {
    fade?.kill()
    fade = null
    audio.pause()
    audio.volume = 1
    if (src === current) return
    current = src
    if (src) audio.src = src
    else audio.removeAttribute('src')
  }

  function fail(next) {
    setStatus(next)
    handlers.onFail?.(next)
  }

  function start() {
    const src = current
    setStatus('playing')
    audio.play().catch((err) => {
      // Paused or replaced before it got going: not a failure
      if (src !== current || status !== 'playing' || err.name === 'AbortError') return
      fail(err.name === 'NotAllowedError' ? 'blocked' : 'failed')
    })
  }

  audio.addEventListener('ended', () => {
    setStatus('ended')
    handlers.onEnd?.()
  }, { signal: listening.signal })

  return {
    get status() { return status },
    get time() { return audio.currentTime },
    // 0 as long as it is not known, or there is nothing to play
    get length() { return current && Number.isFinite(audio.duration) ? audio.duration : 0 },

    // onFail: it cannot play now, so nobody should wait for it
    play(src, { onEnd, onFail }) {
      use(src)
      handlers = { onEnd, onFail }
      audio.currentTime = 0
      start()
    },

    toggle() {
      if (status === 'playing') {
        audio.pause()
        setStatus('paused')
      } else if (current) {
        start() // an ended recording starts over
      }
    },

    // Goes on from there, or waits there while paused
    seek(seconds) {
      if (!this.length) return
      audio.currentTime = Math.max(0, Math.min(this.length - 0.3, seconds))
      if (status === 'ended') start()
    },

    // Fades out what is playing, then starts loading the next one
    stop(next = null) {
      handlers = {}
      const wasPlaying = status === 'playing'
      setStatus('idle')
      fade?.kill()
      if (!wasPlaying) return use(next)
      fade = gsap.to(audio, { volume: 0, duration: FADE, ease: 'none', onComplete: () => use(next) })
    },

    setMuted(muted) { audio.muted = muted },

    dispose() {
      listening.abort()
      handlers = {}
      use(null)
    },
  }
}
