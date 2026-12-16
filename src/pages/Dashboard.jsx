import { BedDouble, Check, ClipboardList, Coins, Flame, Play, Star, Zap, ArrowRight, X } from 'lucide-react'
import { useGame } from '../hooks/useGame.jsx'
import { useFmt } from '../hooks/useFmt.js'
import { dur } from '../engine/fmt.js'
import { COND } from '../data/conditions.js'
import Page from '../components/Skeleton.jsx'
import Counter from '../components/Counter.jsx'
import { Bar, Meter, Stars, Tile, ToggleRow } from '../components/ui.jsx'
import { Disclaimer } from '../components/Overlays.jsx'
export default function Dashboard({ go, has }) {
  const { state: s, dispatch, d } = useGame()
  const f = useFmt()
  const waiting = s.patients.filter((p) => p.st === 'wait')
  const need = waiting.filter((p) => p.tri == null).length
  const ready = s.surge <= 0 && s.surgeCd <= 0
  const done = s.daily.picks.filter((x) => s.daily.progress[x.key] >= x.target).length
  const set = (key, value) => dispatch({ type: 'SET', key, value })
  return (
    <Page title="Dashboard" sub={'Director ' + s.settings.director}>
      <div className="grid2">
        <Tile icon={<Coins size={16} />} label="Income per second"><Counter value={d.passive} format={f.r} /></Tile>
        <Tile icon={<BedDouble size={16} />} label="Beds in use">{d.bedsUsed} / {d.beds}</Tile>
        <Tile icon={<ClipboardList size={16} />} label="Waiting">{waiting.length} / {d.queueCap}</Tile>
        <Tile icon={<Star size={16} />} label="Reputation"><Stars value={s.rep} /><small>{s.rep.toFixed(1)}</small></Tile>
      </div>
      {need > 0 && (
        <div className="card row">
          <div className="sp"><b>{need} patient{need > 1 ? 's' : ''} need assessment</b><br /><small>Assign a priority so treatment can begin.</small></div>
          <button className="btn pri sm" onClick={() => go('triage')}>Open triage <ArrowRight size={16} /></button>
        </div>
      )}
      <div className="card">
        <h2><Zap size={18} />Surge Protocol</h2>
        <p><small>Draws more patients and raises fees by 50% for a short time.</small></p>
        <div style={{ margin: '10px 0' }}><Bar v={s.surge > 0 ? s.surge / d.surgeDur : s.surgeCd > 0 ? 1 - s.surgeCd / d.surgeCdMax : 1} tone={s.surge > 0 ? '' : 'blue'} active={s.surge > 0} /></div>
        <div className="row">
          <small>{s.surge > 0 ? 'Active for ' + dur(s.surge) : s.surgeCd > 0 ? 'Cooldown ' + dur(s.surgeCd) : 'Ready'}</small><span className="sp" />
          <button className="btn pri sm" disabled={!ready} onClick={() => dispatch({ type: 'SURGE' })}><Play size={16} />Activate</button>
        </div>
      </div>
      <div className="card">
        <h2><Play size={18} />Operations</h2>
        <ToggleRow title="Auto triage" hint={d.triageRate > 0 ? 'Nurses assess arrivals at ' + Math.round(d.triageAcc * 100) + '% accuracy' : 'Hire a triage nurse to use this'} on={s.settings.autoTriage} onChange={(v) => set('autoTriage', v)} />
        <ToggleRow title="Auto treat" hint="Start the highest priority patient when a bed and physician are free" on={s.settings.autoTreat} onChange={(v) => set('autoTreat', v)} />
        <div className="row" style={{ marginTop: 10 }}>
          <button className="btn sm" onClick={() => dispatch({ type: 'TREAT_NEXT' })}>Treat next patient</button>
        </div>
      </div>
      <div className="card">
        <h2><BedDouble size={18} />Capacity</h2>
        <Meter label="Beds" value={d.bedsUsed} max={d.beds} />
        <Meter label="Physicians busy" value={d.docUsed} max={d.docSlots} />
        <Meter label="Waiting room" value={waiting.length} max={d.queueCap} />
        <Meter label="Staff employed" value={d.staffUsed} max={d.staffCap} />
      </div>
      <div className="card row wrap">
        <span className="chip ac"><Flame size={14} style={{ marginRight: 4 }} />Day {s.streak.count} streak</span>
        <span className="chip">Challenges {done} of {s.daily.picks.length}</span><span className="sp" />
        {has('records') && <button className="btn sm" onClick={() => go('records')}>View records</button>}
      </div>
      <div className="card">
        <h2><Check size={18} />Recent patients</h2>
        {s.history.length === 0 && <small>Discharged patients will appear here.</small>}
        {s.history.slice(0, 5).map((h, i) => (
          <div className="hist" key={h.at + '-' + i}>
            {h.res === 'treated' ? <Check size={16} color="var(--acd)" /> : <X size={16} color="var(--u1)" />}
            <span className="sp"><b>{h.name}</b><br /><small>{COND[h.cid] ? COND[h.cid].name : ''}</small></span>
            <b>{h.res === 'treated' ? '+' + f.m(h.fee) : h.res === 'left' ? 'Left' : 'Redirected'}</b>
          </div>
        ))}
      </div>
      <Disclaimer />
    </Page>
  )
}
