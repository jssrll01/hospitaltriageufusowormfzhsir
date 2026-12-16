import { useEffect } from 'react'
import { createPortal } from 'react-dom'
import { X } from 'lucide-react'
export default function Modal({ title, onClose, children, actions }) {
  useEffect(() => {
    if (!onClose) return
    const k = (e) => { if (e.key === 'Escape') onClose() }
    document.addEventListener('keydown', k)
    return () => document.removeEventListener('keydown', k)
  }, [onClose])
  return createPortal(
    <div className="ov" onPointerDown={(e) => { if (e.target === e.currentTarget && onClose) onClose() }}>
      <div className="modal" role="dialog" aria-modal="true" aria-label={title}>
        <div className="modal-h"><h2>{title}</h2>{onClose && <button className="icon-btn" onClick={onClose} aria-label="Close"><X size={18} /></button>}</div>
        <div className="modal-b">{children}</div>
        {actions && <div className="modal-f">{actions}</div>}
      </div>
    </div>, document.body)
}
