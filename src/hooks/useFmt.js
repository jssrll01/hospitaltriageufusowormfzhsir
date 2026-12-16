import { useMemo } from 'react'
import { useGame } from './useGame.jsx'
import { num } from '../engine/fmt.js'
export function useFmt() {
  const { state } = useGame()
  const c = state.settings.currency
  const compact = state.settings.numFmt === 'compact'
  return useMemo(() => ({
    cur: c, compact,
    n: (v) => num(v, compact),
    m: (v) => c + num(v, compact),
    r: (v) => c + (Math.abs(v) < 100 ? v.toFixed(1) : num(v, compact)) + '/s'
  }), [c, compact])
}
