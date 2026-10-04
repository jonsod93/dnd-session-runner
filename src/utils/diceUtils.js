export function rollDie(sides) {
  return Math.floor(Math.random() * sides) + 1
}

// Roll a d20 honoring the advantage mode ('advantage' | 'normal' | 'disadvantage').
// Returns { natural, rolls, mode }: natural is the kept die, rolls holds every die rolled.
export function rollD20(mode = 'normal') {
  const first = rollDie(20)
  if (mode !== 'advantage' && mode !== 'disadvantage') {
    return { natural: first, rolls: [first], mode: 'normal' }
  }
  const second = rollDie(20)
  const natural = mode === 'advantage' ? Math.max(first, second) : Math.min(first, second)
  return { natural, rolls: [first, second], mode }
}

// Evaluate a dice expression string like "2d6+8", "d20+4", "1d4-1"
// Returns { label, detail, total } or null if invalid.
// rollMode applies to d20 rolls only; damage dice are never rolled twice.
export function evalDiceExpr(exprRaw, { rollMode = 'normal' } = {}) {
  // Normalize l/L → 1 (common OCR/data typo) before parsing
  const expr = exprRaw.trim().toLowerCase().replace(/l/g, '1')

  // d20±N (attack roll format)
  const attackM = expr.match(/^d20([+-]\d+)?$/)
  if (attackM) {
    const mod   = attackM[1] ? parseInt(attackM[1]) : 0
    const d20   = rollD20(rollMode)
    const total = d20.natural + mod
    const modStr = mod > 0 ? `+${mod}` : mod < 0 ? `${mod}` : ''
    return {
      label:    `d20${modStr}`,
      detail:   `[${d20.rolls.join(', ')}]${modStr} = ${total}`,
      total,
      rollType: 'attack',
      naturalRoll: d20.natural,
      d20Rolls: d20.rolls,
      rollMode: d20.mode,
    }
  }

  // NdM[±K] — allow optional spaces around the operator (e.g. "1d4 + 1")
  const diceM = expr.match(/^(\d+)d(\d+)\s*([+-]\s*\d+)?$/)
  if (diceM) {
    const count  = parseInt(diceM[1])
    const sides  = parseInt(diceM[2])
    const mod    = diceM[3] ? parseInt(diceM[3].replace(/\s+/g, '')) : 0
    const rolls  = Array.from({ length: count }, () => rollDie(sides))
    const sum    = rolls.reduce((a, b) => a + b, 0)
    const total  = sum + mod
    const modStr  = mod > 0 ? `+${mod}` : mod < 0 ? `${mod}` : ''
    const rollStr = count > 1 ? `[${rolls.join('+')}]` : `[${rolls[0]}]`
    return {
      label:    `${count}d${sides}${modStr}`,
      detail:   `${rollStr}${modStr} = ${total}`,
      total,
      rollType: 'damage',
    }
  }

  return null
}

// Roll a damage dice expression with optional critical hit doubling.
// When crit=true, dice count is doubled but modifier stays the same.
// Returns { label, detail, total, baseCount, sides, mod } or null.
export function rollDamageExpr(exprRaw, { crit = false } = {}) {
  const expr = exprRaw.trim().toLowerCase().replace(/l/g, '1')
  const m = expr.match(/^(\d+)d(\d+)\s*([+-]\s*\d+)?$/)
  if (!m) return null

  const baseCount = parseInt(m[1])
  const sides     = parseInt(m[2])
  const mod       = m[3] ? parseInt(m[3].replace(/\s+/g, '')) : 0
  const count     = crit ? baseCount * 2 : baseCount
  const rolls     = Array.from({ length: count }, () => rollDie(sides))
  const sum       = rolls.reduce((a, b) => a + b, 0)
  const total     = sum + mod

  const modStr  = mod > 0 ? `+${mod}` : mod < 0 ? `${mod}` : ''
  const rollStr = count > 1 ? `[${rolls.join('+')}]` : `[${rolls[0]}]`

  return {
    label:     `${count}d${sides}${modStr}`,
    detail:    `${rollStr}${modStr} = ${total}`,
    total,
    baseCount,
    sides,
    mod,
  }
}

// Parse text into segments for rich rendering.
// Segments: { type: 'text', text }
//         | { type: 'roll', text, expr }
//         | { type: 'spell', text }
//
// spellRegex is an optional pre-compiled RegExp for spell-name detection.
export function parseRichText(text, spellRegex) {
  if (!text) return [{ type: 'text', text: '' }]

  // Pass 1: split on dice expressions
  const diceSegments = _parseDice(text)

  // Pass 2: within text segments, split on spell names
  if (!spellRegex) return diceSegments
  return diceSegments.flatMap((seg) =>
    seg.type === 'text' ? _parseSpells(seg.text, spellRegex) : [seg]
  )
}

// ── Internal helpers ──────────────────────────────────────────────────────────

function _parseDice(text) {
  const segments = []
  // Match (priority order):
  //   [+-]N to hit           → attack roll (standard format)
  //   [+-]N, range/reach     → attack roll (Conflux format: "Spell Attack: +6, range 60 ft.")
  //   N (NdM[ ± K])          → damage total + dice in parens (e.g. "27 (6d8)")
  //   (NdM[ ± K])            → damage in parens without total
  //   \bNdM[ ± K]\b          → standalone dice expr (spaces around operator allowed)
  // Note: [lL] accepted as "1" — common OCR/data typo (e.g. "l6d8" for "16d8", "1d6 -l" for "1d6 -1")
  const re = /([+-]\d+\s+to\s+hit)|([+-]\d+(?=,\s*(?:range|reach)))|((?:\d+\s+)?\([lL\d]+d\d+\s*(?:[+-]\s*[lL\d]+)?\s*\))|(\b[lL\d]+d\d+\s*(?:[+-]\s*[lL\d]+)?(?=\s|[^a-zA-Z]|$))/gi
  let lastIdx = 0
  let m
  while ((m = re.exec(text)) !== null) {
    if (m.index > lastIdx) {
      segments.push({ type: 'text', text: text.slice(lastIdx, m.index) })
    }
    if (m[1]) {
      // Standard "+N to hit"
      const modPart = m[1].match(/[+-]\d+/)[0]
      segments.push({ type: 'roll', text: m[1], expr: `d20${modPart}` })
    } else if (m[2]) {
      // Conflux-style "+N, range/reach" (attack roll without "to hit")
      const modPart = m[2].match(/[+-]\d+/)[0]
      segments.push({ type: 'roll', text: m[2], expr: `d20${modPart}` })
    } else if (m[3]) {
      // Parens dice, possibly with leading total: "27 (6d8)" or "(6d8)"
      const parenMatch = m[3].match(/\(([^)]+)\)/)
      const inner = parenMatch[1].replace(/\s+/g, '').replace(/[lL]/g, '1')
      segments.push({ type: 'roll', text: m[3], expr: inner })
    } else if (m[4]) {
      const expr = m[4].replace(/\s+/g, '').replace(/[lL]/g, '1')
      segments.push({ type: 'roll', text: m[4], expr })
    }
    lastIdx = re.lastIndex
  }
  if (lastIdx < text.length) {
    segments.push({ type: 'text', text: text.slice(lastIdx) })
  }
  return segments
}

function _parseSpells(text, spellRegex) {
  const segments = []
  const re = new RegExp(spellRegex.source, 'gi')
  let lastIdx = 0
  let m
  while ((m = re.exec(text)) !== null) {
    if (m.index > lastIdx) {
      segments.push({ type: 'text', text: text.slice(lastIdx, m.index) })
    }
    segments.push({ type: 'spell', text: m[0] })
    lastIdx = re.lastIndex
  }
  if (lastIdx < text.length) {
    segments.push({ type: 'text', text: text.slice(lastIdx) })
  }
  return segments.length ? segments : [{ type: 'text', text }]
}
