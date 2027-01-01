import { useEffect, useRef, useState } from 'react'
import './StoryBar.css'

const clock = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`

// How far the narrator has got in the story of this stop: drag it, or use the arrow keys, to
// hear something again. now(): { time, length } of the recording, or null when there is none,
// asked for a few times a second so that nothing else has to be drawn again for it.
export default function StoryBar({ now, onSeek }) {
  const [at, setAt] = useState(null)
  const [held, setHeld] = useState(null) // where they have dragged it, until they let go
  const inputRef = useRef(null)
  const nowRef = useRef(now)
  const seekRef = useRef(onSeek)
  nowRef.current = now
  seekRef.current = onSeek

  useEffect(() => {
    const look = () => setAt((was) => {
      const is = nowRef.current()
      return is && was && Math.abs(is.time - was.time) < 0.2 && is.length === was.length ? was : is
    })
    look()
    const timer = setInterval(look, 250)
    // The browser's own change comes once, when they let go. React's onChange also hears that one,
    // after this, so what they drag is followed with onInput instead.
    const input = inputRef.current
    const letGo = () => {
      seekRef.current(+input.value)
      setHeld(null)
      look()
    }
    // Let go where they began: no change, but not held any more either
    const drop = () => setTimeout(() => setHeld(null))
    const gone = ['pointerup', 'pointercancel', 'blur']
    input.addEventListener('change', letGo)
    gone.forEach((name) => input.addEventListener(name, drop))
    return () => {
      clearInterval(timer)
      input.removeEventListener('change', letGo)
      gone.forEach((name) => input.removeEventListener(name, drop))
    }
  }, [])

  const length = at?.length ?? 0
  const time = Math.min(held ?? at?.time ?? 0, length)
  return (
    <div className={`story-bar${at ? '' : ' empty'}`}>
      <span>{at ? clock(time) : '\u00A0'}</span>
      <input
        ref={inputRef}
        type="range"
        min="0"
        max={length || 1}
        step={held === null ? 'any' : 1}
        value={time}
        disabled={!at}
        aria-label="How far the story has got"
        aria-valuetext={`${clock(time)} of ${clock(length)}`}
        style={{ '--at': `${length ? (time / length) * 100 : 0}%` }}
        onInput={(e) => setHeld(+e.target.value)}
        onChange={() => {}}
        onKeyDown={(e) => {
          const step = { ArrowLeft: -5, ArrowRight: 5, ArrowDown: -5, ArrowUp: 5 }[e.key]
          if (!step) return
          e.preventDefault()
          onSeek(Math.max(0, Math.min(length, (nowRef.current()?.time ?? 0) + step)))
        }}
      />
      <span>{at ? clock(length) : '\u00A0'}</span>
    </div>
  )
}
