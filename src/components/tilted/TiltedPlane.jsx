import { forwardRef } from 'react'
import { PLANE, PLANE_RES } from './mapGeometry'
import './tilted.css'

const TILE_W = (PLANE.width / PLANE.cols) * PLANE_RES
const TILE_H = (PLANE.height / PLANE.rows) * PLANE_RES

const tileUrl = (key) => `/maps/login/${key}.webp`

// Resolves once the images are ready to paint, or after `timeout` on a slow
// connection.
export function preloadImages(urls, timeout = 4000) {
  const decodes = urls.map((url) => {
    const img = new Image()
    img.src = url
    return img.decode().catch(() => {})
  })
  return Promise.race([
    Promise.all(decodes),
    new Promise((resolve) => setTimeout(resolve, timeout)),
  ])
}

// Until tiles arrive, the soft base map stands in for them
export function preloadTiles(keys, timeout) {
  return preloadImages(keys.map(tileUrl), timeout)
}

// The continent map as a flat sheet: a soft base image with sharp tiles on top.
// The owner positions it by writing planeTransform() to the ref.
const TiltedPlane = forwardRef(function TiltedPlane({ tiles, onReady }, ref) {
  return (
    <div
      ref={ref}
      className="tilted-plane"
      style={{ width: PLANE.width * PLANE_RES, height: PLANE.height * PLANE_RES }}
    >
      <img src="/maps/login/base.webp" alt="" className="tilted-base" onLoad={onReady} />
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
  )
})

export default TiltedPlane
