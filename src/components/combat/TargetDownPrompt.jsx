import { useState, useEffect } from 'react'

// Shown when an attacker's target drops to 0 HP: switch to a new target or leave it cleared.
export function TargetDownPrompt({ prompt, attacker, combatants, onResolve }) {
  const [choosing, setChoosing] = useState(false)

  // Reset when the next queued prompt comes up
  useEffect(() => { setChoosing(false) }, [prompt])

  useEffect(() => {
    const h = (e) => e.key === 'Escape' && onResolve(null)
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  }, [onResolve])

  const options = combatants.filter((c) =>
    c.id !== attacker.id && c.type !== 'pc' && c.type !== 'lair' && !(c.hp && c.hp.current <= 0)
  )

  return (
    <div className="fixed inset-0 z-[2250] flex items-center justify-center">
      <div className="glass-toast rounded-2xl w-80 p-5" onClick={(e) => e.stopPropagation()}>
        <h3 className="text-sm font-medium text-[#e6e6e6] mb-1">
          <span className="text-red-400">{prompt.targetName}</span> reached 0 HP
        </h3>
        <p className="text-xs text-[#8a8884] mb-4">
          {choosing ? `Choose a new target for ${attacker.name}` : `Switch target for ${attacker.name}?`}
        </p>

        {choosing ? (
          <div className="flex flex-col gap-1 max-h-64 overflow-y-auto mb-3">
            {options.length === 0 && (
              <p className="text-xs text-[#8a8884]">No other NPCs or custom combatants standing.</p>
            )}
            {options.map((c) => (
              <button
                key={c.id}
                onClick={() => onResolve(c.id)}
                className="w-full flex items-center justify-between gap-2 text-sm rounded-lg px-3 py-2 text-left hover:bg-white/[0.05] transition-colors"
              >
                <span className="truncate text-[#e6e6e6]">{c.name}</span>
                <span className="text-xs font-mono text-[#8a8884] shrink-0">
                  {c.ac != null && <>AC {c.ac}</>}
                  {c.hp && <> · {c.hp.current}/{c.hp.max}</>}
                </span>
              </button>
            ))}
          </div>
        ) : null}

        <div className="flex gap-2">
          {choosing ? (
            <button onClick={() => onResolve(null)} className="flex-1 text-sm font-medium rounded-xl px-4 py-2 neu-btn-raised">
              Leave cleared
            </button>
          ) : (
            <>
              <button onClick={() => setChoosing(true)} className="flex-1 text-sm font-medium rounded-xl px-4 py-2 neu-btn-raised text-green-400">
                Yes
              </button>
              <button onClick={() => onResolve(null)} className="flex-1 text-sm font-medium rounded-xl px-4 py-2 neu-btn-raised">
                No
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
