import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import gsap from 'gsap'
import { TILT, buildRoute, pointAt, tilesAround } from '../tilted/mapGeometry'
import { INK, createMotes, drawMotes, drawRoad, drawStop } from '../tilted/ink'
import { createStage } from '../tilted/stage'
import TiltedPlane, { preloadImages, preloadTiles } from '../tilted/TiltedPlane'
import { portraitsFor } from '../../data/loginStops'
import { narrationFor } from '../../data/narration'
import { EFFECTS, soundsFor } from '../../data/soundscape'
import { JourneyControls } from './JourneyControls'
import { ListenerControls } from './ListenerControls'
import { PortraitStrip, PortraitWalls, useWalls } from './JourneyPortraits'
import { createNarrator } from './narrator'
import { createSoundscape } from './soundscape'
import { arriveTimeline, departTimeline, prefersReducedMotion, sigilHtml } from './teleportEffects'
import './Journey3D.css'

const WALK_SPEED = 170 // plane px per second, same pace as the flat journey
const ZOOM = 1.6
const FOCUS_Y = 0.68 // leaves room for the event text above the stop
const AUTO_DELAY = 4 // seconds spent at an event with Auto on
const AUTO_DELAY_EACH = 0.5 // and a little more for each portrait
const VOICE_PAUSE = 1.5 // seconds from the last word to moving on, with Auto on
const READING_SPEED = 16 // letters per second, where listeners have only the text
const VOICE_KEY = 'mythranos-journey-voice'
const SOUNDS_KEY = 'mythranos-journey-sounds'
const SIGIL_SIZE = 0.85
const GROUND_SQUASH = Math.cos((TILT * Math.PI) / 180)

function savedSounds() {
  try { return localStorage.getItem(SOUNDS_KEY) !== 'off' } catch { return true }
}

function describe(waypoints, index, pois) {
  const wp = waypoints[index]
  const poi = wp.linkedPoiId ? pois?.find((p) => p.id === wp.linkedPoiId) : null
  return {
    label: wp.label || poi?.name || 'Event',
    text: wp.customText || (poi ? `Location: ${poi.name}` : ''),
    session: wp.session,
    portraits: portraitsFor(waypoints, index),
    narration: narrationFor(waypoints, index),
  }
}

// The whole journey in order, played over the tilted map. Pauses at each event
// until the user moves on, like the flat JourneyPlayback.
//
// `listener` is for players, who only listen along: it always moves on by
// itself, pausing pauses everything, and they get ListenerControls.
//   audio    an element from unlockAudio()
//   startAt  index of the waypoint to begin at
//   onArrive called with the index of each waypoint it halts at
export function Journey3D({ waypoints, pois, onStop, listener = null }) {
  const rootRef = useRef(null)
  const planeRef = useRef(null)
  const canvasRef = useRef(null)
  const sigilsRef = useRef(null)
  const veilRef = useRef(null)
  const actionsRef = useRef({})
  const autoRef = useRef(!!listener)
  const listenerRef = useRef(listener)
  listenerRef.current = listener
  const poisRef = useRef(pois) // read at each stop, so a refresh can't restart the journey
  poisRef.current = pois

  const [baseLoaded, setBaseLoaded] = useState(false)
  const [tiles, setTiles] = useState([])
  const [event, setEvent] = useState(null)
  const [label, setLabel] = useState('')
  const [progress, setProgress] = useState(0)
  const [canGoBack, setCanGoBack] = useState(false)
  const [autoContinue, setAutoContinue] = useState(false)
  const [voiceOn, setVoiceOn] = useState(() => !!listener || localStorage.getItem(VOICE_KEY) !== 'off')
  const [voiceStatus, setVoiceStatus] = useState('idle')
  const voiceOnRef = useRef(voiceOn)
  const [soundsOn, setSoundsOn] = useState(savedSounds)
  const soundsOnRef = useRef(soundsOn)
  const [held, setHeld] = useState(false)
  const [muted, setMuted] = useState(false)
  const [place, setPlace] = useState({ at: 0, of: 1 }) // which halt, of how many

  const walls = useWalls(event?.portraits)

  const route = useMemo(() => buildRoute(waypoints), [waypoints])

  // Layout effect so its cleanup runs before React clears the refs it reads
  useLayoutEffect(() => {
    if (!baseLoaded) return
    const { points, nodes } = route
    const last = nodes.length - 1
    // Places to halt at: every event, plus both ends of the journey
    const halts = nodes.map((_, i) => i).filter((i) => i === 0 || i === last || waypoints[i].type === 'event')

    const stage = createStage({ root: rootRef.current, plane: planeRef.current, canvas: canvasRef.current })
    const motes = createMotes()
    const reduced = prefersReducedMotion()
    const listening = !!listenerRef.current
    const first = Math.max(0, halts.indexOf(listenerRef.current?.startAt))
    const state = { head: nodes[halts[first]].dist, zoom: ZOOM, veil: 1, spark: 0 }
    const camera = { x: nodes[halts[first]].x, y: nodes[halts[first]].y }
    let sigils = []
    let tileKeys = ''
    let time = 0
    let haltIdx = first
    let phase = 'intro' // intro | moving | halted | ending
    let timeline = null
    let holding = false // paused by a listener
    const sounds = createSoundscape({ enabled: soundsOnRef.current, effects: Object.values(EFFECTS) })
    const narrator = createNarrator((status) => {
      setVoiceStatus(status)
      sounds.setSpeaking(status === 'playing')
    }, listenerRef.current?.audio)

    function streamTiles() {
      const keys = tilesAround(camera, ZOOM / state.zoom)
      const joined = keys.join()
      if (joined === tileKeys) return
      tileKeys = joined
      setTiles(keys)
    }

    function drawParty(project) {
      const p = project(pointAt(points, state.head))
      if (!p) return
      const { ctx } = stage
      if (state.spark > 0) {
        // Ember halo: dark enough at the rim to stand out on the parchment
        const r = 34 * p.scale * state.spark
        const halo = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, r)
        halo.addColorStop(0, 'rgba(255, 236, 190, 1)')
        halo.addColorStop(0.22, 'rgba(255, 150, 40, 0.95)')
        halo.addColorStop(0.5, 'rgba(178, 62, 8, 0.5)')
        halo.addColorStop(1, 'rgba(120, 40, 5, 0)')
        ctx.fillStyle = halo
        ctx.beginPath()
        ctx.arc(p.x, p.y, r, 0, Math.PI * 2)
        ctx.fill()
      }
      ctx.globalAlpha = 1 - state.spark
      ctx.fillStyle = '#d4a843'
      ctx.strokeStyle = INK
      ctx.lineWidth = 1.4 * p.scale
      ctx.beginPath()
      ctx.ellipse(p.x, p.y, 5.5 * p.scale, 4.2 * p.scale, 0, 0, Math.PI * 2)
      ctx.fill()
      ctx.stroke()
      ctx.globalAlpha = 1
    }

    function render() {
      const project = stage.begin({
        ...camera,
        zoom: state.zoom,
        spin: -8 + (reduced ? 0 : Math.sin(time * 0.06) * 6),
      })
      drawRoad(stage.ctx, points, state.head, project)
      for (const i of halts) {
        if (nodes[i].dist > state.head + 0.5) break
        drawStop(stage.ctx, nodes[i], project)
      }
      drawParty(project)
      if (!reduced) drawMotes(stage.ctx, motes, time, stage.view.width, stage.view.height)
      for (const { el, node } of sigils) {
        const p = project(node)
        // Lay the sigil flat on the ground
        if (p) el.style.transform = `translate(${p.x}px, ${p.y}px) scale(${p.scale * SIGIL_SIZE}, ${p.scale * SIGIL_SIZE * GROUND_SQUASH})`
      }
      veilRef.current.style.opacity = state.veil
    }

    function tick(_time, deltaMs) {
      const dt = Math.min(deltaMs, 100) / 1000
      time += dt
      const target = pointAt(points, state.head)
      const follow = reduced ? 1 : 1 - Math.exp(-dt * 3)
      camera.x += (target.x - camera.x) * follow
      camera.y += (target.y - camera.y) * follow
      streamTiles()
      render()
    }

    function clearSigils() {
      sigils.forEach(({ el }) => el.remove())
      sigils = []
    }

    function addSigil(node) {
      const el = document.createElement('div')
      el.className = 'journey3d-sigil'
      el.innerHTML = sigilHtml()
      sigilsRef.current.append(el)
      sigils.push({ el, node })
      return { getElement: () => el } // what the shared timelines expect
    }

    function play(build) {
      timeline?.kill()
      clearSigils()
      timeline = gsap.timeline()
      build(timeline)
    }

    function arrive() {
      const travelled = phase === 'moving'
      phase = 'halted'
      const i = halts[haltIdx]
      const wp = waypoints[i]
      const { scene, music } = soundsFor(waypoints, i)
      sounds.setTravelling(false)
      sounds.setScene(scene)
      sounds.setMusic(music)
      if (travelled && wp.type === 'event') sounds.effect(EFFECTS.arrive)
      setProgress(Math.round((i / Math.max(1, last)) * 100))
      setCanGoBack(haltIdx > 0)
      setPlace({ at: haltIdx, of: halts.length })
      listenerRef.current?.onArrive(i)
      if (wp.type !== 'event' && i === 0) {
        setLabel(wp.label || 'Journey begins')
        play((tl) => tl.call(advance, null, 0.8))
        return
      }
      const info = describe(waypoints, i, poisRef.current)
      setLabel(wp.label || (i === last ? 'Journey complete' : info.label))
      if (wp.type === 'event') setEvent(info)
      if (wp.type !== 'event') play((tl) => tl.call(advance, null, AUTO_DELAY))
      else if (!speak()) autoAdvance(readingTime())
    }

    function readingTime() {
      const i = halts[haltIdx]
      const looking = AUTO_DELAY + AUTO_DELAY_EACH * portraitsFor(waypoints, i).length
      return listening ? looking + (waypoints[i].customText?.length ?? 0) / READING_SPEED : looking
    }

    // Moves on after a while, if Auto is on now and still is then
    function autoAdvance(delay) {
      if (autoRef.current) play((tl) => tl.call(() => { if (autoRef.current) advance() }, null, delay))
    }

    // Reads the current stop aloud. False if there is nothing to hear.
    function speak() {
      const src = voiceOnRef.current && narrationFor(waypoints, halts[haltIdx])
      if (!src) return false
      timeline?.kill()
      narrator.play(src, {
        onEnd: () => autoAdvance(VOICE_PAUSE),
        onFail: (why) => {
          // A listener would rather start it than miss it
          if (listening && why === 'blocked') hold(true)
          else autoAdvance(readingTime())
        },
      })
      return true
    }

    function hold(on) {
      if (phase === 'ending' || on === holding) return
      holding = on
      setHeld(on)
      timeline?.paused(on)
      sounds.hold(on)
      if (on ? narrator.status === 'playing' : ['paused', 'blocked'].includes(narrator.status)) narrator.toggle()
    }

    // Moving somewhere else while paused: forget the pause, without a word from
    // the stop being left
    function release() {
      if (holding) sounds.hold(false)
      holding = false
      setHeld(false)
    }

    // On the way to a halt: silence the last one and fetch what the next needs
    function prepareHalt() {
      const i = halts[haltIdx]
      preloadImages(portraitsFor(waypoints, i).map((p) => p.image))
      narrator.stop(voiceOnRef.current ? narrationFor(waypoints, i) : null)
      const { scene, music } = soundsFor(waypoints, i)
      sounds.setScene(null)
      sounds.setMusic(music) // already on the way there
      sounds.prepare(scene)
    }

    // Jump straight to a halt, without playing the road there
    function jumpTo(idx) {
      release()
      haltIdx = idx
      prepareHalt()
      phase = 'moving'
      setEvent(null)
      const { dist } = nodes[halts[idx]]
      play((tl) => {
        tl.to(state, { veil: 1, duration: 0.35, ease: 'sine.in' })
        tl.call(() => {
          Object.assign(state, { head: dist, zoom: ZOOM, spark: 0 })
          Object.assign(camera, pointAt(points, dist))
        })
        tl.to(state, { veil: 0, duration: 0.5, ease: 'sine.out' })
        tl.call(arrive)
      })
    }

    function addWalk(tl, from, to) {
      const length = to.dist - from.dist
      if (length <= 0) return
      const duration = Math.max(1.2, length / WALK_SPEED)
      tl.to(state, { head: to.dist, duration, ease: 'sine.inOut' })
      const zoom = ZOOM * (1 - gsap.utils.clamp(0, 0.28, length / 5000))
      tl.to(state, { zoom, duration: duration / 2, ease: 'sine.inOut', yoyo: true, repeat: 1 }, '<')
    }

    // Sigil collapses at the start, a spark leaps the arc, sigil flares on landing
    function addTeleport(tl, from, to, name) {
      const duration = gsap.utils.clamp(1.1, 1.9, (to.dist - from.dist) / 500)
      tl.call(() => {
        setLabel(name ? `Teleporting to ${name}` : 'Teleporting')
        sounds.effect(EFFECTS.teleport)
      })
      tl.add(departTimeline(addSigil(from)))
      tl.to(state, { spark: 1, duration: 0.2 }, '-=0.2')
      tl.to(state, { head: to.dist, duration, ease: 'power1.inOut' })
      tl.to(state, { zoom: ZOOM * 0.68, duration: duration / 2, ease: 'sine.inOut', yoyo: true, repeat: 1 }, '<')
      tl.add(arriveTimeline(addSigil(to)))
      tl.to(state, { spark: 0, duration: 0.4 }, '<0.4')
    }

    function advance() {
      if (phase === 'ending') return
      release()
      if (haltIdx === halts.length - 1) return finish()
      if (reduced) return jumpTo(haltIdx + 1)

      const from = halts[haltIdx]
      haltIdx++
      prepareHalt()
      const to = halts[haltIdx]
      sounds.setTravelling(true)
      phase = 'moving'
      setEvent(null)
      setLabel('')
      play((tl) => {
        let walkStart = from
        for (let i = from + 1; i <= to; i++) {
          if (!nodes[i].teleport) continue
          addWalk(tl, nodes[walkStart], nodes[i - 1])
          addTeleport(tl, nodes[i - 1], nodes[i], waypoints[i].label)
          walkStart = i
        }
        addWalk(tl, nodes[walkStart], nodes[to])
        tl.call(arrive)
      })
    }

    // Pull back from the map and fade out
    function finish() {
      if (phase === 'ending') return
      phase = 'ending'
      narrator.stop()
      sounds.setScene(null, 3)
      sounds.setMusic(null, 3.8)
      setEvent(null)
      setLabel('Journey complete')
      setProgress(100)
      play((tl) => {
        tl.to(state, { zoom: reduced ? ZOOM : 0.8, duration: 4, ease: 'sine.inOut' })
        tl.to(state, { veil: 1, duration: 1.4, ease: 'sine.in' }, 2.6)
        tl.call(onStop)
      })
    }

    function end() {
      phase = 'ending'
      narrator.stop()
      sounds.setScene(null, 0.35)
      sounds.setMusic(null, 0.35)
      setEvent(null)
      play((tl) => {
        tl.to(state, { veil: 1, duration: 0.35 })
        tl.call(onStop)
      })
    }

    actionsRef.current = {
      advance: () => { if (phase === 'halted') advance() },
      back: () => { if (phase !== 'ending' && haltIdx > 0) jumpTo(haltIdx - 1) },
      // While travelling, skip to where we are headed. At a halt, to the next.
      skip: () => {
        if (phase === 'ending' || phase === 'intro') return
        if (phase === 'moving') jumpTo(haltIdx)
        else if (haltIdx === halts.length - 1) finish()
        else jumpTo(haltIdx + 1)
      },
      end,
      hold: () => hold(!holding),
      mute: (on) => {
        narrator.setMuted(on)
        sounds.setMuted(on)
      },
      soundsChanged: () => sounds.setEnabled(soundsOnRef.current),
      // Travel to the next stop. Again while on the way: be there at once.
      next: () => {
        if (phase === 'halted') advance()
        else if (phase === 'moving') jumpTo(haltIdx)
      },
      first: () => { if (!['ending', 'intro'].includes(phase)) jumpTo(0) },
      last: () => { if (!['ending', 'intro'].includes(phase)) jumpTo(halts.length - 1) },
      // Auto waits for the voice, otherwise it moves on at once
      autoOn: () => { if (phase === 'halted' && narrator.status !== 'playing') advance() },
      listen: () => {
        if (phase !== 'halted') return
        timeline?.kill() // no moving on while he speaks, or is paused
        narrator.toggle()
      },
      voiceChanged: () => {
        if (phase !== 'halted') return
        if (voiceOnRef.current) speak()
        else {
          narrator.stop()
          autoAdvance(readingTime())
        }
      },
    }

    const resize = () => {
      stage.measure()
      stage.setFocus(0.5, FOCUS_Y)
    }
    resize()
    const observer = new ResizeObserver(resize)
    observer.observe(rootRef.current)

    let disposed = false
    setLabel(waypoints[halts[first]].label || 'Journey begins')
    setPlace({ at: first, of: halts.length })
    preloadTiles(tilesAround(camera)).then(() => {
      if (disposed || phase !== 'intro') return
      play((tl) => {
        tl.fromTo(state, { zoom: 1.1 }, { zoom: ZOOM, duration: 2.6, ease: 'sine.inOut' }, 0)
        tl.to(state, { veil: 0, duration: 1.4, ease: 'sine.out' }, 0)
        tl.call(arrive)
      })
    })
    gsap.ticker.add(tick)

    return () => {
      disposed = true
      actionsRef.current = {}
      gsap.ticker.remove(tick)
      timeline?.kill()
      narrator.dispose()
      sounds.dispose()
      clearSigils()
      observer.disconnect()
    }
  }, [baseLoaded, route, waypoints, onStop])

  useEffect(() => {
    const onKey = (e) => {
      const action = (listenerRef.current ? {
        Space: 'hold', ArrowRight: 'next', ArrowLeft: 'back', KeyM: 'mute',
      } : {
        Space: 'advance', ArrowRight: 'advance', ArrowLeft: 'back', Escape: 'end',
      })[e.code]
      if (!action) return
      // Let a focused button or checkbox handle Space itself
      if (e.code === 'Space' && e.target.closest?.('button, input')) return
      e.preventDefault()
      if (e.repeat) return
      if (action === 'mute') setMuted((m) => !m)
      else run(action)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  useEffect(() => { actionsRef.current.mute?.(muted) }, [muted, baseLoaded])

  function run(action) {
    // Before the map has loaded there is nothing to animate, but End must work
    if (action === 'end' && !actionsRef.current.end) onStop()
    else actionsRef.current[action]?.()
  }

  function toggleAuto() {
    const next = !autoContinue
    autoRef.current = next
    setAutoContinue(next)
    if (next) run('autoOn')
  }

  function toggleVoice() {
    const next = !voiceOn
    voiceOnRef.current = next
    setVoiceOn(next)
    localStorage.setItem(VOICE_KEY, next ? 'on' : 'off')
    run('voiceChanged')
  }

  function toggleSounds() {
    const next = !soundsOn
    soundsOnRef.current = next
    setSoundsOn(next)
    try { localStorage.setItem(SOUNDS_KEY, next ? 'on' : 'off') } catch { /* private browsing */ }
    run('soundsChanged')
  }

  const canListen = voiceOn && event?.narration && voiceStatus !== 'failed'

  return createPortal(
    <div className="fixed inset-0 z-[2000]">
      <div ref={rootRef} className="tilted-map">
        <TiltedPlane ref={planeRef} tiles={tiles} onReady={() => setBaseLoaded(true)} />
        <canvas ref={canvasRef} className="tilted-canvas" />
        <div ref={sigilsRef} />
        <div className="tilted-clouds" />
        <div className="tilted-light" />
        <div ref={veilRef} className="tilted-veil" />
      </div>

      {event && walls && <PortraitWalls walls={walls} />}
      {event && (
        <div className="journey3d-event" style={{ '--focus-y': `${FOCUS_Y * 100}%` }}>
          <div className="journey3d-card" key={event.label}>
            <h3>{event.label}</h3>
            {event.session && <p className="journey3d-session">Session {event.session}</p>}
            {!walls && event.portraits.length > 0 && <PortraitStrip portraits={event.portraits} />}
            {event.text && <p className="journey3d-text">{event.text}</p>}
            {!listener && <div className="journey3d-nav">
              {canGoBack && <button type="button" onClick={() => run('back')}>&larr; Prev</button>}
              {canListen && (
                <button type="button" onClick={() => run('listen')}>
                  {{ playing: 'Pause', paused: 'Resume', ended: 'Listen again' }[voiceStatus] || 'Listen'}
                </button>
              )}
              <button type="button" onClick={() => run('advance')}>
                {autoContinue ? 'Continuing...' : <>Next &rarr; <span>(Space)</span></>}
              </button>
            </div>}
          </div>
        </div>
      )}

      {listener ? (
        <ListenerControls
          label={label}
          place={place}
          paused={held}
          muted={muted}
          soundsOn={soundsOn}
          onToggleSounds={toggleSounds}
          onPause={() => run('hold')}
          onMute={() => setMuted(!muted)}
          onBack={() => run('back')}
          onNext={() => run('next')}
          onFirst={() => run('first')}
          onLast={() => run('last')}
        />
      ) : (
        <JourneyControls
          label={label}
          progress={progress}
          canGoBack={canGoBack}
          autoContinue={autoContinue}
          onBack={() => run('back')}
          onSkip={() => run('skip')}
          onToggleAuto={toggleAuto}
          voiceOn={voiceOn}
          onToggleVoice={toggleVoice}
          soundsOn={soundsOn}
          onToggleSounds={toggleSounds}
          onEnd={() => run('end')}
        />
      )}
    </div>,
    document.body
  )
}
