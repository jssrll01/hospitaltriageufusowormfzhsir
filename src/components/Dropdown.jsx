import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Check, ChevronDown } from 'lucide-react'
export default function Dropdown({ value, options, onChange, label, icon, className = '', disabled }) {
  const [open, setOpen] = useState(false)
  const [pos, setPos] = useState(null)
  const btn = useRef(null)
  const place = useCallback(() => {
    if (!btn.current) return
    const r = btn.current.getBoundingClientRect()
    const vh = window.innerHeight
    const vw = window.innerWidth
    const menuH = Math.min(280, options.length * 44 + 12)
    const below = vh - r.bottom
    const up = below < menuH + 12 && r.top > below
    const width = Math.max(r.width, 180)
    setPos({ left: Math.max(8, Math.min(r.left, vw - width - 8)), width, top: up ? undefined : r.bottom + 6, bottom: up ? vh - r.top + 6 : undefined, maxH: Math.max(120, Math.min(280, (up ? r.top : below) - 16)) })
  }, [options.length])
  useLayoutEffect(() => { if (open) place() }, [open, place])
  useEffect(() => {
    if (!open) return
    const close = (e) => {
      if (btn.current && btn.current.contains(e.target)) return
      if (e.target.closest && e.target.closest('.dd-menu')) return
      setOpen(false)
    }
    const rp = () => place()
    const esc = (e) => { if (e.key === 'Escape') setOpen(false) }
    document.addEventListener('pointerdown', close)
    window.addEventListener('resize', rp)
    window.addEventListener('scroll', rp, true)
    document.addEventListener('keydown', esc)
    return () => {
      document.removeEventListener('pointerdown', close)
      window.removeEventListener('resize', rp)
      window.removeEventListener('scroll', rp, true)
      document.removeEventListener('keydown', esc)
    }
  }, [open, place])
  const cur = options.find((o) => o.value === value)
  return (
    <>
      <button type="button" ref={btn} className={'dd-btn ' + className} disabled={disabled} aria-haspopup="listbox" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        {icon}
        <span className="dd-label">{cur ? cur.label : label}</span>
        <ChevronDown size={16} className={'dd-chev' + (open ? ' open' : '')} />
      </button>
      {open && pos && createPortal(
        <div className="dd-menu" role="listbox" style={{ position: 'fixed', left: pos.left, width: pos.width, top: pos.top, bottom: pos.bottom, maxHeight: pos.maxH }}>
          {options.map((o) => (
            <button key={String(o.value)} type="button" role="option" aria-selected={o.value === value} className={'dd-opt' + (o.value === value ? ' sel' : '')} onClick={() => { onChange(o.value); setOpen(false) }}>
              <span>{o.label}</span>{o.value === value && <Check size={16} />}
            </button>
          ))}
        </div>, document.body)}
    </>
  )
}
