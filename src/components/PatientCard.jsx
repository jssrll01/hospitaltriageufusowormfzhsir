import { ArrowRight, Timer, Zap } from 'lucide-react'
import { ACU, COND, DEPT } from '../data/conditions.js'
import { dur } from '../engine/fmt.js'
import { Bar, UBadge } from './ui.jsx'
const clamp = (v, a, b) => Math.min(b, Math.max(a, v))
const ACC = { exact: 'Exact match', near: 'Close call', wrong: 'Off target' }
export default function PatientCard({ p, d, f, gs, showVitals, funds, dispatch }) {
  const c = COND[p.cid]
  const dep = DEPT[c.dept]
  const frac = clamp(p.pat / p.pmax, 0, 1)
  const tone = frac > 0.5 ? '' : frac > 0.25 ? 'warn' : 'bad'
  const ini = p.name.split(' ').map((x) => x[0]).join('')
  const v = p.vit
  const free = d.bedsUsed < d.beds && d.docUsed < d.docSlots
  const exp = Math.round(c.fee * 0.35)
  let body = null
  if (p.st === 'wait') {
    body = (
      <>
        <div>
          <div className="row"><span className="lbl">Patience</span><span className="sp" /><small>{dur(p.pat)} left</small></div>
          <Bar v={frac} tone={tone} />
        </div>
        {p.tri == null ? (
          <>
            <span className="lbl">Assign priority</span>
            <div className="tri">
              {[1, 2, 3, 4, 5].map((n) => (
                <button key={n} className={'u' + n} onClick={() => dispatch({ type: 'TRIAGE', id: p.id, level: n })}><b>{n}</b><span>{ACU[n].short}</span></button>
              ))}
            </div>
            <div className="row"><span className="sp" /><button className="btn ghost sm" onClick={() => dispatch({ type: 'REDIRECT', id: p.id })}>Redirect patient</button></div>
          </>
        ) : (
          <div className="row wrap">
            <span className={'chip ' + (p.acc === 'wrong' ? '' : 'ac')}>{ACC[p.acc]}</span>
            <small>Est. fee {f.m(c.fee * dep.mult * d.feeMult)}</small>
            <span className="sp" />
            <button className="btn ghost sm" onClick={() => dispatch({ type: 'REDIRECT', id: p.id })}>Redirect</button>
            <button className="btn pri sm" disabled={!free} onClick={() => dispatch({ type: 'START', id: p.id })}><ArrowRight size={16} />Start treatment</button>
          </div>
        )}
      </>
    )
  } else {
    const treating = p.st === 'treat'
    const prog = treating ? p.prog / p.need : p.rec / p.recNeed
    const left = treating ? (p.need - p.prog) / (d.speed * gs) : (p.recNeed - p.rec) / (d.recoveryMult * gs)
    body = (
      <>
        <div>
          <div className="row"><span className="lbl">{treating ? 'Treating' : 'Recovering'}</span><span className="sp" /><small><Timer size={12} style={{ verticalAlign: '-2px' }} /> {dur(left)}</small></div>
          <Bar v={prog} tone={treating ? '' : 'blue'} active />
        </div>
        {treating && <div className="row"><span className="chip">Satisfaction {Math.round(p.sat * 100)}%</span><span className="sp" /><button className="btn sm" disabled={funds < exp} onClick={() => dispatch({ type: 'EXPEDITE', id: p.id })}><Zap size={16} />Expedite {f.m(exp)}</button></div>}
      </>
    )
  }
  return (
    <article className={'pt ' + (p.tri ? 'u' + p.tri : 'u0')}>
      <div className="pt-top">
        <div className="av">{ini}</div>
        <div className="pt-id"><h3>{p.name}</h3><small>{p.age} y, {p.sex} - #{String(p.id).padStart(4, '0')}</small></div>
        {p.tri ? <UBadge n={p.tri} /> : <span className="ub u0"><i />Unassessed</span>}
      </div>
      {p.tri != null && <p className="pt-c"><b>{c.name}</b> - {dep.name}</p>}
      <div className="chips">{c.sym.map((x) => <span key={x} className="chip">{x}</span>)}</div>
      {showVitals && (
        <div className="vits">
          <div className="vit"><span>HR</span><b>{v.hr}</b><i>bpm</i></div>
          <div className="vit"><span>BP</span><b>{v.sys}/{Math.round(v.sys * 0.62)}</b><i>mmHg</i></div>
          <div className="vit"><span>SpO2</span><b>{v.spo2}</b><i>%</i></div>
          <div className="vit"><span>Temp</span><b>{v.temp.toFixed(1)}</b><i>C</i></div>
        </div>
      )}
      {body}
    </article>
  )
}
