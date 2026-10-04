import { useState, useEffect, useRef } from 'react'
import { evalSimpleSum } from '../../utils/combatUtils'

export function DamageModal({ combatant, onConfirm, onClose, onSetTempHp }) {
  const [value, setValue] = useState('')
  const [tempHpValue, setTempHpValue] = useState('')
  const inputRef = useRef(null)

  const tempHp = combatant.tempHp ?? 0

  useEffect(() => {
    inputRef.current?.focus()
    const h = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  }, [onClose])

  const parsed     = evalSimpleSum(value)
  const tmpParsed  = evalSimpleSum(tempHpValue)
  const dmgInvalid = value.trim() !== '' && parsed == null
  const tmpInvalid = tempHpValue.trim() !== '' && (tmpParsed == null || tmpParsed < 0)
  const isDmg      = parsed > 0
  const isHeal     = parsed < 0
  const isFormula  = (v) => /\d\s*[+-]\s*\d/.test(v)

  const handleApply = (e) => {
    e.preventDefault()
    // Inputs accept simple formulas ("17+12+13"); block apply while either is invalid
    if (dmgInvalid || tmpInvalid) return
    const dmgAmount = parsed
    const tmpAmount = tmpParsed
    const hasDmg = dmgAmount != null && dmgAmount !== 0
    const hasTmp = tmpAmount != null && tmpAmount >= 0

    if (!hasDmg && !hasTmp) return

    // Apply temp HP first so damage is absorbed correctly
    if (hasTmp) onSetTempHp?.(combatant.id, tmpAmount)
    if (hasDmg) onConfirm(dmgAmount)

    if (!hasDmg) onClose()
  }


  return (
    <div
      className="fixed inset-0 z-[2250] flex items-center justify-center"
      onClick={onClose}
    >
      <div
        className="glass-toast rounded-2xl w-80 p-5 relative"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close button */}
        <button
          type="button"
          onClick={onClose}
          className="absolute top-3 right-3 w-5 h-5 rounded-[5px] flex items-center justify-center text-[#808080] hover:text-[#a0a0a0] cursor-pointer text-xs leading-none transition-colors neu-btn-raised"
        >
          ✕
        </button>

        <h3 className="text-sm font-medium text-[#e6e6e6] mb-0.5">Apply Damage / Healing</h3>
        <p className="text-xs text-[#8a8884] mb-4">
          {combatant.name} -{' '}
          <span className="font-mono text-[#e6e6e6]">
            {combatant.hp?.current}/{combatant.hp?.max} HP
          </span>
          {tempHp > 0 && (
            <span className="font-mono text-blue-400 ml-1">(+{tempHp} temp)</span>
          )}
        </p>

        <form onSubmit={handleApply}>
          {/* Damage / Healing */}
          <label className="text-xs text-[#8a8884] block mb-1.5">Damage or Healing</label>
          <input
            ref={inputRef}
            type="text"
            inputMode="numeric"
            autoComplete="off"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder="e.g. 8 or 17+12+13, -5 heals"
            className="input-field font-mono"
          />
          {dmgInvalid ? (
            <p className="text-xs mt-1.5 text-[#8a8884]">Use numbers with + and - only</p>
          ) : value.trim() !== '' && (
            <p className={`text-xs mt-1.5 ${isDmg ? 'text-red-400' : isHeal ? 'text-green-400' : 'text-[#8a8884]'}`}>
              {isFormula(value) && <span className="font-mono">= {parsed} · </span>}
              {isDmg ? `${parsed} damage` : isHeal ? `${-parsed} healing` : 'no change'}
            </p>
          )}

          {/* Temp HP */}
          <div className="mt-4 pt-4 border-t border-black/[0.15]">
            <label className="text-xs text-[#8a8884] block mb-1.5">Temporary HP</label>
            <input
              type="text"
              inputMode="numeric"
              autoComplete="off"
              value={tempHpValue}
              onChange={(e) => setTempHpValue(e.target.value)}
              placeholder={tempHp > 0 ? String(tempHp) : '0'}
              className="input-field flex-1 font-mono !border-blue-400/20 focus:!border-blue-400/50"
            />
            {tmpInvalid ? (
              <p className="text-xs mt-1.5 text-[#8a8884]">Use numbers with + and - only (0 or more)</p>
            ) : isFormula(tempHpValue) && (
              <p className="text-xs mt-1.5 text-blue-400 font-mono">= {tmpParsed} temp HP</p>
            )}
          </div>

          {/* Apply button */}
          <button
            type="submit"
            className="btn-action w-full mt-5 !text-sm !px-4 !py-2 !text-white !font-semibold"
          >
            Apply
          </button>
        </form>
      </div>
    </div>
  )
}
