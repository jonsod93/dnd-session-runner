import { createContext, useContext } from 'react'

// Combat-wide advantage mode for d20 rolls: 'advantage' | 'normal' | 'disadvantage'
export const RollModeContext = createContext('normal')

export function useRollMode() {
  return useContext(RollModeContext)
}
