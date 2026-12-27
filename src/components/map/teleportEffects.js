import L from 'leaflet'
import gsap from 'gsap'

// ── Teleport visuals for the travel path ─────────────────────────────────────
// Leaflet pieces (arc line, bolt glyph, sigil and mote markers) plus the GSAP
// timelines that animate them. Styles live in index.css under "Teleport".

export const TELEPORT_LINK_STYLE = {
  color: '#8a5410', weight: 2.5, opacity: 0.85,
  dashArray: '1, 6', lineCap: 'round', lineJoin: 'round', interactive: false,
}

export const TELEPORT_LINK_ACTIVE_STYLE = {
  ...TELEPORT_LINK_STYLE, color: '#c98a1c', weight: 3, opacity: 1,
}

export function prefersReducedMotion() {
  return typeof window !== 'undefined'
    && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
}

/**
 * Quadratic bezier arc between two [lat, lng] points in CRS.Simple space.
 * The arc bows to the left of the travel direction, so a teleport there and
 * back draws two distinct arcs instead of one on top of the other.
 */
export function teleportArc(from, to, steps = 60) {
  const dx = to[1] - from[1]
  const dy = to[0] - from[0]
  const len = Math.hypot(dx, dy)
  if (len === 0) return [from, to]

  const px = -dy / len
  const py = dx / len

  const bow = len * 0.22
  const c = [(from[0] + to[0]) / 2 + py * bow, (from[1] + to[1]) / 2 + px * bow]

  const pts = []
  for (let i = 0; i <= steps; i++) {
    const t = i / steps
    const u = 1 - t
    pts.push([
      u * u * from[0] + 2 * u * t * c[0] + t * t * to[0],
      u * u * from[1] + 2 * u * t * c[1] + t * t * to[1],
    ])
  }
  return pts
}

function pointOnPolyline(pts, t) {
  const f = Math.max(0, Math.min(1, t)) * (pts.length - 1)
  const i = Math.floor(f)
  if (i >= pts.length - 1) return { index: pts.length - 1, position: pts[pts.length - 1] }
  const k = f - i
  return {
    index: i,
    position: [
      pts[i][0] + (pts[i + 1][0] - pts[i][0]) * k,
      pts[i][1] + (pts[i + 1][1] - pts[i][1]) * k,
    ],
  }
}

// ── Markers ──────────────────────────────────────────────────────────────────

const BOLT_SVG = '<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">'
  + '<path d="M9.2 1 3.5 9h3.6L6.2 15 12.5 6.6H8.8L9.2 1Z" /></svg>'

export function createTeleportBolt(position) {
  return L.marker(position, {
    icon: L.divIcon({ className: 'tp-icon', html: `<div class="tp-bolt">${BOLT_SVG}</div>`, iconSize: [18, 18], iconAnchor: [9, 9] }),
    interactive: false, keyboard: false,
  })
}

/** Static (non-animated) teleport link: dotted arc plus a bolt at its apex. */
export function addTeleportLink(group, from, to, renderer) {
  const pts = teleportArc(from, to)
  group.addLayer(L.polyline(pts, { ...TELEPORT_LINK_STYLE, ...(renderer ? { renderer } : {}) }))
  group.addLayer(createTeleportBolt(pts[Math.floor(pts.length / 2)]))
}

export function sigilHtml() {
  const ticks = Array.from({ length: 24 }, (_, i) => {
    const a = (i / 24) * Math.PI * 2
    const r1 = i % 2 ? 56.5 : 55
    const r2 = 60.5
    return `M${(Math.cos(a) * r1).toFixed(2)},${(Math.sin(a) * r1).toFixed(2)}L${(Math.cos(a) * r2).toFixed(2)},${(Math.sin(a) * r2).toFixed(2)}`
  }).join('')

  const tri = (rot) => {
    const p = [0, 1, 2].map((k) => {
      const a = rot + (k / 3) * Math.PI * 2 - Math.PI / 2
      return `${(Math.cos(a) * 46).toFixed(2)},${(Math.sin(a) * 46).toFixed(2)}`
    })
    return `M${p[0]}L${p[1]}L${p[2]}Z`
  }

  const motes = Array.from({ length: 8 }, () => '<div class="tp-mote"></div>').join('')

  return `<div class="tp-sigil">
    <div class="tp-glow"></div>
    <div class="tp-shock"></div>
    <svg viewBox="-70 -70 140 140" width="140" height="140" aria-hidden="true">
      <g class="tp-outer">
        <circle class="tp-draw" r="64" pathLength="1" />
        <circle class="tp-draw tp-thin" r="53" pathLength="1" />
        <path class="tp-ticks" d="${ticks}" />
      </g>
      <g class="tp-inner">
        <path class="tp-draw" d="${tri(0)}" pathLength="1" />
        <path class="tp-draw" d="${tri(Math.PI)}" pathLength="1" />
        <circle class="tp-draw tp-thin" r="22" pathLength="1" />
      </g>
    </svg>
    <div class="tp-core"></div>
    ${motes}
  </div>`
}

export function createSigilMarker(position) {
  return L.marker(position, {
    icon: L.divIcon({ className: 'tp-icon', html: sigilHtml(), iconSize: [140, 140], iconAnchor: [70, 70] }),
    interactive: false, keyboard: false, zIndexOffset: 1000,
  })
}

export function createMoteMarker(position) {
  return L.marker(position, {
    icon: L.divIcon({ className: 'tp-icon', html: '<div class="tp-traveler"></div>', iconSize: [14, 14], iconAnchor: [7, 7] }),
    interactive: false, keyboard: false, zIndexOffset: 1100,
  })
}

// ── Timelines ────────────────────────────────────────────────────────────────

function sigilParts(marker) {
  const root = marker.getElement()?.querySelector('.tp-sigil')
  return {
    root,
    outer: root?.querySelector('.tp-outer'),
    inner: root?.querySelector('.tp-inner'),
    draws: root ? root.querySelectorAll('.tp-draw') : [],
    ticks: root?.querySelector('.tp-ticks'),
    glow: root?.querySelector('.tp-glow'),
    core: root?.querySelector('.tp-core'),
    shock: root?.querySelector('.tp-shock'),
    motes: root ? Array.from(root.querySelectorAll('.tp-mote')) : [],
  }
}

/** Sigil draws itself, motes spiral in, then it collapses into a point (~1.2s). */
export function departTimeline(marker) {
  const s = sigilParts(marker)
  const tl = gsap.timeline()
  if (!s.root) return tl

  gsap.set(s.root, { scale: 0.6, opacity: 0 })
  tl.to(s.root, { scale: 1, opacity: 1, duration: 0.3, ease: 'power2.out' }, 0)
  tl.to(s.draws, { strokeDashoffset: 0, duration: 0.55, stagger: 0.06, ease: 'power1.inOut' }, 0.05)
  tl.to(s.ticks, { opacity: 0.9, duration: 0.4 }, 0.3)
  tl.to(s.outer, { rotation: 120, svgOrigin: '0 0', duration: 1.2, ease: 'power1.in' }, 0)
  tl.to(s.inner, { rotation: -200, svgOrigin: '0 0', duration: 1.2, ease: 'power1.in' }, 0)
  tl.to(s.glow, { opacity: 1, duration: 0.6 }, 0.1)

  s.motes.forEach((el, i) => {
    const a0 = (i / s.motes.length) * Math.PI * 2
    const p = { t: 0 }
    tl.to(p, {
      t: 1, duration: 0.6, ease: 'power2.in',
      onUpdate() {
        const r = 66 * (1 - p.t)
        const a = a0 + p.t * 2.6
        el.style.transform = `translate(${Math.cos(a) * r}px, ${Math.sin(a) * r}px)`
        el.style.opacity = String(Math.min(1, p.t * 4) * (1 - p.t ** 6))
      },
    }, 0.25 + i * 0.03)
  })

  tl.to(s.core, { scale: 1, duration: 0.4, ease: 'back.out(3)' }, 0.35)
  tl.to(s.core, { scale: 2.4, duration: 0.15, ease: 'power2.out' }, 0.9)
  tl.to(s.root, { scale: 0.15, opacity: 0, duration: 0.28, ease: 'power3.in' }, 0.95)
  return tl
}

/** Mote flies along the arc, the line grows behind it, then the mote flares out. */
export function arcTimeline(pts, line, mote, { duration = 1.1, delay = 0 } = {}) {
  const tl = gsap.timeline({ delay })
  const moteEl = mote.getElement()?.querySelector('.tp-traveler')
  const p = { t: 0 }

  if (moteEl) gsap.set(moteEl, { scale: 0, opacity: 1 })
  if (moteEl) tl.to(moteEl, { scale: 1, duration: 0.2, ease: 'back.out(3)' }, 0)
  tl.to(p, {
    t: 1, duration, ease: 'power1.inOut',
    onUpdate() {
      const { index, position } = pointOnPolyline(pts, p.t)
      line.setLatLngs(pts.slice(0, index + 1).concat([position]))
      mote.setLatLng(position)
    },
  }, 0.05)
  if (moteEl) tl.to(moteEl, { scale: 3, opacity: 0, duration: 0.3, ease: 'power2.out' })
  return tl
}

/** Sigil snaps in, flares, sends out a shockwave and fades (~1.3s). onLand fires at the flare. */
export function arriveTimeline(marker, onLand) {
  const s = sigilParts(marker)
  const tl = gsap.timeline()
  if (!s.root) { tl.call(() => onLand?.()); return tl }

  gsap.set(s.root, { scale: 1.5, opacity: 0 })
  gsap.set(s.core, { scale: 0.6 })
  tl.to(s.root, { scale: 1, opacity: 1, duration: 0.35, ease: 'power2.out' }, 0)
  tl.to(s.draws, { strokeDashoffset: 0, duration: 0.4, stagger: 0.04, ease: 'power1.out' }, 0)
  tl.to(s.ticks, { opacity: 0.9, duration: 0.3 }, 0.1)
  tl.to(s.outer, { rotation: -90, svgOrigin: '0 0', duration: 1.3, ease: 'power2.out' }, 0)
  tl.to(s.inner, { rotation: 150, svgOrigin: '0 0', duration: 1.3, ease: 'power2.out' }, 0)
  tl.to(s.glow, { opacity: 1, duration: 0.25 }, 0.2)
  tl.to(s.core, { scale: 2.6, duration: 0.12, ease: 'power2.out' }, 0.35)
  tl.call(() => onLand?.(), null, 0.4)
  tl.fromTo(s.shock, { scale: 0.2, opacity: 1 }, { scale: 2.4, opacity: 0, duration: 0.75, ease: 'power2.out' }, 0.38)
  tl.to(s.core, { scale: 0, duration: 0.4, ease: 'power2.in' }, 0.5)
  tl.to(s.glow, { opacity: 0, duration: 0.6 }, 0.6)
  tl.to(s.root, { opacity: 0, scale: 0.9, duration: 0.5, ease: 'power1.in' }, 0.8)
  return tl
}
