import { useCallback, useEffect, useRef, useState } from 'react'
import MapFlight from '../components/login/MapFlight'
import { Journey3D } from '../components/map/Journey3D'
import { unlockAudio } from '../components/map/narrator'
import { ControlIcon } from '../components/map/ListenerControls'
import { createSoundscape, saveSounds, savedSounds, unlockSounds } from '../components/map/soundscape'
import { EFFECTS, soundsFor } from '../data/soundscape'
import { loadTravelPath } from '../data/loadTravelPath'
import './JourneyPage.css'

const PLACE_KEY = 'mythranos-listener-stop'
const FADE_MS = 1400 // .journey-dark

function savedPlace() {
  try { return localStorage.getItem(PLACE_KEY) } catch { return null }
}

function savePlace(id) {
  try {
    if (id) localStorage.setItem(PLACE_KEY, id)
    else localStorage.removeItem(PLACE_KEY)
  } catch {
    // Private browsing: they just start over next time
  }
}

// Phones would otherwise go dark in the middle of a story
function useWakeLock(active) {
  useEffect(() => {
    if (!active || !navigator.wakeLock) return
    let lock = null
    let done = false
    const request = () => {
      if (document.visibilityState !== 'visible') return
      navigator.wakeLock.request('screen').then((l) => {
        lock = l
        if (done) l.release()
      }).catch(() => {})
    }
    request()
    document.addEventListener('visibilitychange', request)
    return () => {
      done = true
      document.removeEventListener('visibilitychange', request)
      lock?.release()
    }
  }, [active])
}

// The music that plays on the start page, and on into the journey. Browsers keep a
// page silent until it is tapped, unless they have let it play before, so this
// starts at once if it may and otherwise with the first tap or key anywhere.
function useMusic(music, atStart) {
  const [sounds, setSounds] = useState(null)
  const [heard, setHeard] = useState(false)

  useEffect(() => {
    const context = unlockSounds()
    const soundscape = createSoundscape({ enabled: savedSounds(), effects: Object.values(EFFECTS) })
    const update = () => setHeard(context.state === 'running' && soundscape.enabled && !soundscape.muted)
    context.addEventListener('statechange', update)
    setSounds(soundscape)
    return () => {
      context.removeEventListener('statechange', update)
      soundscape.dispose()
    }
  }, [])

  useEffect(() => {
    if (!sounds || !atStart || !music) return
    sounds.setTravelling(true) // as loud as on the road
    sounds.setMusic(music)
    setHeard(unlockSounds().state === 'running' && sounds.enabled && !sounds.muted)

    // The music button decides for itself
    const wake = (e) => { if (!e.target.closest?.('.journey-start-music')) unlockSounds() }
    const events = ['pointerdown', 'pointerup', 'keydown']
    events.forEach((name) => window.addEventListener(name, wake))
    // No music from a tab that is left behind
    const onVisibility = () => sounds.hold(document.hidden)
    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      events.forEach((name) => window.removeEventListener(name, wake))
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [sounds, atStart, music])

  const toggle = () => {
    const on = !heard
    if (on) {
      unlockSounds()
      sounds.setMuted(false)
    }
    sounds.setEnabled(on)
    saveSounds(on)
    setHeard(on)
  }

  return { sounds, heard, toggle }
}

// The page shared with the players: the journey to listen to, and nothing else.
// It is a separate entry (journey.html) without sign-in, so keep anything of
// the DM's out of what it imports.
export default function JourneyPage() {
  const [waypoints, setWaypoints] = useState(null)
  const [phase, setPhase] = useState('start') // start | leaving | playing
  const [resumeAt, setResumeAt] = useState(-1)
  const sessionRef = useRef(null) // { audio, startAt } of the current listen

  useWakeLock(phase === 'playing')

  const firstEvent = waypoints?.findIndex((wp) => wp.type === 'event') ?? 0
  const resuming = resumeAt >= 0
  const music = waypoints && soundsFor(waypoints, resuming ? resumeAt : firstEvent).music
  const { sounds, heard, toggle } = useMusic(music, phase === 'start')

  useEffect(() => {
    let cancelled = false
    loadTravelPath().then((path) => {
      if (cancelled) return
      setWaypoints(path)
      setResumeAt(path.findIndex((wp) => wp.id === savedPlace()))
    })
    return () => { cancelled = true }
  }, [])

  const begin = (startAt) => {
    // Must happen during the tap, or phones will not let him speak later
    unlockSounds()
    sessionRef.current = { audio: unlockAudio(), sounds, startAt }
    setPhase('leaving')
    setTimeout(() => setPhase('playing'), FADE_MS)
  }

  const handleArrive = useCallback((index) => {
    const events = waypoints.map((wp, i) => (wp.type === 'event' ? i : -1)).filter((i) => i >= 0)
    // Nothing to come back to at either end
    const worthwhile = index > events[0] && index < events[events.length - 1]
    savePlace(worthwhile ? waypoints[index].id : null)
    setResumeAt(worthwhile ? index : -1)
  }, [waypoints])

  const handleStop = useCallback(() => setPhase('start'), [])

  if (phase === 'playing') {
    return (
      <Journey3D
        waypoints={waypoints}
        onStop={handleStop}
        listener={{ ...sessionRef.current, onArrive: handleArrive }}
      />
    )
  }

  return (
    <div className="journey-start">
      <MapFlight quiet />
      <div className="journey-start-shade" />
      {waypoints && (
        <main className="journey-start-main" inert={phase === 'leaving' ? '' : undefined}>
          <button type="button" className="journey-start-button" onClick={() => begin(resuming ? resumeAt : firstEvent)}>
            {resuming ? 'Continue your journey' : 'Listen to your journey'}
          </button>
          {resuming && (
            <p>
              You were in {waypoints[resumeAt].label}.{' '}
              <button type="button" onClick={() => begin(firstEvent)}>Start from the beginning</button>
            </p>
          )}
          <button type="button" className="journey-start-music" aria-pressed={heard} onClick={toggle}>
            <ControlIcon icon={heard ? 'music' : 'noMusic'} />
            {heard ? 'Music on' : 'Play music'}
          </button>
        </main>
      )}
      {phase === 'leaving' && <div className="journey-dark" />}
    </div>
  )
}
