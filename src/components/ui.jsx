import { Star } from 'lucide-react'
import { ACU } from '../data/conditions.js'
export function Segmented({ value, options, onChange }) {
  return <div className="seg" role="tablist">{options.map((o) => <button key={String(o.value)} role="tab" aria-selected={value === o.value} className={value === o.value ? 'on' : ''} onClick={() => onChange(o.value)}>{o.label}{o.count != null && <em>{o.count}</em>}</button>)}</div>
}
export function Toggle({ on, onChange, disabled, label }) {
  return <button type="button" role="switch" aria-checked={on} aria-label={label} disabled={disabled} className={'tg' + (on ? ' on' : '')} onClick={() => onChange(!on)}><i /></button>
}
export function ToggleRow({ title, hint, on, onChange, disabled }) {
  return <div className="trow"><div><b>{title}</b>{hint && <small>{hint}</small>}</div><Toggle on={on} onChange={onChange} disabled={disabled} label={title} /></div>
}
export function Bar({ v, tone = '', active }) {
  return <div className={'bar ' + tone + (active ? ' act' : '')}><i style={{ width: Math.round(Math.min(1, Math.max(0, v)) * 100) + '%' }} /></div>
}
export function Meter({ label, value, max }) {
  return <div className="meter"><div><span>{label}</span><b>{value} / {max}</b></div><Bar v={max ? value / max : 0} /></div>
}
export function Stars({ value, size = 16 }) {
  return <span className="stars">{[0, 1, 2, 3, 4].map((i) => <Star key={i} size={size} fill={value >= i + 0.75 ? 'currentColor' : 'none'} />)}</span>
}
export function Empty({ icon, title, text }) {
  return <div className="empty">{icon}<b>{title}</b><p>{text}</p></div>
}
export function UBadge({ n }) {
  return <span className={'ub u' + n}><i />{ACU[n].short}</span>
}
export function Tile({ icon, label, children, sub }) {
  return <div className="tile"><div className="tile-h">{icon}<span>{label}</span></div><div className="tile-v num">{children}</div>{sub && <small>{sub}</small>}</div>
}
