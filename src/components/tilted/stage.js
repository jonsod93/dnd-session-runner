import { PERSPECTIVE, TILT, createProjector, planeTransform } from './mapGeometry'

// Keeps the DOM map plane and the overlay canvas in step with one camera
export function createStage({ root, plane, canvas }) {
  const ctx = canvas.getContext('2d')
  const view = { width: 0, height: 0, focusX: 0, focusY: 0, fit: 1, perspective: PERSPECTIVE }
  const camera = { x: 0, y: 0, zoom: 1, spin: 0, tilt: TILT }

  // focus: where on screen the camera's target sits, as fractions of the size
  function setFocus(fx, fy) {
    view.focusX = view.width * fx
    view.focusY = view.height * fy
    plane.style.left = `${view.focusX}px`
    plane.style.top = `${view.focusY}px`
    root.style.perspectiveOrigin = `${view.focusX}px ${view.focusY}px`
    root.style.setProperty('--focus-x', `${fx * 100}%`)
  }

  function measure() {
    view.width = root.clientWidth
    view.height = root.clientHeight
    view.fit = Math.min(1.5, Math.max(0.75, view.width / 1700))
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    canvas.width = view.width * dpr
    canvas.height = view.height * dpr
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  }

  // Moves the map and returns a projector for drawing on top of it
  function begin({ x, y, zoom, spin }) {
    Object.assign(camera, { x, y, spin, zoom: zoom * view.fit })
    plane.style.transform = planeTransform(camera)
    ctx.clearRect(0, 0, view.width, view.height)
    return createProjector(camera, view)
  }

  return { ctx, view, measure, setFocus, begin }
}
