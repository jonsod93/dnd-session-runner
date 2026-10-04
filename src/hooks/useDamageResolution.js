import { useRef, useState, useCallback } from 'react'
import { uid, abilityMod, computeDamage } from '../utils/combatUtils'
import { rollD20 } from '../utils/diceUtils'
import { parseDefenses, adjustDamage, attackFlags } from '../utils/damageUtils'

// Shared damage application (manual and targeted attacks) plus targeted attack resolution.
//
// Targeted attack toast lifecycle (roll.targeting.phase):
//   'miss' | 'noac'  - nothing applied
//   'choose'         - hit with "X or Y" damage, waiting for the DM to pick
//   'applied'        - damage applied, Undo available
//   'undone'         - Undo used
export function useDamageResolution({ combat, setRolls, setConcCheck }) {
  // Always read the latest combatants (callbacks outlive renders)
  const combatantsRef = useRef(combat.combatants)
  combatantsRef.current = combat.combatants
  const find = (id) => combatantsRef.current.find((c) => c.id === id) ?? null

  // Queue of "target reached 0 HP, switch target?" prompts: [{ attackerId, targetName }]
  const [zeroPrompts, setZeroPrompts] = useState([])

  const updateRoll = (id, fn) => setRolls((prev) => prev.map((r) => (r.id === id ? fn(r) : r)))

  // Apply positive damage to a combatant, roll concentration and queue 0 HP prompts.
  // Returns details for display and Undo.
  const dealDamage = useCallback((targetId, amount, { primaryAttackerId = null } = {}) => {
    const target = find(targetId)
    if (!target) return null

    const before = { current: target.hp?.current ?? null, tempHp: target.tempHp ?? 0 }
    const after = computeDamage(target, amount)
    const zeroed = !!target.hp && target.hp.current > 0 && after.current === 0
    // Attackers whose target gets cleared by the 0 HP drop (primary attacker first)
    const clearedAttackers = zeroed
      ? combatantsRef.current
          .filter((c) => c.targetId === targetId)
          .sort((a, b) => (a.id === primaryAttackerId ? -1 : b.id === primaryAttackerId ? 1 : 0))
      : []
    const snapshot = {
      id: target.id,
      hp: target.hp,
      tempHp: target.tempHp ?? 0,
      conditions: target.conditions,
      deathSaves: target.deathSaves ?? null,
    }

    if (amount > 0) combat.applyDamage(targetId, amount)

    // Concentration save: always a normal roll, skipped when the target drops to 0 HP
    let conc = null
    const concCond = target.conditions.find((c) => c.name === 'Concentration')
    if (concCond && amount > 0 && !zeroed) {
      const dc = Math.max(10, Math.floor(amount / 2))
      const conMod = abilityMod(target.statblock?.Abilities?.Con ?? 10)
      const d20 = rollD20('normal')
      const total = d20.natural + conMod
      conc = { dc, conMod, roll: d20.natural, d20Rolls: d20.rolls, total, held: total >= dc, spellName: concCond.spellName }
      if (!conc.held) {
        setConcCheck({
          combatantId: targetId,
          combatantName: target.name,
          condId: concCond.id,
          dc, roll: d20.natural, d20Rolls: d20.rolls, rollMode: 'normal', conMod, total,
          success: false,
          spellName: concCond.spellName,
        })
      }
    }

    if (clearedAttackers.length) {
      setZeroPrompts((prev) => [
        ...prev,
        ...clearedAttackers.map((a) => ({ attackerId: a.id, targetId, targetName: target.name })),
      ])
    }

    return {
      before, after, zeroed, conc, target,
      undoPatches: [snapshot, ...clearedAttackers.map((a) => ({ id: a.id, targetId }))],
    }
  }, [combat]) // eslint-disable-line react-hooks/exhaustive-deps

  // Apply one damage group of a targeted attack and update its toast
  const applyGroup = (rollId, roll, groupIdx) => {
    const t = roll.targeting
    const target = find(t.targetId)
    if (!target) {
      updateRoll(rollId, (r) => ({ ...r, targeting: { ...r.targeting, phase: 'gone' } }))
      return
    }
    const group = t.groups[groupIdx] ?? []
    // Crit minimum: if the group rolled under it, each part counts as its minimum
    const groupTotal = group.reduce((s, p) => s + p.total, 0)
    const groupMin = group.reduce((s, p) => s + (p.critMin ?? 0), 0)
    const useMin = t.crit && groupMin > groupTotal
    const parts = group.map((p) => ({
      label: p.label,
      damageType: p.damageType,
      damageTypeColor: p.damageTypeColor,
      amount: useMin ? p.critMin : p.total,
    }))
    const adjusted = adjustDamage(parts, parseDefenses(target.statblock), attackFlags(roll.attackText))
    const total = adjusted.reduce((s, p) => s + p.final, 0)
    const result = dealDamage(target.id, total, { primaryAttackerId: t.attackerId })

    updateRoll(rollId, (r) => ({
      ...r,
      targeting: {
        ...r.targeting,
        phase: 'applied',
        parts: adjusted,
        critMinApplied: useMin,
        damageTotal: total,
        hasHp: !!target.hp,
        before: result.before,
        after: result.after,
        zeroed: result.zeroed,
        conc: result.conc,
        undoPatches: result.undoPatches,
      },
    }))
  }

  // Entry point from the roll handler. Returns true when the roll was handled as a targeted attack.
  const resolveAttack = useCallback((result) => {
    if (!result.attackRoll || !result.attackerId) return false
    const attacker = find(result.attackerId)
    const target = attacker?.targetId ? find(attacker.targetId) : null
    if (!target) return false

    const id = uid()
    const nat = result.naturalRoll
    const crit = nat === 20
    const fumble = nat === 1
    const ac = target.ac
    const hit = ac == null ? null : crit || (!fumble && result.total >= ac)

    // Damage groups as rolled by the statblock (one group, or "X or Y" alternatives)
    const rollsList = result.damageRolls ?? []
    const sizes = result.damageGroupSizes ?? [rollsList.length]
    let offset = 0
    const groups = sizes.map((n) => { const g = rollsList.slice(offset, offset + n); offset += n; return g })
      .filter((g) => g.length)

    const targeting = {
      attackerId: attacker.id,
      targetId: target.id,
      targetName: target.name,
      ac,
      crit,
      outcome: hit == null ? 'noac' : !hit ? 'miss' : crit ? 'crit' : 'hit',
      groups,
    }

    if (hit !== true) {
      // Miss or unknown AC: show the to-hit only (damage is never applied)
      const shown = hit === false
        ? { ...result, hasDamage: false, damageRolls: undefined }
        : result
      setRolls((prev) => [...prev, { ...shown, id, targeting: { ...targeting, phase: hit === false ? 'miss' : 'noac' } }])
      return true
    }

    if (groups.length === 0) {
      // Hit with no damage dice in the text (e.g. a rider-only attack)
      setRolls((prev) => [...prev, { ...result, id, targeting: { ...targeting, phase: 'nodamage' } }])
      return true
    }

    const roll = { ...result, id, persistent: true, targeting: { ...targeting, phase: groups.length > 1 ? 'choose' : 'pending' } }
    setRolls((prev) => [...prev, roll])
    if (groups.length === 1) applyGroup(id, roll, 0)
    return true
  }, [dealDamage]) // eslint-disable-line react-hooks/exhaustive-deps

  const chooseDamage = useCallback((roll, groupIdx) => {
    if (roll.targeting?.phase !== 'choose') return
    applyGroup(roll.id, roll, groupIdx)
  }, [dealDamage]) // eslint-disable-line react-hooks/exhaustive-deps

  const undoAttack = useCallback((roll) => {
    const t = roll.targeting
    if (t?.phase !== 'applied') return
    combat.restore(t.undoPatches)
    // Drop prompts this hit caused
    setZeroPrompts((prev) => prev.filter((p) => p.targetId !== t.targetId))
    setConcCheck((prev) => (prev?.combatantId === t.targetId ? null : prev))
    updateRoll(roll.id, (r) => ({ ...r, targeting: { ...r.targeting, phase: 'undone' } }))
  }, [combat]) // eslint-disable-line react-hooks/exhaustive-deps

  // Prompts for attackers that have left combat are skipped
  const activeZeroPrompt = zeroPrompts.find((p) => find(p.attackerId)) ?? null

  // Answer the current 0 HP prompt: newTargetId switches target, null keeps it cleared
  const resolveZeroPrompt = (newTargetId) => {
    if (!activeZeroPrompt) return
    if (newTargetId) combat.setTarget(activeZeroPrompt.attackerId, newTargetId)
    setZeroPrompts((prev) => prev.filter((p) => p !== activeZeroPrompt && find(p.attackerId)))
  }

  return { dealDamage, resolveAttack, chooseDamage, undoAttack, zeroPrompt: activeZeroPrompt, resolveZeroPrompt }
}
