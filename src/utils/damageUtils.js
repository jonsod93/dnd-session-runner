// Damage defenses (immunity / resistance / vulnerability) parsed from statblock text,
// and per-type damage adjustment for targeted attacks.

const DAMAGE_TYPES = [
  'acid', 'bludgeoning', 'cold', 'fire', 'force', 'lightning', 'necrotic',
  'piercing', 'poison', 'psychic', 'radiant', 'slashing', 'thunder',
]
const PHYSICAL = new Set(['bludgeoning', 'piercing', 'slashing'])
const TYPE_RE = new RegExp(`\\b(${DAMAGE_TYPES.join('|')})\\b`, 'gi')
// "lightning or poison": the creature picks one, which we can't know
const CHOICE_RE = new RegExp(`\\b(${DAMAGE_TYPES.join('|')}),?\\s+or\\s+(${DAMAGE_TYPES.join('|')})\\b`, 'i')

// Conditions we can evaluate against the attack. Anything else is 'unknown'.
// Each returns true when the defense applies to this attack.
const CONDITIONS = {
  nonmagical:     (atk) => !atk.magical,
  notSilvered:    (atk) => !atk.silvered,
  notAdamantine:  (atk) => !atk.adamantine,
  notColdIron:    (atk) => !atk.coldIron,
}

function clauseConditions(text) {
  const t = text.toLowerCase()
  const conds = []
  if (/non[- ]?magic(al)?|mundane/.test(t)) conds.push('nonmagical')
  if (/silver/.test(t)) conds.push('notSilvered')
  if (/adamantine/.test(t)) conds.push('notAdamantine')
  if (/coldiron/.test(t)) conds.push('notColdIron')
  // Strip the type names and the qualifiers we understand; leftover words mean a condition we can't evaluate
  const leftover = t
    .replace(TYPE_RE, ' ')
    .replace(/\b(damage|and|from|by|with|made|of|that|is|are|aren['’]t|not|or|against|weapons?|attacks?|non[- ]?magic(al)?|nonsilver|mundane|silvered|adamantine|coldiron)\b/g, ' ')
    .replace(/[^a-z]+/g, ' ')
    .trim()
  return { conds, unknown: leftover.length > 0 }
}

// Split a defense list into clauses: [{ types, conds, unknown }]
function parseDefenseList(list) {
  if (!list?.length) return []
  // The importer split entries on commas, so rejoin before parsing
  // "cold iron" is a material, not cold damage
  let text = list.join(', ').replace(/cold[- ]iron/gi, 'coldiron')
  const clauses = []
  // Parenthesised parts are separate (usually conditional) clauses
  text = text.replace(/\(([^)]*)\)/g, (_, inner) => { clauses.push(inner); return ' ' })
  clauses.push(...text.split(';'))

  return clauses.map((clause) => {
    const types = [...new Set((clause.match(TYPE_RE) ?? []).map((t) => t.toLowerCase()))]
    if (!types.length) return null
    // "one of the following" / "x or y": a choice we can't resolve automatically
    if (/one of the following/i.test(clause) || CHOICE_RE.test(clause)) {
      return { types, conds: [], unknown: true, choice: true }
    }
    return { types, choice: false, ...clauseConditions(clause) }
  }).filter(Boolean)
}

export function parseDefenses(statblock) {
  return {
    immune:     parseDefenseList(statblock?.DamageImmunities),
    resistant:  parseDefenseList(statblock?.DamageResistances),
    vulnerable: parseDefenseList(statblock?.DamageVulnerabilities),
  }
}

// What the attack text tells us about how its damage counts against defenses
export function attackFlags(text, { spell = false } = {}) {
  const t = (text ?? '').toLowerCase()
  return {
    magical:    spell || /spell attack/.test(t) || /(?<![a-z-])magical/.test(t),
    silvered:   /silvered|silver weapon/.test(t),
    adamantine: /adamantine/.test(t),
    coldIron:   /cold iron/.test(t),
  }
}

// Does any clause in the list apply to this damage type for this attack?
// Returns 'yes' | 'no' | 'unknown' (conditional clause we couldn't evaluate)
function check(clauses, type, atk) {
  let result = 'no'
  for (const c of clauses) {
    if (!c.types.includes(type)) continue
    if (c.choice) { result = 'unknown'; continue }
    // Weapon-style qualifiers only ever apply to physical damage, so other types are unconditional
    if (!PHYSICAL.has(type)) return 'yes'
    if (c.unknown) { result = 'unknown'; continue }
    if (c.conds.every((k) => CONDITIONS[k](atk))) return 'yes'
  }
  return result
}

// Adjust each damage part for the target's defenses.
// parts: [{ amount, damageType }] -> [{ ...part, final, notes: [] }]
export function adjustDamage(parts, defenses, atk) {
  return parts.map((part) => {
    const type = part.damageType?.toLowerCase()
    const notes = []
    let final = part.amount
    if (type && DAMAGE_TYPES.includes(type)) {
      const immune = check(defenses.immune, type, atk)
      if (immune === 'yes') {
        final = 0
        notes.push('immune')
      } else {
        if (immune === 'unknown') notes.push('conditional immunity ignored')
        const resist = check(defenses.resistant, type, atk)
        if (resist === 'yes') { final = Math.floor(final / 2); notes.push('resistant') }
        else if (resist === 'unknown') notes.push('conditional resistance ignored')
        const vuln = check(defenses.vulnerable, type, atk)
        if (vuln === 'yes') { final = final * 2; notes.push('vulnerable') }
        else if (vuln === 'unknown') notes.push('conditional vulnerability ignored')
      }
    }
    return { ...part, final, notes }
  })
}
