import { memo, useEffect, useLayoutEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { PLANE, buildRoute, createProjector, planeTransform, pointAt } from './mapGeometry'
import './MapFlight.css'

const PERSPECTIVE = 1400
const TILT = 46
const SPIN = -11
const TRAVEL_SPEED = 115 // plane px per second
const MOTE_COUNT = 36

const TILES = Array.from({ length: PLANE.rows * PLANE.cols }, (_, i) => ({
  row: Math.floor(i / PLANE.cols),
  col: i % PLANE.cols,
}))
const TILE_W = PLANE.width / PLANE.cols
const TILE_H = PLANE.height / PLANE.rows

async function loadRoute() {
  try {
    const res = await fetch('/api/travel-path', { signal: AbortSignal.timeout(5000) })
    if (res.ok) {
      const route = buildRoute(await res.json())
      if (route.stops.length > 1) return route
    }
  } catch {
    // Offline or API down: fall through to the bundled path
  }
  const seed = await import('../../data/travel-path.json')
  return buildRoute(seed.default)
}

function drawRoute(ctx, route, drawnTo, project) {
  const { points, stops } = route
  ctx.lineCap = 'round'
  let prev = project(points[0])
  for (let i = 1; i < points.length && points[i - 1].dist < drawnTo; i++) {
    const p = points[i]
    const next = project(p.dist > drawnTo ? pointAt(points, drawnTo) : p)
    // Teleports are a dotted trail: draw every other pair of samples
    if (prev && next && !(p.teleport && i % 4 < 2)) {
      ctx.strokeStyle = p.teleport ? '#c86020' : '#a3180f'
      ctx.lineWidth = (p.teleport ? 3 : 5) * next.scale
      ctx.beginPath()
      ctx.moveTo(prev.x, prev.y)
      ctx.lineTo(next.x, next.y)
      ctx.stroke()
    }
    prev = next
  }
  for (const stop of stops) {
    if (stop.dist > drawnTo + 1) break
    const p = project(stop)
    if (!p) continue
    ctx.beginPath()
    ctx.ellipse(p.x, p.y, 10 * p.scale, 7 * p.scale, 0, 0, Math.PI * 2)
    ctx.fillStyle = '#a3180f'
    ctx.fill()
    ctx.lineWidth = 2.5 * p.scale
    ctx.strokeStyle = '#f3dfb0'
    ctx.stroke()
  }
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

// Decorative login background: a camera gliding over the tilted continent map
// while the party's route is inked in behind it.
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
    const state = { dist: 0, zoom: 1, veil: 1 }
    const camera = { x: 0, y: 0, zoom: 1, tilt: TILT, spin: SPIN }
    let plateStop = null
    let time = 0
    let still = false

    function cameraTarget() {
      const p = pointAt(route.points, state.dist)
      return {
        x: gsap.utils.clamp(500, PLANE.width - 500, p.x),
        y: gsap.utils.clamp(500, PLANE.height - 450, p.y),
      }
    }

    function render() {
      camera.zoom = state.zoom * view.fit
      planeRef.current.style.transform = planeTransform(camera)
      const project = createProjector(camera, view)
      ctx.clearRect(0, 0, view.width, view.height)
      drawRoute(ctx, route, state.dist, project)
      if (!still) drawMotes(ctx, motes, time, view.width, view.height)
      const anchor = plateStop && project(plateStop)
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
      const dt = Math.min(deltaMs, 100) / 1000
      time += dt
      const target = cameraTarget()
      const follow = 1 - Math.exp(-dt * 2.2)
      camera.x += (target.x - camera.x) * follow
      camera.y += (target.y - camera.y) * follow
      camera.spin = SPIN + Math.sin(time * 0.07) * 5
      render()
    }

    function showStop(tl, stop) {
      if (!stop.name) return tl.to({}, { duration: 0.8 })
      tl.call(() => {
        plateStop = stop
        plateTextRef.current.textContent = stop.name
      })
      tl.to(plateRef.current, { opacity: 1, duration: 0.7 })
      tl.to(plateRef.current, { opacity: 0, duration: 0.5 }, '+=2.6')
    }

    function fly(fromIdx) {
      const { stops } = route
      state.dist = stops[fromIdx].dist
      state.zoom = 1
      Object.assign(camera, cameraTarget())
      const tl = gsap.timeline({ onComplete: () => fly(0) })
      timelineRef.current = tl
      tl.to(state, { veil: 0, duration: 1.8, ease: 'power1.out' })
      showStop(tl, stops[fromIdx])
      for (let i = fromIdx + 1; i < stops.length; i++) {
        const length = stops[i].dist - stops[i - 1].dist
        const duration = gsap.utils.clamp(2.5, 13, length / TRAVEL_SPEED)
        tl.to(state, { dist: stops[i].dist, duration, ease: 'sine.inOut' })
        // Rise on the longer legs, settle back down on arrival
        const rise = 1 - gsap.utils.clamp(0, 0.28, length / 4000)
        tl.to(state, { zoom: rise, duration: duration / 2, ease: 'sine.inOut', yoyo: true, repeat: 1 }, '<')
        showStop(tl, stops[i])
      }
      tl.to(state, { veil: 1, duration: 1.8, ease: 'power1.in' }, '+=1.5')
      if (pausedRef.current) tl.pause()
    }

    const observer = new ResizeObserver(resize)
    observer.observe(rootRef.current)

    const media = gsap.matchMedia()
    media.add('(prefers-reduced-motion: reduce)', () => {
      still = true
      Object.assign(state, { dist: route.length, zoom: 0.8, veil: 0 })
      Object.assign(camera, cameraTarget(), { spin: SPIN })
      resize()
      return () => { still = false }
    })
    media.add('(prefers-reduced-motion: no-preference)', () => {
      state.veil = 1
      resize()
      // Start somewhere new each visit, since most logins only take seconds
      fly(Math.floor(Math.random() * (route.stops.length - 1)))
      gsap.ticker.add(tick)
      return () => {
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
          style={{ width: PLANE.width, height: PLANE.height }}
        >
          <img
            src="/maps/login/base.webp"
            alt=""
            className="map-flight-base"
            onLoad={() => setBaseLoaded(true)}
          />
          {baseLoaded && TILES.map(({ row, col }) => (
            <img
              key={`${row}-${col}`}
              src={`/maps/login/${row}-${col}.webp`}
              alt=""
              decoding="async"
              style={{ left: col * TILE_W, top: row * TILE_H, width: TILE_W, height: TILE_H }}
            />
          ))}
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
