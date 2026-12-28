import { memo, useEffect, useLayoutEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { buildRoute, pointAt, tilesAround } from '../tilted/mapGeometry'
import { renameStops } from '../../data/loginStops'
import { createMotes, drawMotes, drawRoad, drawStop } from '../tilted/ink'
import { createStage } from '../tilted/stage'
import InkPortrait, { ratioOf, rowRatio } from '../tilted/InkPortrait'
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
const LINGER_EACH = 0.7 // extra time per portrait after the first

// Portraits hang above the stop's name. Larger groups continue beneath the stop.
const MAX_IN_ROW = 3
const PORTRAIT_HEIGHT = [0.4, 0.36, 0.32] // of the screen, by how many in a row
const ABOVE = 96 // px from the stop to each row
const BENEATH = 50
const PORTRAIT_MIN_WIDTH = 100
const PORTRAIT_DROP = [0, 10, -4, 8, -2] // hung a little unevenly, in px

// Signing in: dive into the place where the party is now
const DIVE_ZOOM = 11

const preloadPlace = (place) => Promise.all([
  preloadTiles(tilesAround(place)),
  preloadImages((place.shown ?? []).map((p) => p.image)),
])

async function loadRoute() {
  const build = (saved) => {
    const waypoints = renameStops(saved)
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

// The places to show. One visited more than once counts as one, with everyone
// met there on any visit.
function placesOf({ stops }) {
  const named = stops.filter((s) => s.name)
  return (named.length ? named : stops)
    .filter((s, i, all) => all.findIndex((other) => other.label === s.label) === i)
    .map((s) => {
      const people = stops.filter((other) => other.label === s.label).flatMap((other) => other.portraits)
      return { ...s, portraits: people.filter((p, i) => people.findIndex((other) => other.image === p.image) === i) }
    })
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
  const galleryRef = useRef(null)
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
    const places = placesOf(route)
    const cards = [...galleryRef.current.children]
    // Where the row of portraits may be, and how wide it is
    const gallery = { left: 0, right: 0, width: 0 }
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
      if (anchor) {
        plateRef.current.style.transform = `translate(${anchor.x}px, ${anchor.y}px)`
        // Rows centre on the stop, but stay on screen and clear of the form
        const x = gsap.utils.clamp(gallery.left, gallery.right - gallery.width, anchor.x - gallery.width / 2)
        galleryRef.current.style.transform = `translateX(${x - anchor.x}px)`
      }
      veilRef.current.style.opacity = state.veil
    }

    function resize() {
      stage.measure()
      layout()
      if (still || pausedRef.current) render()
    }

    // Keeps the stop clear of the form: beside it on wide screens, above it on
    // narrow ones. Matches the breakpoint in LoginPage. The portraits then get
    // the space that is left, smaller the more there are.
    function layout() {
      const { width, height } = stage.view
      const wide = width >= 1024
      const gap = wide ? 16 : 10
      gallery.left = wide ? 24 : 12
      gallery.right = wide ? width * 0.9 - 384 - 24 : width - 12 // the form is 384 wide, 10vw from the edge
      const space = gallery.right - gallery.left

      // Narrow screens have the form right beneath the stop, so just the one row
      const fit = Math.floor((space + gap) / (PORTRAIT_MIN_WIDTH + gap)) * (wide ? 2 : 1)
      const shown = (stop?.shown ?? []).slice(0, fit)
      const split = wide && shown.length > MAX_IN_ROW ? Math.ceil(shown.length / 2) : shown.length
      const rows = [shown.slice(0, split), shown.slice(split)].filter((row) => row.length)

      const stopY = !wide ? Math.max(height * 0.2, height - 408 - 44) : height * (rows.length > 1 ? 0.5 : 0.64)
      if (diving) stage.setFocus(0.5, 0.5)
      else stage.setFocus(wide ? 0.36 : 0.5, stopY / height)

      const cardHeight = Math.min(
        stopY - ABOVE - 20,
        rows.length > 1 ? height - stopY - BENEATH - 28 : Infinity,
        ...rows.map((row) => Math.min(
          height * (PORTRAIT_HEIGHT[row.length - 1] ?? 0.29),
          (space - gap * (row.length - 1)) / rowRatio(row),
        )),
      )
      const widthOf = (row) => rowRatio(row) * cardHeight + gap * (row.length - 1)
      gallery.width = Math.max(0, ...rows.map(widthOf))
      galleryRef.current.style.setProperty('--portrait-h', `${cardHeight}px`)

      cards.forEach((card) => { card.hidden = true })
      if (cardHeight < 130) return
      let next = 0
      rows.forEach((row, r) => {
        let x = (gallery.width - widthOf(row)) / 2
        for (const portrait of row) {
          const card = cards[next++]
          card.hidden = false
          card.style.left = `${x}px`
          card.style.top = `${r ? BENEATH : -ABOVE - cardHeight}px`
          card.style.width = `${ratioOf(portrait) * cardHeight}px`
          x += ratioOf(portrait) * cardHeight + gap
        }
      })
    }

    function tick(_time, deltaMs) {
      if (pausedRef.current) return
      time += Math.min(deltaMs, 100) / 1000
      render()
    }

    // Every place comes up once before any repeats
    function drawPlace() {
      if (!bag.length) {
        bag = gsap.utils.shuffle([...places])
        if (bag.length > 1 && bag[bag.length - 1].label === stop?.label) bag.reverse()
      }
      const place = bag.pop()
      // Shuffled, so small screens show different people each time
      return { ...place, shown: gsap.utils.shuffle([...place.portraits]) }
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
      place.shown?.forEach(({ image, name }, i) => {
        cards[i].querySelector('img').src = image
        cards[i].querySelector('figcaption').textContent = name
      })
      layout()
    }

    async function remember(place) {
      const id = ++run
      await preloadPlace(place)
      if (id !== run) return
      setTiles(tilesAround(place))
      enter(place)

      const next = drawPlace()
      const spin = gsap.utils.random(-16, 16)
      const linger = LINGER + LINGER_EACH * Math.max(0, cards.filter((card) => !card.hidden).length - 1)
      const total = TRAVEL + linger + FADE
      const tl = gsap.timeline({ onComplete: () => remember(next) })
      timelineRef.current = tl
      // The camera never quite stops, so arrivals settle rather than halt
      tl.fromTo(state, { pan: 0.75 }, { pan: 0, duration: total, ease: 'sine.out' }, 0)
      tl.fromTo(state, { zoom: ZOOM_FROM }, { zoom: ZOOM_TO, duration: total, ease: 'none' }, 0)
      tl.fromTo(state, { spin }, { spin: spin + (spin > 0 ? -5 : 5), duration: total, ease: 'none' }, 0)
      tl.to(state, { veil: 0, duration: FADE, ease: 'sine.inOut' }, 0)
      tl.to(state, { head: place.dist, duration: TRAVEL - 1, ease: 'sine.out' }, 0.6)
      tl.to(plateRef.current, { opacity: 1, duration: 1.6 }, TRAVEL - 2)
      cards.forEach((card, i) => {
        const lean = gsap.utils.random([-3, -2, 2, 3])
        const drop = PORTRAIT_DROP[i % PORTRAIT_DROP.length]
        tl.fromTo(
          card,
          { opacity: 0, y: drop + 14, rotation: lean * 2 },
          { opacity: 1, y: drop, rotation: lean, duration: 1.6, ease: 'power2.out' },
          TRAVEL - 0.8 + i * 0.3,
        )
      })
      tl.call(() => preloadPlace(next), null, TRAVEL)
      tl.to(state, { veil: 1, duration: FADE, ease: 'sine.inOut' }, TRAVEL + linger)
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
      gsap.set(cards, { opacity: 1, y: (i) => PORTRAIT_DROP[i % PORTRAIT_DROP.length], rotation: (i) => (i % 2 ? 2 : -2) })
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

  const mostPortraits = Math.max(0, ...(route ? placesOf(route) : []).map((s) => s.portraits.length))

  return (
    <>
      <div ref={rootRef} className="tilted-map pointer-events-none" data-paused={paused && !departing} aria-hidden="true">
        <TiltedPlane ref={planeRef} tiles={tiles} onReady={() => setBaseLoaded(true)} />
        <canvas ref={canvasRef} className="tilted-canvas" />
        <div className="tilted-clouds" />
        <div className="tilted-light" />
        <div ref={plateRef} className="tilted-plate">
          <span ref={plateTextRef} className="tilted-plate-name" />
          <div ref={galleryRef} className="map-flight-gallery">
            {Array.from({ length: mostPortraits }, (_, i) => <InkPortrait key={i} hidden />)}
          </div>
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
