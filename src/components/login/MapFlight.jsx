import { memo, useEffect, useLayoutEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import {
  PLANE, PLANE_RES, buildRoute, createProjector, planeTransform, pointAt, tilesAround,
} from './mapGeometry'
import './MapFlight.css'

const PERSPECTIVE = 1400
const TILT = 46
const INK = '#43230f'
const MOTE_COUNT = 36

// Each memory is one slow arrival. Lengths are in plane px, times in seconds.
const APPROACH = 300 // stretch of road travelled on the way in
const TRAIL = 620 // ink still visible behind the party
const ZOOM_FROM = 1.65
const ZOOM_TO = 1.95
const FADE = 2.4
const TRAVEL = 11
const LINGER = 5

const TILE_W = (PLANE.width / PLANE.cols) * PLANE_RES
const TILE_H = (PLANE.height / PLANE.rows) * PLANE_RES

const tileUrl = (key) => `/maps/login/${key}.webp`

// Resolves once the tiles are ready to paint, or after a few seconds on a slow
// connection, where the soft base map stands in for them.
function preloadTiles(keys) {
  const decodes = keys.map((key) => {
    const img = new Image()
    img.src = tileUrl(key)
    return img.decode().catch(() => {})
  })
  return Promise.race([
    Promise.all(decodes),
    new Promise((resolve) => setTimeout(resolve, 4000)),
  ])
}

async function loadRoute() {
  try {
    const res = await fetch('/api/travel-path', { signal: AbortSignal.timeout(5000) })
    if (res.ok) {
      const route = buildRoute(await res.json())
      if (route.stops.length > 0) return route
    }
  } catch {
    // Offline or API down: fall through to the bundled path
  }
  const seed = await import('../../data/travel-path.json')
  return buildRoute(seed.default)
}

// Inks in the last stretch of road up to `head`, tapering away at its tail
function drawTrail(ctx, { points }, head, project) {
  const tail = head - TRAIL
  ctx.lineCap = 'round'
  ctx.strokeStyle = INK
  let prev = null
  for (let i = 0; i < points.length; i++) {
    const p = points[i]
    if (p.dist < tail) continue
    const next = project(p.dist > head ? pointAt(points, head) : p)
    // Teleports are a dashed trail: draw every other pair of samples
    if (prev && next && !(p.teleport && i % 4 < 2)) {
      const taper = Math.min(1, (p.dist - tail) / (TRAIL * 0.6))
      ctx.lineWidth = 3.4 * next.scale * taper
      ctx.beginPath()
      ctx.moveTo(prev.x, prev.y)
      ctx.lineTo(next.x, next.y)
      ctx.stroke()
    }
    prev = next
    if (p.dist > head) break
  }
}

function drawStop(ctx, stop, project) {
  const p = project(stop)
  if (!p) return
  ctx.beginPath()
  ctx.ellipse(p.x, p.y, 7 * p.scale, 5 * p.scale, 0, 0, Math.PI * 2)
  ctx.fillStyle = INK
  ctx.fill()
  ctx.lineWidth = 1.6 * p.scale
  ctx.strokeStyle = '#f3dfb0'
  ctx.stroke()
}

function createMotes() {
  return Array.from({ length: MOTE_COUNT }, () => ({
    x: Math.random(),
    y: Math.random(),
    size: 0.6 + Math.random() * 1.6,
    speed: 0.006 + Math.random() * 0.014,
    phase: Math.random() * Math.PI * 2,
  }))
}

function drawMotes(ctx, motes, time, width, height) {
  ctx.fillStyle = '#ffe2a8'
  for (const m of motes) {
    const y = 1 - ((m.y + time * m.speed) % 1)
    const x = m.x + Math.sin(time * 0.3 + m.phase) * 0.015
    ctx.globalAlpha = 0.25 + 0.25 * Math.sin(time * 0.9 + m.phase)
    ctx.beginPath()
    ctx.arc(x * width, y * height, m.size, 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.globalAlpha = 1
}

// Decorative login background: memories from the journey. The camera drifts
// over the tilted map as the party arrives somewhere they have been, then it
// fades to another place, in no particular order, for as long as it is open.
function MapFlight() {
  const rootRef = useRef(null)
  const planeRef = useRef(null)
  const canvasRef = useRef(null)
  const plateRef = useRef(null)
  const plateTextRef = useRef(null)
  const veilRef = useRef(null)
  const timelineRef = useRef(null)
  const pausedRef = useRef(false)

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
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    const motes = createMotes()
    const view = { width: 0, height: 0, focusX: 0, focusY: 0, perspective: PERSPECTIVE, fit: 1 }
    const state = { head: 0, pan: 0, zoom: ZOOM_FROM, spin: 0, veil: 1 }
    const camera = { x: 0, y: 0, zoom: 1, tilt: TILT, spin: 0 }
    const named = route.stops.filter((s) => s.name)
    const places = named.length ? named : route.stops
    let bag = []
    let stop = null
    let origin = null // where the camera starts its drift towards the stop
    let time = 0
    let still = false

    function render() {
      if (!stop) return
      camera.x = stop.x + (origin.x - stop.x) * state.pan
      camera.y = stop.y + (origin.y - stop.y) * state.pan
      camera.zoom = state.zoom * view.fit
      camera.spin = state.spin
      planeRef.current.style.transform = planeTransform(camera)
      const project = createProjector(camera, view)
      ctx.clearRect(0, 0, view.width, view.height)
      drawTrail(ctx, route, state.head, project)
      drawStop(ctx, stop, project)
      if (!still) drawMotes(ctx, motes, time, view.width, view.height)
      const anchor = project(stop)
      if (anchor) plateRef.current.style.transform = `translate(${anchor.x}px, ${anchor.y}px)`
      veilRef.current.style.opacity = state.veil
    }

    function resize() {
      const { clientWidth: width, clientHeight: height } = rootRef.current
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = width * dpr
      canvas.height = height * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      // Keep the current stop clear of the form: beside it on wide screens,
      // above it on narrow ones. Matches the breakpoint in LoginPage.
      const wide = width >= 1024
      view.width = width
      view.height = height
      view.focusX = width * (wide ? 0.36 : 0.5)
      view.focusY = height * (wide ? 0.58 : 0.26)
      view.fit = gsap.utils.clamp(0.75, 1.5, width / 1700)
      planeRef.current.style.left = `${view.focusX}px`
      planeRef.current.style.top = `${view.focusY}px`
      rootRef.current.style.perspectiveOrigin = `${view.focusX}px ${view.focusY}px`
      if (still || pausedRef.current) render()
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
        if (bag.length > 1 && bag[bag.length - 1] === stop) bag.reverse()
      }
      return bag.pop()
    }

    function enter(place) {
      stop = place
      const start = Math.max(0, place.dist - APPROACH)
      // The journey's first stop has no road leading in: just drift towards it
      origin = place.dist - start > 60 ? pointAt(route.points, start) : { x: place.x - 220, y: place.y + 90 }
      state.head = start
      plateTextRef.current.textContent = place.name ?? ''
      plateRef.current.hidden = !place.name
    }

    async function remember(place, isCurrent) {
      const keys = tilesAround(place)
      await preloadTiles(keys)
      if (!isCurrent()) return
      setTiles(keys)
      enter(place)

      const next = drawPlace()
      const spin = gsap.utils.random(-16, 16)
      const total = TRAVEL + LINGER + FADE
      const tl = gsap.timeline({ onComplete: () => remember(next, isCurrent) })
      timelineRef.current = tl
      // The camera never quite stops, so arrivals settle rather than halt
      tl.fromTo(state, { pan: 0.75 }, { pan: 0, duration: total, ease: 'sine.out' }, 0)
      tl.fromTo(state, { zoom: ZOOM_FROM }, { zoom: ZOOM_TO, duration: total, ease: 'none' }, 0)
      tl.fromTo(state, { spin }, { spin: spin + (spin > 0 ? -5 : 5), duration: total, ease: 'none' }, 0)
      tl.to(state, { veil: 0, duration: FADE, ease: 'sine.inOut' }, 0)
      tl.to(state, { head: place.dist, duration: TRAVEL - 1, ease: 'sine.out' }, 0.6)
      tl.to(plateRef.current, { opacity: 1, duration: 1.6 }, TRAVEL - 2)
      tl.call(() => preloadTiles(tilesAround(next)), null, TRAVEL)
      tl.to(state, { veil: 1, duration: FADE, ease: 'sine.inOut' }, TRAVEL + LINGER)
      tl.set(plateRef.current, { opacity: 0 })
      if (pausedRef.current) tl.pause()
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
      resize()
      return () => {
        still = false
        gsap.set(plateRef.current, { opacity: 0 })
      }
    })
    media.add('(prefers-reduced-motion: no-preference)', () => {
      let current = true
      state.veil = 1
      resize()
      remember(drawPlace(), () => current)
      gsap.ticker.add(tick)
      return () => {
        current = false
        gsap.ticker.remove(tick)
        timelineRef.current?.kill()
        timelineRef.current = null
        gsap.set(plateRef.current, { opacity: 0 })
      }
    })

    return () => {
      media.revert()
      observer.disconnect()
    }
  }, [route, baseLoaded])

  function togglePaused() {
    const next = !paused
    pausedRef.current = next
    timelineRef.current?.paused(next)
    setPaused(next)
  }

  return (
    <>
      <div ref={rootRef} className="map-flight" data-paused={paused} aria-hidden="true">
        <div
          ref={planeRef}
          className="map-flight-plane"
          style={{ width: PLANE.width * PLANE_RES, height: PLANE.height * PLANE_RES }}
        >
          <img
            src="/maps/login/base.webp"
            alt=""
            className="map-flight-base"
            onLoad={() => setBaseLoaded(true)}
          />
          {tiles.map((key) => {
            const [row, col] = key.split('-').map(Number)
            return (
              <img
                key={key}
                src={tileUrl(key)}
                alt=""
                style={{ left: col * TILE_W, top: row * TILE_H, width: TILE_W, height: TILE_H }}
              />
            )
          })}
        </div>
        <canvas ref={canvasRef} className="map-flight-canvas" />
        <div className="map-flight-clouds" />
        <div className="map-flight-light" />
        <div ref={plateRef} className="map-flight-plate">
          <span ref={plateTextRef} />
        </div>
        <div ref={veilRef} className="map-flight-veil" />
      </div>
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
    </>
  )
}

export default memo(MapFlight)
