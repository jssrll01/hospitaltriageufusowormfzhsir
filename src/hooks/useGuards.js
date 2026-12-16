import { useEffect } from 'react'
export function useGuards() {
  useEffect(() => {
    const isField = (t) => t && t.closest && t.closest('input,textarea,[contenteditable="true"]')
    const stop = (e) => e.preventDefault()
    const sel = (e) => { if (!isField(e.target)) e.preventDefault() }
    const touch = (e) => { if (e.touches && e.touches.length > 1) e.preventDefault() }
    const wheel = (e) => { if (e.ctrlKey) e.preventDefault() }
    const key = (e) => {
      const k = (e.key || '').toLowerCase()
      const mod = e.ctrlKey || e.metaKey
      if (e.key === 'F12') return e.preventDefault()
      if (mod && e.shiftKey && ['i', 'j', 'c', 'k'].includes(k)) return e.preventDefault()
      if (mod && e.altKey && ['i', 'j', 'u'].includes(k)) return e.preventDefault()
      if (mod && k === 'u') return e.preventDefault()
      if (mod && ['+', '-', '=', '0'].includes(k)) return e.preventDefault()
    }
    document.addEventListener('contextmenu', stop)
    document.addEventListener('selectstart', sel)
    document.addEventListener('dragstart', stop)
    document.addEventListener('gesturestart', stop)
    document.addEventListener('gesturechange', stop)
    document.addEventListener('touchmove', touch, { passive: false })
    document.addEventListener('wheel', wheel, { passive: false })
    document.addEventListener('keydown', key)
    return () => {
      document.removeEventListener('contextmenu', stop)
      document.removeEventListener('selectstart', sel)
      document.removeEventListener('dragstart', stop)
      document.removeEventListener('gesturestart', stop)
      document.removeEventListener('gesturechange', stop)
      document.removeEventListener('touchmove', touch)
      document.removeEventListener('wheel', wheel)
      document.removeEventListener('keydown', key)
    }
  }, [])
}
