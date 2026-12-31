import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import gsap from 'gsap'
import { TILT, buildRoute, pointAt, tilesAround } from '../tilted/mapGeometry'
import { INK, createMotes, drawMotes, drawRoad, drawStop } from '../tilted/ink'
import { createStage } from '../tilted/stage'
import TiltedPlane, { preloadImages, preloadTiles } from '../tilted/TiltedPlane'
import { portraitsFor } from '../../data/loginStops'
import { narrationFor, recordingOf } from '../../data/narration'
import { EFFECTS, soundsFor } from '../../data/soundscape'
import { JourneyControls } from './JourneyControls'
import { ListenerControls } from './ListenerControls'
import { FilmPortraits, PortraitGallery, PortraitStrip, PortraitWalls, StagePortraits, onStage, useWalls } from './JourneyPortraits'
import { createNarrator } from './narrator'
import { createSoundscape, saveSounds, savedSounds } from './soundscape'
import { arriveTimeline, departTimeline, prefersReducedMotion, sigilHtml } from './teleportEffects'
import { filmFor, openFilm, saidAt } from './ink'
import { ashAt, sceneFor } from './scenes'
import { ease } from './scenes/motion'
import { createVoyage } from './scenes/voyage'
import { drawAsh, openTheatre } from './scenes/theatre'
import { createInkWater } from './scenes/inkWater'
import './Journey3D.css'

const WALK_SPEED = 125 // plane px per second
const SHORTEST_WALK = 1.9 // seconds
const ZOOM = 1.6
const SCENE_ZOOM = 1.36 // closer still, where there is a scene to look at
const SCENE_ZOOM_NARROW = 1.12 // but not so close that it won't fit on a phone
const FOCUS_Y = 0.68 // leaves room for the event text above the stop
const PORTRAIT_TIME = 6.5 // seconds that somebody is shown in the corner of an ink scene
const QUIET_AFTER = 2.6 // seconds without the mouse before the buttons over it fade
const AUTO_DELAY = 4 // seconds spent at an event with Auto on
const SEEN_AGAIN = 0.4 // between the end of a scene and the next trip
const AUTO_DELAY_EACH = 0.5 // and a little more for each portrait
const VOICE_PAUSE = 1.5 // seconds from the last word to moving on, with Auto on
const READING_SPEED = 16 // letters per second, where listeners have only the text
const VOICE_KEY = 'mythranos-journey-voice'
const SIGIL_SIZE = 0.85
const GROUND_SQUASH = Math.cos((TILT * Math.PI) / 180)

// Phones get the narrator, the sounds and the portraits, but no scenes
const PHONE = '(max-width: 767px), (pointer: coarse) and (max-height: 500px)'

function describe(waypoints, index, pois, scene) {
  const wp = waypoints[index]
  const poi = wp.linkedPoiId ? pois?.find((p) => p.id === wp.linkedPoiId) : null
  return {
    label: wp.label || poi?.name || 'Event',
    text: wp.customText || (poi ? `Location: ${poi.name}` : ''),
    session: wp.session,
    // `at`: when in the scene they are shown
    portraits: scene?.portraits === 'none' ? [] : portraitsFor(waypoints, index).map((p) => ({ ...p, at: scene?.portraits?.[p.name] ?? 0 })),
    everyone: portraitsFor(waypoints, index),
    narration: narrationFor(waypoints, index),
    scene: !!scene,
    film: !!scene?.load,
  }
}

// The whole journey in order, played over the tilted map. Pauses at each event
// until the user moves on, like the flat JourneyPlayback.
//
// Some events are acted out on the map while the voice tells about them (see
// scenes/index.js). Their text is then only shown to those who ask for it, or who
// cannot hear him.
//
// `listener` is for players, who only listen along: it always moves on by
// itself, pausing pauses everything, and they get ListenerControls.
//   audio    an element from unlockAudio()
//   sounds   the page's soundscape, so its music plays on from the start page
//   startAt  index of the waypoint to begin at
//   onArrive called with the index of each waypoint it halts at
export function Journey3D({ waypoints, pois, onStop, listener = null }) {
  const rootRef = useRef(null)
  const planeRef = useRef(null)
  const canvasRef = useRef(null)
  const inkRef = useRef(null)
  const lightRef = useRef(null)
  const sigilsRef = useRef(null)
  const veilRef = useRef(null)
  const filmRef = useRef(null)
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
  const [soundsOn, setSoundsOn] = useState(() => listener?.sounds.enabled ?? savedSounds())
  const soundsOnRef = useRef(soundsOn)
  const [held, setHeld] = useState(false)
  const [muted, setMuted] = useState(() => listener?.sounds.muted ?? false)
  const [place, setPlace] = useState({ at: 0, of: 1 }) // which halt, of how many
  const [textWanted, setTextWanted] = useState(null) // null until they choose
  const [cue, setCue] = useState(0) // portraits up to this moment of the scene are shown

  const [gallery, setGallery] = useState(null) // the event whose portraits are all shown
  const showAll = !!event && gallery === event
  // On the map everybody has a place beside the text. Over an ink scene they come from the top.
  const everybody = showAll && !event.film
  const walls = useWalls(event?.scene && !everybody ? event.portraits.slice(0, 2) : event?.[everybody ? 'everyone' : 'portraits'])

  const route = useMemo(() => buildRoute(waypoints), [waypoints])

  // Layout effect so its cleanup runs before React clears the refs it reads
  useLayoutEffect(() => {
    if (!baseLoaded) return
    const { points, nodes } = route
    const last = nodes.length - 1
    // Places to halt at: every event, plus both ends of the journey
    const halts = nodes.map((_, i) => i).filter((i) => i === 0 || i === last || waypoints[i].type === 'event')

    const stage = createStage({ root: rootRef.current, plane: planeRef.current, canvas: canvasRef.current })
    const water = createInkWater(inkRef.current)
    const motes = createMotes()
    const reduced = prefersReducedMotion()
    const phone = window.matchMedia(PHONE).matches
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
    let nextFilm = null // the ink scene that is getting ready for the next stop
    const drawVoyage = phone ? null : createVoyage(nodes, waypoints)
    let act = null // the scene here: { draw, node, ... }, also as it folds away
    let raising = false
    let raised = 0 // 0 to 1
    let sceneTime = 0
    let sceneCue = 0
    let shake = 0
    let ash = 0
    let hidden = false // the map, under a page of ink
    const sounds = listenerRef.current?.sounds
      ?? createSoundscape({ enabled: soundsOnRef.current, effects: Object.values(EFFECTS) })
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

    function drawParty(project, dt) {
      const { ctx } = stage
      const p = project(pointAt(points, state.head))
      if (p && state.spark > 0) {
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
      // In a scene they play their own parts
      const alpha = (1 - state.spark) * (phone ? 1 : 1 - raised)
      const afloat = phone ? 0 : drawVoyage({ ctx, ink: water.ctx, project, points, head: state.head, time, dt, alpha })
      if (!p || alpha * (1 - afloat) <= 0.01) return
      ctx.globalAlpha = alpha * (1 - afloat)
      ctx.fillStyle = '#d4a843'
      ctx.strokeStyle = INK
      ctx.lineWidth = 1.4 * p.scale
      ctx.beginPath()
      ctx.ellipse(p.x, p.y, 5.5 * p.scale, 4.2 * p.scale, 0, 0, Math.PI * 2)
      ctx.fill()
      ctx.stroke()
      ctx.globalAlpha = 1
    }

    // How long a scene takes to go away
    const fallTime = () => (act?.film ? 1.4 : 0.6)

    // Sounds that belong to something he says: [when, sound], and how far he has got
    let moments = []
    let heard = 0
    function soundMoments() {
      if (narrator.status !== 'playing') return
      const now = narrator.time
      // Nothing is made up for after a leap, only heard when he gets there himself
      if (now > heard && now - heard < 1) for (const [at, sound] of moments) if (at > heard && at <= now) sounds.moment(sound)
      heard = now
    }

    // Acts out the moment that the narrator has got to
    function drawScene(project, dt) {
      // A page of ink takes its time, and waits until it is ready
      const up = act?.film ? (act.film.ready ? 2.4 : Infinity) : 0.9
      raised = Math.min(1, Math.max(0, raised + (raising ? dt / up : -dt / fallTime())))
      if (!raising && raised === 0) leaveScene()
      if (!act) {
        shake = 0
        return 0
      }
      if (!holding && narrator.status !== 'paused') sceneTime += dt
      if (raising && narrator.status === 'playing') {
        const behind = narrator.time - sceneTime
        sceneTime += Math.abs(behind) > 0.4 ? behind : behind * 0.1
      }
      if (act.film) {
        const p = project(act.node)
        const { width, height } = stage.view
        act.film.show(sceneTime, raised, p ? [p.x / width, 1 - p.y / height] : undefined)
        // Each person for a while, when he gets to them
        const met = Object.values(act.portraits).filter((at) => at <= sceneTime && sceneTime < at + PORTRAIT_TIME)
        const now = raising ? Math.max(0, ...met) : 0
        if (now !== sceneCue) setCue(sceneCue = now)
        return 0
      }
      const moment = act.clock?.(sceneTime) ?? sceneTime
      const theatre = openTheatre({
        under: stage.ctx, ink: water.ctx, project, centre: act.node, view: stage.view, t: moment, presence: ease(raised),
      })
      const view = act.draw(theatre, moment)
      theatre.play()
      shake = view?.shake ?? 0

      const reached = Math.max(0, ...Object.values(act.portraits ?? {}).filter((at) => at <= sceneTime))
      if (raising && reached !== sceneCue) setCue(sceneCue = reached)
      return (view?.ash ?? 0) * raised
    }

    // Gets the ink scene of a stop ready before anybody is there
    function prepareFilm(i) {
      const wanted = reduced || phone ? null : filmFor(waypoints, i)
      if (wanted && nextFilm?.film === wanted && !nextFilm.closed) return
      nextFilm?.close()
      const opened = wanted && openFilm(wanted, filmRef.current, () => {
        // Then he is listened to with the text instead
        if (act?.film !== opened) return
        act = null
        raised = 0
        setEvent(describe(waypoints, i, poisRef.current, null))
      })
      nextFilm = opened
    }

    function leaveScene() {
      act?.film?.close()
      act = null
    }

    // How far the map has moved under the party since the last frame
    let anchor = null
    function mapShift(project) {
      const was = anchor && project(anchor.at)
      const shift = was ? { x: was.x - anchor.x, y: was.y - anchor.y } : { x: 0, y: 0 }
      const at = { x: camera.x, y: camera.y }
      anchor = { at, ...project(at) }
      return Math.hypot(shift.x, shift.y) < 200 ? shift : { x: 0, y: 0 }
    }

    function render(dt) {
      // Nobody sees the map under a whole page of ink
      const covered = !!act?.film?.ready && raising && raised === 1
      if (covered !== hidden) rootRef.current.style.visibility = (hidden = covered) ? 'hidden' : ''
      if (covered) {
        drawScene(() => null, dt)
        return
      }
      water.clear()
      const project = stage.begin({
        x: camera.x + Math.sin(time * 53) * shake,
        y: camera.y + Math.cos(time * 47) * shake,
        zoom: state.zoom * (1 + ((stage.view.width < 700 ? SCENE_ZOOM_NARROW : SCENE_ZOOM) - 1) * ease(raised)),
        spin: -8 + (reduced ? 0 : Math.sin(time * 0.06) * 6),
      })
      drawRoad(stage.ctx, points, state.head, project)
      for (const i of halts) {
        if (nodes[i].dist > state.head + 0.5) break
        drawStop(stage.ctx, nodes[i], project)
      }
      const falling = drawScene(project, dt)
      drawParty(project, dt)
      water.render(time, dt, mapShift(project))
      if (!reduced) {
        drawMotes(stage.ctx, motes, time, stage.view.width, stage.view.height)
        ash += (ashAt(waypoints, halts[haltIdx]) - ash) * Math.min(1, dt * 0.5)
        drawAsh(stage.ctx, stage.view, time, Math.max(ash, falling))
      }
      for (const { el, node } of sigils) {
        const p = project(node)
        // Lay the sigil flat on the ground
        if (p) el.style.transform = `translate(${p.x}px, ${p.y}px) scale(${p.scale * SIGIL_SIZE}, ${p.scale * SIGIL_SIZE * GROUND_SQUASH})`
      }
      veilRef.current.style.opacity = state.veil
      // A scene brings its own light
      canvasRef.current.style.opacity = 0.88 + 0.12 * raised // 0.88 in .tilted-canvas
      lightRef.current.style.opacity = 1 - 0.75 * raised
    }

    function tick(_time, deltaMs) {
      const dt = Math.min(deltaMs, 100) / 1000
      time += dt
      const target = pointAt(points, state.head)
      const follow = reduced ? 1 : 1 - Math.exp(-dt * 3)
      camera.x += (target.x - camera.x) * follow
      camera.y += (target.y - camera.y) * follow
      soundMoments()
      streamTiles()
      render(dt)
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
      moments = (scene?.moments ?? []).map(([when, sound]) => [saidAt(recordingOf(waypoints, i), when), sound])
      heard = 0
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
      leaveScene()
      const film = nextFilm?.closed ? null : nextFilm
      nextFilm = null
      const found = reduced || phone ? null : film?.film ?? sceneFor(waypoints, i)
      act = found && { ...found, film, node: nodes[i] }
      raising = !!act
      raised = 0
      sceneTime = 0
      setCue(sceneCue = 0)
      const info = describe(waypoints, i, poisRef.current, found)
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
      raising = false
      prepareFilm(i)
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
          raised = 0
          leaveScene()
          water.settle()
          ash = ashAt(waypoints, halts[idx])
        })
        tl.to(state, { veil: 0, duration: 0.5, ease: 'sine.out' })
        tl.call(arrive)
      })
    }

    function addWalk(tl, from, to) {
      const length = to.dist - from.dist
      if (length <= 0) return
      const duration = Math.max(SHORTEST_WALK, length / WALK_SPEED)
      tl.to(state, { head: to.dist, duration, ease: 'sine.inOut' })
      const zoom = ZOOM * (1 - gsap.utils.clamp(0, 0.28, length / 5000))
      tl.to(state, { zoom, duration: duration / 2, ease: 'sine.inOut', yoyo: true, repeat: 1 }, '<')
    }

    // Sigil collapses at the start, a spark leaps the arc, sigil flares on landing
    function addTeleport(tl, from, to, name) {
      const duration = gsap.utils.clamp(1.5, 2.5, (to.dist - from.dist) / 380)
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
        // Nothing moves on the map until it can be seen again
        if (act && raised > 0) tl.to({}, { duration: raised * fallTime() + SEEN_AGAIN })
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
      raising = false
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
      seek: (seconds) => {
        if (phase !== 'halted' || !narrator.length) return
        if (!holding) timeline?.kill() // it may have been about to move on
        narrator.seek(seconds)
        sceneTime = heard = narrator.time
      },
      // Where he is in the story, unless he has nothing to tell or did not start
      storyNow: () => (phase === 'halted' && narrator.length && ['playing', 'paused', 'ended'].includes(narrator.status) ? { time: narrator.time, length: narrator.length } : null),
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
      water.measure(stage.view.width, stage.view.height)
      stage.setFocus(0.5, FOCUS_Y)
      act?.film?.resize()
      nextFilm?.resize()
    }
    resize()
    const observer = new ResizeObserver(resize)
    observer.observe(rootRef.current)

    let disposed = false
    prepareFilm(halts[first])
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
      nextFilm?.close()
      act?.film?.close()
      if (!listening) sounds.dispose()
      clearSigils()
      water.dispose()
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
      if (e.code === 'Space' && e.target.closest?.('button, input:not([type=range])')) return
      // And the bar of the story its arrows
      if (e.code.startsWith('Arrow') && e.target.closest?.('input[type=range]')) return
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

  const storyNow = () => actionsRef.current.storyNow?.() ?? null
  const seek = (seconds) => actionsRef.current.seek?.(seconds)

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
    saveSounds(next)
    run('soundsChanged')
  }

  const canListen = voiceOn && event?.narration && voiceStatus !== 'failed'
  const heard = canListen && !muted && ['playing', 'paused', 'ended'].includes(voiceStatus)
  // Over an ink scene the buttons stay out of the way until the mouse moves
  const [awake, setAwake] = useState(true)
  const filming = !!event?.film
  useEffect(() => {
    if (!filming) return
    let timer
    const wake = (seconds) => {
      setAwake(true)
      clearTimeout(timer)
      timer = setTimeout(() => setAwake(false), seconds * 1000)
    }
    const stir = () => wake(QUIET_AFTER)
    wake(6) // long enough to read where they are
    const events = ['pointermove', 'pointerdown', 'keydown', 'focusin']
    events.forEach((name) => window.addEventListener(name, stir))
    return () => {
      clearTimeout(timer)
      events.forEach((name) => window.removeEventListener(name, stir))
    }
  }, [filming, event])

  const showText = !event?.scene || (textWanted ?? !heard)

  return createPortal(
    <div className={`fixed inset-0 z-[2000]${filming && !awake && !held && !showText && !showAll ? ' journey3d-quiet' : ''}`}>
      <div ref={rootRef} className="tilted-map">
        <TiltedPlane ref={planeRef} tiles={tiles} onReady={() => setBaseLoaded(true)} />
        <canvas ref={canvasRef} className="tilted-canvas" />
        <canvas ref={inkRef} className="journey3d-ink" />
        <div ref={sigilsRef} />
        <div className="tilted-clouds" />
        <div ref={lightRef} className="tilted-light" />
        <div ref={veilRef} className="tilted-veil" />
      </div>
      <div ref={filmRef} className="journey3d-film" />
      {event?.film && <FilmPortraits portraits={event.portraits} cue={showAll ? 0 : cue} />}

      {event && !event.film && walls && (event.scene && !everybody
        ? <StagePortraits portraits={event.portraits} cue={cue} />
        : <PortraitWalls walls={walls} />)}
      {event && (
        <div className={`journey3d-event${event.scene ? ' staged' : ''}${event.film ? ' filmed' : ''}`} style={{ '--focus-y': `${FOCUS_Y * 100}%` }}>
          <div className="journey3d-card" key={event.label}>
            <h3>{event.label}</h3>
            {event.session && <p className="journey3d-session">Session {event.session}</p>}
            {!walls && !event.film && <PortraitStrip portraits={everybody ? event.everyone : event.scene ? onStage(event.portraits, cue).filter(Boolean) : event.portraits} />}
            {event.text && showText && <p className="journey3d-text">{event.text}</p>}
            {(!listener || event.scene) && <div className="journey3d-nav">
              {!listener && canGoBack && <button type="button" onClick={() => run('back')}>&larr; Prev</button>}
              {!listener && canListen && (
                <button type="button" onClick={() => run('listen')}>
                  {{ playing: 'Pause', paused: 'Resume', ended: 'Listen again' }[voiceStatus] || 'Listen'}
                </button>
              )}
              {event.scene && event.text && (
                <button type="button" aria-expanded={showText} onClick={() => setTextWanted(!showText)}>
                  {showText ? 'Hide text' : 'Read the text'}
                </button>
              )}
              {event.scene && event.everyone.length > 0 && (
                <button type="button" aria-expanded={showAll} onClick={() => setGallery(showAll ? null : event)}>
                  {showAll ? 'Hide portraits' : 'Show character portraits'}
                </button>
              )}
              {!listener && (
                <button type="button" onClick={() => run('advance')}>
                  {autoContinue ? 'Continuing...' : <>Next &rarr; <span>(Space)</span></>}
                </button>
              )}
            </div>}
          </div>
          {showAll && event.film && <PortraitGallery portraits={event.everyone} />}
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
          storyNow={storyNow}
          onSeek={seek}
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
          storyNow={storyNow}
          onSeek={seek}
        />
      )}
    </div>,
    document.body
  )
}
