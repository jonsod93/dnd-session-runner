import { memo, useEffect, useLayoutEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { buildRoute, pointAt, tilesAround } from '../tilted/mapGeometry'
import { createMotes, drawMotes, drawRoad, drawStop } from '../tilted/ink'
import { createStage } from '../tilted/stage'
import TiltedPlane, { preloadImages, preloadTiles } from '../tilted/TiltedPlane'
import './MapFlight.css'

// Each memory is one slow arrival. Lengths are in plane px, times in seconds.
const APPROACH = 300 // stretch of road travelled on the way in
const TRAIL = 620 // ink still visible behind the party
const ZOOM_FROM = 1.65
const ZOOM_TO = 1.95
const FADE = 2.4
const TRAVEL = 11
const LINGER = 6.5

// Signing in: dive into the place where the party is now
const DIVE_ZOOM = 11

const preloadPlace = (place) => Promise.all([
  preloadTiles(tilesAround(place)),
  preloadImages(place.portrait ? [place.portrait.image] : []),
])

async function loadRoute() {
  const build = (waypoints) => {
    const route = buildRoute(waypoints)
    const last = route.nodes[route.nodes.length - 1]
    // Only shown once signed in, so its real label is fine here
    route.latest = { ...last, name: waypoints[waypoints.length - 1].label }
    return route
  }
  try {
    const res = await fetch('/api/travel-path', { signal: AbortSignal.timeout(5000) })
    if (res.ok) {
      const waypoints = await res.json()
      if (waypoints.some((wp) => wp.type === 'event')) return build(waypoints)
    }
  } catch {
    // Offline or API down: fall through to the bundled path
  }
  const seed = await import('../../data/travel-path.json')
  return build(seed.default)
}

// Decorative login background: memories from the journey. The camera drifts
// over the tilted map as the party arrives somewhere they have been, then it
// fades to another place, in no particular order, for as long as it is open.
// Setting `departing` plays the sign-in dive and then calls onDeparted.
function MapFlight({ departing, onDeparted }) {
  const rootRef = useRef(null)
  const planeRef = useRef(null)
  const canvasRef = useRef(null)
  const plateRef = useRef(null)
  const plateTextRef = useRef(null)
  const portraitRef = useRef(null)
  const veilRef = useRef(null)
  const timelineRef = useRef(null)
  const pausedRef = useRef(false)
  const departRef = useRef(null)

  const [baseLoaded, setBaseLoaded] = useState(false)
  const [paused, setPaused] = useState(false)
  const [route, setRoute] = useState(null)
  const [tiles, setTiles] = useState([])

  useEffect(() => {
    let cancelled = false
    loadRoute()
      .then((r) => { if (!cancelled) setRoute(r) })
      .catch(() => {}) // decorative: the form still works on the plain backdrop
    return () => { cancelled = true }
  }, [])

  // Layout effect: its cleanup stops the ticker and observer before React clears
  // the refs they read. A passive effect would leave a gap for one more frame.
  useLayoutEffect(() => {
    if (!route || !baseLoaded) return
    const stage = createStage({ root: rootRef.current, plane: planeRef.current, canvas: canvasRef.current })
    const motes = createMotes()
    const state = { head: 0, pan: 0, zoom: ZOOM_FROM, spin: 0, veil: 1 }
    const named = route.stops.filter((s) => s.name)
    const places = named.length ? named : route.stops
    let bag = []
    let stop = null
    let origin = null // where the camera starts its drift towards the stop
    let time = 0
    let still = false
    let diving = false
    let run = 0 // bumped to abandon whichever memory is playing or loading

    function render() {
      if (!stop) return
      const project = stage.begin({
        x: stop.x + (origin.x - stop.x) * state.pan,
        y: stop.y + (origin.y - stop.y) * state.pan,
        zoom: state.zoom,
        spin: state.spin,
      })
      drawRoad(stage.ctx, route.points, state.head, project, TRAIL)
      drawStop(stage.ctx, stop, project)
      if (!still) drawMotes(stage.ctx, motes, time, stage.view.width, stage.view.height)
      const anchor = project(stop)
      if (anchor) plateRef.current.style.transform = `translate(${anchor.x}px, ${anchor.y}px)`
      veilRef.current.style.opacity = state.veil
    }

    function resize() {
      stage.measure()
      // Keep the current stop clear of the form: beside it on wide screens,
      // above it on narrow ones. Matches the breakpoint in LoginPage.
      const { width, height } = stage.view
      const wide = width >= 1024
      // On narrow screens the stop sits just above the form, which leaves the
      // rest of the space above it for the name and portrait
      const stopY = wide ? height * 0.58 : Math.max(height * 0.2, height - 408 - 44)
      if (diving) stage.setFocus(0.5, 0.5)
      else stage.setFocus(wide ? 0.36 : 0.5, stopY / height)
      const room = wide ? Math.min(height * 0.42, (width * 0.36 - 160) / 0.75) : stopY - 116
      const portraitHeight = Math.min(wide ? 380 : 250, room)
      portraitRef.current.style.setProperty('--portrait-h', `${portraitHeight}px`)
      portraitRef.current.style.display = portraitHeight < 130 ? 'none' : ''
      placePortrait()
      if (still || pausedRef.current) render()
    }

    // Left of the stop, since the map prints most town names on the right. Only
    // moves over when the road arrives from the left and there is room before the
    // form. Narrow screens stack it above the name.
    function placePortrait() {
      if (!stop) return
      const { width } = stage.view
      const dx = stop.x - origin.x
      const roadFromLeft = stop.dist > 0 && dx > Math.abs(stop.y - origin.y)
      const side = width < 1024 ? 'above' : width >= 1500 && roadFromLeft ? 'right' : 'left'
      portraitRef.current.dataset.side = side
    }

    function tick(_time, deltaMs) {
      if (pausedRef.current) return
      time += Math.min(deltaMs, 100) / 1000
      render()
    }

    // Places with several portraits take turns showing them
    const portraitQueues = new Map()
    function nextPortrait({ label, portraits }) {
      if (!portraitQueues.get(label)?.length) portraitQueues.set(label, gsap.utils.shuffle([...portraits]))
      return portraitQueues.get(label).pop() ?? null
    }

    // Every place comes up once before any repeats
    function drawPlace() {
      if (!bag.length) {
        bag = gsap.utils.shuffle([...places])
        if (bag.length > 1 && bag[bag.length - 1].label === stop?.label) bag.reverse()
      }
      const place = bag.pop()
      return { ...place, portrait: nextPortrait(place) }
    }

    function enter(place) {
      stop = place
      const start = Math.max(0, place.dist - APPROACH)
      // The first stop, and places off the path, have no road leading in: just
      // drift towards them
      origin = place.dist - start > 60 ? pointAt(route.points, start) : { x: place.x - 220, y: place.y + 90 }
      state.head = start
      plateTextRef.current.textContent = place.name ?? ''
      plateTextRef.current.hidden = !place.name
      const card = portraitRef.current
      card.hidden = !place.portrait
      if (place.portrait) {
        card.querySelector('img').src = place.portrait.image
        card.querySelector('figcaption').textContent = place.portrait.name
      }
      placePortrait()
    }

    async function remember(place) {
      const id = ++run
      await preloadPlace(place)
      if (id !== run) return
      setTiles(tilesAround(place))
      enter(place)

      const next = drawPlace()
      const spin = gsap.utils.random(-16, 16)
      const total = TRAVEL + LINGER + FADE
      const tl = gsap.timeline({ onComplete: () => remember(next) })
      timelineRef.current = tl
      // The camera never quite stops, so arrivals settle rather than halt
      tl.fromTo(state, { pan: 0.75 }, { pan: 0, duration: total, ease: 'sine.out' }, 0)
      tl.fromTo(state, { zoom: ZOOM_FROM }, { zoom: ZOOM_TO, duration: total, ease: 'none' }, 0)
      tl.fromTo(state, { spin }, { spin: spin + (spin > 0 ? -5 : 5), duration: total, ease: 'none' }, 0)
      tl.to(state, { veil: 0, duration: FADE, ease: 'sine.inOut' }, 0)
      tl.to(state, { head: place.dist, duration: TRAVEL - 1, ease: 'sine.out' }, 0.6)
      tl.to(plateRef.current, { opacity: 1, duration: 1.6 }, TRAVEL - 2)
      const lean = gsap.utils.random([-3, -2, 2, 3])
      tl.fromTo(
        portraitRef.current,
        { opacity: 0, y: 14, rotation: lean * 2 },
        { opacity: 1, y: 0, rotation: lean, duration: 1.8, ease: 'power2.out' },
        TRAVEL - 0.8,
      )
      tl.call(() => preloadPlace(next), null, TRAVEL)
      tl.to(state, { veil: 1, duration: FADE, ease: 'sine.inOut' }, TRAVEL + LINGER)
      tl.set(plateRef.current, { opacity: 0 })
      if (pausedRef.current) tl.pause()
    }

    // Fade to where the party is now, then fall into it until all is dark
    async function dive() {
      const id = ++run
      const keys = tilesAround(route.latest)
      timelineRef.current?.kill()
      pausedRef.current = false
      const dim = gsap.timeline()
      timelineRef.current = dim
      dim.to(state, { veil: 1, duration: 0.5, ease: 'sine.in' })
      dim.to(plateRef.current, { opacity: 0, duration: 0.4 }, 0)
      await Promise.all([dim, preloadTiles(keys, 1500)])
      if (id !== run) return

      diving = true
      setTiles(keys)
      enter(route.latest)
      resize()
      const tl = gsap.timeline()
      timelineRef.current = tl
      Object.assign(state, { head: route.latest.dist, pan: 0, zoom: 1.5, spin: -8 })
      tl.to(state, { veil: 0, duration: 0.8, ease: 'sine.out' }, 0)
      tl.to(plateRef.current, { opacity: 1, duration: 0.6 }, 0.2)
      tl.to(state, { zoom: DIVE_ZOOM, spin: 6, duration: 2.7, ease: 'power3.in' }, 0.3)
      tl.to(plateRef.current, { opacity: 0, duration: 0.5 }, 1.7)
      tl.to(state, { veil: 1, duration: 0.8, ease: 'sine.in' }, 2.2)
      await tl
    }

    const observer = new ResizeObserver(resize)
    observer.observe(rootRef.current)

    const media = gsap.matchMedia()
    media.add('(prefers-reduced-motion: reduce)', () => {
      still = true
      const place = drawPlace()
      setTiles(tilesAround(place))
      enter(place)
      Object.assign(state, { head: place.dist, pan: 0, zoom: ZOOM_FROM, spin: -8, veil: 0 })
      gsap.set(plateRef.current, { opacity: 1 })
      gsap.set(portraitRef.current, { opacity: 1, rotation: -2 })
      resize()
      departRef.current = () => gsap.to(veilRef.current, { opacity: 1, duration: 0.4 })
      return () => {
        still = false
        gsap.set(plateRef.current, { opacity: 0 })
      }
    })
    media.add('(prefers-reduced-motion: no-preference)', () => {
      state.veil = 1
      resize()
      remember(drawPlace())
      departRef.current = dive
      gsap.ticker.add(tick)
      return () => {
        run++
        gsap.ticker.remove(tick)
        timelineRef.current?.kill()
        timelineRef.current = null
        gsap.set(plateRef.current, { opacity: 0 })
      }
    })

    return () => {
      departRef.current = null
      media.revert()
      observer.disconnect()
    }
  }, [route, baseLoaded])

  useEffect(() => {
    if (!departing) return
    let cancelled = false
    async function depart() {
      // If the map never loaded there is nothing to dive into
      await departRef.current?.()
      if (!cancelled) onDeparted()
    }
    depart()
    return () => { cancelled = true }
  }, [departing, onDeparted])

  function togglePaused() {
    const next = !paused
    pausedRef.current = next
    timelineRef.current?.paused(next)
    setPaused(next)
  }

  return (
    <>
      <div ref={rootRef} className="tilted-map pointer-events-none" data-paused={paused && !departing} aria-hidden="true">
        <TiltedPlane ref={planeRef} tiles={tiles} onReady={() => setBaseLoaded(true)} />
        <canvas ref={canvasRef} className="tilted-canvas" />
        <div className="tilted-clouds" />
        <div className="tilted-light" />
        <div ref={plateRef} className="tilted-plate">
          <span ref={plateTextRef} className="tilted-plate-name" />
          <figure ref={portraitRef} className="map-flight-portrait" hidden>
            <img alt="" />
            <figcaption />
          </figure>
        </div>
        <div ref={veilRef} className="tilted-veil" />
      </div>
      {!departing && (
        <button
          type="button"
          onClick={togglePaused}
          aria-label={paused ? 'Play background animation' : 'Pause background animation'}
          className="map-flight-toggle"
        >
          <svg viewBox="0 0 16 16" width="14" height="14" fill="currentColor" aria-hidden="true">
            {paused ? <path d="M4 2.5v11l9-5.5z" /> : <path d="M3.5 2.5h3v11h-3zM9.5 2.5h3v11h-3z" />}
          </svg>
        </button>
      )}
    </>
  )
}

export default memo(MapFlight)
