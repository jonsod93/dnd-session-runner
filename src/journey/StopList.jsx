import { useEffect, useRef, useState } from 'react'
import { earlierVisits } from '../data/loginStops'

const NUMERALS = [[10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']]
function roman(n) {
  let text = ''
  for (const [value, letters] of NUMERALS) while (n >= value) { text += letters; n -= value }
  return text
}

// Every stop of the journey on a sheet of parchment, to begin at any of them. `at` is
// where they were, or -1. Closed until they ask for it.
export default function StopList({ waypoints, at, onPick }) {
  const [open, setOpen] = useState(false)
  const listRef = useRef(null)
  const toggleRef = useRef(null)
  const stops = waypoints
    .map((wp, index) => ({ ...wp, index, again: earlierVisits(waypoints, index) > 0 }))
    .filter((wp) => wp.type === 'event')

  useEffect(() => {
    if (!open) return
    // Where they were in the middle of the list, without moving the page itself
    const list = listRef.current
    const here = list.querySelector('[aria-current]')?.closest('li')
    if (here) list.scrollTop = here.offsetTop - (list.clientHeight - here.offsetHeight) / 2
    const onKey = (e) => {
      if (e.key !== 'Escape') return
      setOpen(false)
      toggleRef.current.focus()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  return (
    <div className={`journey-stops${open ? ' open' : ''}`}>
      <button
        ref={toggleRef}
        type="button"
        className="journey-stops-toggle"
        aria-expanded={open}
        aria-controls="journey-stops"
        onClick={() => setOpen(!open)}
      >
        Choose a stop
        <svg viewBox="0 0 12 8" aria-hidden="true"><path d="M1.5 1.5 6 6l4.5-4.5" /></svg>
      </button>
      <div className="journey-stops-fold" id="journey-stops" inert={open ? undefined : ''}>
        <div>
          <div className="journey-stops-card">
            <ol ref={listRef}>
              {stops.map((wp, n) => (
                <li key={wp.id}>
                  <button type="button" aria-current={wp.index === at ? 'step' : undefined} onClick={() => onPick(wp.index)}>
                    <span className="journey-stop-number">{roman(n + 1)}</span>
                    <span className="journey-stop-name">
                      {wp.label}{wp.again && ', once more'}
                      {wp.index === at && <small>You were here</small>}
                    </span>
                    {wp.session && <span className="journey-stop-session">Session {wp.session}</span>}
                  </button>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </div>
  )
}
