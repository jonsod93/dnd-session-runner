import { useEffect, useState } from 'react'
import InkPortrait, { ratioOf, rowRatio } from '../tilted/InkPortrait'

const EVENT_WIDTH = 440 // .journey3d-event
const MARGIN = 28
const GAP = 16
const MIN_HEIGHT = 150
const MAX_HEIGHT = 0.36 // of the screen
const STRIP_HEIGHT = 136

// Splits the portraits into the rows that let them be as large as possible
function arrange(portraits, width, height) {
  let best = { rows: [], cardHeight: 0 }
  for (let count = 1; count <= portraits.length; count++) {
    const perRow = Math.ceil(portraits.length / count)
    const rows = []
    for (let i = 0; i < portraits.length; i += perRow) rows.push(portraits.slice(i, i + perRow))
    const cardHeight = Math.min(
      (height - GAP * (rows.length - 1)) / rows.length,
      ...rows.map((row) => (width - GAP * (row.length - 1)) / rowRatio(row)),
    )
    if (cardHeight > best.cardHeight) best = { rows, cardHeight }
  }
  return best
}

// Portraits for either side of the event text, or null where they don't fit
export function useWalls(portraits) {
  const [size, setSize] = useState({ width: window.innerWidth, height: window.innerHeight })
  useEffect(() => {
    const onResize = () => setSize({ width: window.innerWidth, height: window.innerHeight })
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

  if (!portraits?.length) return null
  const half = Math.ceil(portraits.length / 2)
  const width = (size.width - EVENT_WIDTH) / 2 - MARGIN * 2
  const sides = [portraits.slice(0, half), portraits.slice(half)].filter((side) => side.length)
    .map((side) => arrange(side, width, size.height - MARGIN * 2))
  const cardHeight = Math.min(size.height * MAX_HEIGHT, ...sides.map((s) => s.cardHeight))
  if (cardHeight < MIN_HEIGHT) return null
  return { cardHeight, sides: sides.map((s) => s.rows) }
}

// In a scene people are shown when the narrator gets to them, and only the latest
// two, one on each side
export function onStage(portraits, cue) {
  const met = portraits.filter((p) => p.at <= cue).sort((a, b) => a.at - b.at)
  const sides = [null, null]
  met.forEach((p, i) => { sides[i % 2] = p })
  return sides
}

export function StagePortraits({ portraits, cue }) {
  const height = Math.min(window.innerHeight * MAX_HEIGHT, window.innerWidth * 0.19)
  return onStage(portraits, cue).map((portrait, side) => portrait && (
    <div
      key={side}
      className="journey3d-wall"
      style={{ '--portrait-h': `${height}px`, [side ? 'right' : 'left']: MARGIN }}
    >
      <InkPortrait
        key={portrait.name}
        portrait={portrait}
        style={{ width: ratioOf(portrait) * height, '--lean': side ? '1.5deg' : '-2deg' }}
      />
    </div>
  ))
}

// Over an ink scene: one at a time, at the top, for a little while
export function FilmPortraits({ portraits, cue }) {
  const height = Math.min(window.innerHeight * 0.3, 300)
  return portraits.map((portrait) => (
    <div
      key={portrait.name}
      className={`journey3d-met${cue > 0 && portrait.at === cue ? ' shown' : ''}`}
      style={{ '--portrait-h': `${height}px` }}
      aria-hidden={portrait.at !== cue}
    >
      <InkPortrait portrait={portrait} style={{ width: ratioOf(portrait) * height, '--lean': '-1.5deg' }} />
    </div>
  ))
}

// Everybody at the stop at once, for those who ask
export function PortraitGallery({ portraits }) {
  const { rows, cardHeight } = arrange(portraits, window.innerWidth - MARGIN * 4, window.innerHeight * 0.46)
  const height = Math.min(cardHeight, 330)
  return (
    <div className="journey3d-gallery" style={{ '--portrait-h': `${height}px` }}>
      {rows.map((row) => (
        <div key={row[0].name}>
          {row.map((portrait, i) => (
            <InkPortrait key={portrait.name} portrait={portrait} style={{ width: ratioOf(portrait) * height, '--lean': `${i % 2 ? 1.3 : -1.6}deg` }} />
          ))}
        </div>
      ))}
    </div>
  )
}

export function PortraitWalls({ walls: { cardHeight, sides } }) {
  return sides.map((rows, side) => {
    let index = 0
    return (
      <div
        key={side}
        className="journey3d-wall"
        style={{
          '--portrait-h': `${cardHeight}px`,
          [side ? 'left' : 'right']: `calc(50% + ${EVENT_WIDTH / 2 + MARGIN}px)`,
          alignItems: side ? 'flex-start' : 'flex-end',
        }}
      >
        {rows.map((row) => (
          <div key={row[0].name}>
            {row.map((portrait) => {
              const order = index++
              return (
                <InkPortrait
                  key={portrait.name}
                  portrait={portrait}
                  style={{
                    width: ratioOf(portrait) * cardHeight,
                    '--lean': `${[-2, 1.5, -1, 2.5][(order + side) % 4]}deg`,
                    animationDelay: `${0.3 + (order * 2 + side) * 0.12}s`,
                  }}
                />
              )
            })}
          </div>
        ))}
      </div>
    )
  })
}

// For small screens: a row to swipe through, inside the event card
export function PortraitStrip({ portraits }) {
  if (!portraits.length) return null
  return (
    <div className="journey3d-strip" style={{ '--portrait-h': `${STRIP_HEIGHT}px` }}>
      {portraits.map((portrait) => (
        <InkPortrait key={portrait.name} portrait={portrait} style={{ width: ratioOf(portrait) * STRIP_HEIGHT }} />
      ))}
    </div>
  )
}
