import { useCallback, useEffect, useRef, useState } from 'react'
import MapFlight from '../components/login/MapFlight'
import { Journey3D } from '../components/map/Journey3D'
import { unlockAudio } from '../components/map/narrator'
import { ControlIcon } from '../components/map/ListenerControls'
import { createSoundscape, saveSounds, savedSounds, unlockSounds } from '../components/map/soundscape'
import { EFFECTS, soundsFor } from '../data/soundscape'
import { loadTravelPath } from '../data/loadTravelPath'
import { isTold } from '../data/narration'
import StopList from './StopList'
import './JourneyPage.css'

// Both hold the id of a stop, which survives stops being added to the path
const PLACE_KEY = 'mythranos-listener-stop' // where they are, if in the middle of it
const FINISHED_KEY = 'mythranos-listener-finished' // the last stop when they heard it all
const UNTOLD = 'untold:' // put before that id if its own story was not recorded yet
const FADE_MS = 1400 // .journey-dark

function recall(key) {
  try { return localStorage.getItem(key) } catch { return null }
}

function remember(key, id) {
  try {
    if (id) localStorage.setItem(key, id)
    else localStorage.removeItem(key)
  } catch {
    // Private browsing: they just start over next time
  }
}

// Where to pick up the journey: { at, after }, or null to start at the beginning.
// `after` is set when they had heard it all and more has been added since: new
// stops, or the story of the last one (then `at` is that same stop).
function findResume(path) {
  const at = path.findIndex((wp) => wp.id === recall(PLACE_KEY))
  if (at >= 0) return { at, after: -1 }
  const finished = recall(FINISHED_KEY) ?? ''
  const after = path.findIndex((wp) => wp.id === finished.replace(UNTOLD, ''))
  if (after < 0) return null
  if (finished.startsWith(UNTOLD) && isTold(path, after)) return { at: after, after }
  const next = path.findIndex((wp, i) => i > after && wp.type === 'event')
  return next < 0 ? null : { at: next, after }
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

// The medallion on the start button
function Compass() {
  return (
    <svg className="journey-start-compass" viewBox="-32 -32 64 64" aria-hidden="true">
      <defs>
        <linearGradient id="compass-gold" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffe9b0" />
          <stop offset="0.45" stopColor="#d09a4a" />
          <stop offset="1" stopColor="#8a5a22" />
        </linearGradient>
        <radialGradient id="compass-dark" cy="0.3">
          <stop offset="0" stopColor="#4d2c15" />
          <stop offset="1" stopColor="#1b0e06" />
        </radialGradient>
      </defs>
      <circle r="29" fill="url(#compass-dark)" stroke="url(#compass-gold)" strokeWidth="2.4" />
      <circle r="23.5" fill="none" stroke="#d09a4a" strokeWidth="2.6" strokeDasharray="0.7 5.452" />
      <circle r="21" fill="none" stroke="#d09a4a" strokeWidth="0.7" />
      <g className="journey-start-star">
        {[45, 135, 225, 315, 0, 90, 180, 270].map((angle, i) => {
          const [tip, waist] = i < 4 ? [13, 3.4] : [20, 4.2]
          return (
            <g key={angle} transform={`rotate(${angle})`}>
              <path d={`M0 ${-tip}L${-waist} ${-waist}L0 0Z`} fill="#ffe3a3" />
              <path d={`M0 ${-tip}L${waist} ${-waist}L0 0Z`} fill="#8f5c24" />
            </g>
          )
        })}
      </g>
      <circle r="2.2" fill="#2a1609" stroke="#ffe3a3" strokeWidth="0.9" />
    </svg>
  )
}

// The page shared with the players: the journey to listen to, and nothing else.
// It is a separate entry (journey.html) without sign-in, so keep anything of
// the DM's out of what it imports.
export default function JourneyPage() {
  const [waypoints, setWaypoints] = useState(null)
  const [phase, setPhase] = useState('start') // start | leaving | playing
  const [resume, setResume] = useState(null) // see findResume
  const sessionRef = useRef(null) // { audio, startAt } of the current listen

  useWakeLock(phase === 'playing')

  const firstEvent = waypoints?.findIndex((wp) => wp.type === 'event') ?? 0
  const music = waypoints && soundsFor(waypoints, resume ? resume.at : firstEvent).music
  const { sounds, heard, toggle } = useMusic(music, phase === 'start')

  useEffect(() => {
    let cancelled = false
    loadTravelPath().then((path) => {
      if (cancelled) return
      setWaypoints(path)
      setResume(findResume(path))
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
    // At the first stop there is nothing to come back to
    const begun = index > waypoints.findIndex((wp) => wp.type === 'event')
    remember(PLACE_KEY, begun ? waypoints[index].id : null)
  }, [waypoints])

  // Back to the list, to begin somewhere else
  const handleLeave = useCallback(() => {
    setResume(findResume(waypoints))
    setPhase('start')
  }, [waypoints])

  // Past the last stop
  const handleStop = useCallback(() => {
    remember(PLACE_KEY, null)
    const last = waypoints.filter((wp) => wp.type === 'event').pop()
    remember(FINISHED_KEY, (isTold(waypoints, waypoints.indexOf(last)) ? '' : UNTOLD) + last.id)
    setResume(null)
    setPhase('start')
  }, [waypoints])

  if (phase === 'playing') {
    return (
      <Journey3D
        waypoints={waypoints}
        onStop={handleStop}
        listener={{ ...sessionRef.current, onArrive: handleArrive, onLeave: handleLeave }}
      />
    )
  }

  return (
    <div className="journey-start">
      <MapFlight quiet />
      <div className="journey-start-shade" />
      {waypoints && (
        <main className="journey-start-main" inert={phase === 'leaving' ? '' : undefined}>
          <button type="button" className="journey-start-button" onClick={() => begin(resume ? resume.at : firstEvent)}>
            <Compass />
            <span className="journey-start-label">
              {resume ? 'Continue your journey' : 'Listen to your journey'}
            </span>
          </button>
          {resume && (
            <p>
              {resume.after >= 0
                ? `There is more to tell ${resume.at === resume.after ? 'in' : 'since'} ${waypoints[resume.after].label}.`
                : `You were in ${waypoints[resume.at].label}.`}{' '}
              <button type="button" onClick={() => begin(firstEvent)}>Start from the beginning</button>
            </p>
          )}
          <StopList waypoints={waypoints} at={resume && resume.after < 0 ? resume.at : -1} onPick={begin} />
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
