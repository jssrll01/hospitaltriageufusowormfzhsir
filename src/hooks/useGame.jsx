import { createContext, useContext, useEffect, useMemo, useReducer, useRef } from 'react'
import { reducer, derive, boot } from '../engine/game.js'
import { loadGame, saveGame } from '../engine/save.js'

const Ctx = createContext(null)
export const useGame = () => useContext(Ctx)

function bootGame() {
  const r = loadGame()
  return boot(r.state, r.fresh, r.recovered)
}

function applySettings(s) {
  const r = document.documentElement
  const mq = window.matchMedia('(prefers-color-scheme: dark)')
  const rm = window.matchMedia('(prefers-reduced-motion: reduce)')
  const run = () => {
    const dark = s.theme === 'dark' || (s.theme === 'system' && mq.matches)
    r.dataset.theme = dark ? 'dark' : 'light'
    r.dataset.text = s.textSize
    r.dataset.density = s.density
    r.dataset.corners = s.corners
    r.dataset.motion = rm.matches ? (s.motion === 'reduced' ? 'reduced' : 'off') : s.motion
    const meta = document.querySelector('meta[name=theme-color]')
    if (meta) meta.setAttribute('content', dark ? '#23272E' : '#F3F6FA')
  }
  run()
  mq.addEventListener('change', run)
  rm.addEventListener('change', run)
  return () => { mq.removeEventListener('change', run); rm.removeEventListener('change', run) }
}

export function GameProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, null, bootGame)
  const ref = useRef(state)
  ref.current = state
  useEffect(() => {
    let last = performance.now()
    const id = setInterval(() => {
      const now = performance.now()
      const dt = (now - last) / 1000
      last = now
      dispatch(dt > 8 ? { type: 'OFFLINE', sec: dt } : { type: 'TICK', dt })
    }, 250)
    return () => clearInterval(id)
  }, [])
  useEffect(() => {
    const save = () => saveGame(ref.current)
    const id = setInterval(save, 4000)
    const vis = () => { if (document.visibilityState === 'hidden') save() }
    document.addEventListener('visibilitychange', vis)
    window.addEventListener('pagehide', save)
    return () => { clearInterval(id); document.removeEventListener('visibilitychange', vis); window.removeEventListener('pagehide', save) }
  }, [])
  useEffect(() => applySettings(state.settings), [state.settings])
  const d = useMemo(() => derive(state), [state])
  const value = useMemo(() => ({ state, dispatch, d }), [state, d])
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}
