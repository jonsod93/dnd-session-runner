// Shared UI for advantage/disadvantage d20 rolls.

const MODE_STYLES = {
  advantage:    { label: 'Advantage',    color: '#4ade80', bg: 'rgba(74, 222, 128, 0.12)',  border: 'rgba(74, 222, 128, 0.35)' },
  disadvantage: { label: 'Disadvantage', color: 'rgb(255, 90, 90)', bg: 'rgba(248, 113, 113, 0.12)', border: 'rgba(248, 113, 113, 0.35)' },
}

// Pill shown on roll results made with advantage or disadvantage. Renders nothing for normal rolls.
export function RollModeBadge({ mode, className = '' }) {
  const style = MODE_STYLES[mode]
  if (!style) return null
  return (
    <span
      className={`inline-block text-[10px] font-bold uppercase tracking-wider rounded-md px-1.5 py-0.5 border ${className}`}
      style={{ color: style.color, background: style.bg, borderColor: style.border }}
    >
      {style.label}
    </span>
  )
}

// Renders d20 values, e.g. "17, 12" with the dropped die struck through.
// The kept die is colored on a natural 20 or 1.
export function D20Values({ rolls, natural }) {
  const droppedIdx = rolls.length === 2 ? (rolls[0] === natural ? 1 : 0) : -1
  return rolls.map((r, i) => {
    const dropped = i === droppedIdx
    const natColor = !dropped && (r === 20 ? '#4ade80' : r === 1 ? 'rgb(255, 90, 90)' : null)
    return (
      <span key={i}>
        {i > 0 && ', '}
        <span
          className={dropped ? 'line-through opacity-50' : undefined}
          style={natColor ? { color: natColor } : undefined}
        >
          {r}
        </span>
      </span>
    )
  })
}

// Three-way toggle for the combat toolbar
export function RollModeToggle({ mode, onChange }) {
  const options = [
    { value: 'advantage',    label: 'ADV',  name: 'advantage' },
    { value: 'normal',       label: 'BASE', name: 'normal' },
    { value: 'disadvantage', label: 'DIS',  name: 'disadvantage' },
  ]
  return (
    <div
      className="flex items-center gap-0.5 p-1 rounded-xl shrink-0"
      style={{ background: '#1e1e1e', boxShadow: 'var(--neum-inset)' }}
      role="radiogroup"
      aria-label="d20 roll mode"
    >
      {options.map((opt) => {
        const active = mode === opt.value
        const style = MODE_STYLES[opt.value]
        return (
          <button
            key={opt.value}
            role="radio"
            aria-checked={active}
            onClick={() => onChange(opt.value)}
            className={`text-xs font-medium rounded-lg px-3 py-1.5 transition-all border ${
              active ? '' : 'border-transparent text-[#8a8884] hover:text-[#e6e6e6]'
            }`}
            style={active
              ? style
                ? { color: style.color, background: style.bg, borderColor: style.border }
                : { color: '#e6e6e6', background: '#2a2a2a', borderColor: 'rgba(255,255,255,0.08)' }
              : undefined}
            title={opt.value === 'normal' ? 'Normal: roll one d20' : `All d20 rolls use ${opt.name} until changed`}
          >
            {opt.label}
          </button>
        )
      })}
    </div>
  )
}
