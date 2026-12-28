import { renameStops } from './loginStops'

// The travel path for pages that work without signing in. Falls back to the
// bundled copy when the API cannot be reached.
export async function loadTravelPath() {
  try {
    const res = await fetch('/api/travel-path', { signal: AbortSignal.timeout(5000) })
    if (res.ok) {
      const waypoints = await res.json()
      if (waypoints.some((wp) => wp.type === 'event')) return renameStops(waypoints)
    }
  } catch {
    // Offline or API down
  }
  const seed = await import('./travel-path.json')
  return renameStops(seed.default)
}
