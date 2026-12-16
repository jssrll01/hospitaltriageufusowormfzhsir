import { useEffect, useRef } from 'react'
import { AlertTriangle, Check, Info, Siren, TrendingUp, Trophy } from 'lucide-react'
import { useGame } from '../hooks/useGame.jsx'
import { beep } from '../engine/sfx.js'
const KIND = { arrival: Siren, success: Check, danger: AlertTriangle, warn: AlertTriangle, info: Info, level: TrendingUp, ach: Trophy }
export default function Toasts() {
  const { state, dispatch } = useGame()
  const { notes, settings } = state
  const seen = useRef(0)
  useEffect(() => {
    if (notes.length && notes[notes.length - 1].id < seen.current) seen.current = 0
    const fresh = notes.filter((x) => x.id > seen.current)
    if (!fresh.length) return
    seen.current = Math.max(...fresh.map((x) => x.id))
    const last = fresh[fresh.length - 1]
    if (settings.sound) beep(last.kind)
    if (settings.vibrate && navigator.vibrate && (last.kind === 'danger' || last.kind === 'arrival')) { try { navigator.vibrate(30) } catch (e) {} }
  }, [notes])
  return (
    <div className={'toasts ' + settings.toastPos} aria-live="polite">
      {notes.map((x) => {
        const I = KIND[x.kind] || Info
        return <button key={x.id} className={'toast ' + x.kind} onClick={() => dispatch({ type: 'NOTE_DISMISS', id: x.id })}><I size={18} /><span>{x.text}</span></button>
      })}
    </div>
  )
}
