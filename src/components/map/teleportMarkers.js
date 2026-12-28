import L from 'leaflet'
import { TELEPORT_LINK_STYLE, sigilHtml, teleportArc } from './teleportEffects'

// Leaflet pieces of the teleports on the flat map: arc line, bolt glyph, sigil
// and mote markers. Kept apart from teleportEffects.js so the 3D journey does
// not load Leaflet.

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
