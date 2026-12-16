import { useState } from 'react'
import { ArrowUp, Plus, Users } from 'lucide-react'
import { useGame } from '../hooks/useGame.jsx'
import { useFmt } from '../hooks/useFmt.js'
import { STAFF, STAFF_MAX, staffLevelCost } from '../data/staff.js'
import { geoCost, affordable } from '../engine/econ.js'
import Page from '../components/Skeleton.jsx'
import { Ico } from '../components/icons.jsx'
import { Bar, Meter, Segmented } from '../components/ui.jsx'

const QTY = [{ value: 1, label: 'x1' }, { value: 5, label: 'x5' }, { value: 10, label: 'x10' }, { value: 'max', label: 'Max' }]
const pc = (v) => Math.round(v * 1000) / 10 + '%'
const NONE = {
  doctor: 'No physicians yet. Nobody can treat patients.',
  nurse: 'No triage nurses yet. Arrivals must be assessed by hand.',
  paramedic: 'No paramedics yet. Arrival rate is at its base level.',
  tech: 'No technicians yet. Treatment runs at base speed.',
  admin: 'No administrators yet. Fees are at their base level.'
}

function effect(r, c, l, d) {
  if (c < 1) return NONE[r.id]
  const lv = l - 1
  switch (r.id) {
    case 'doctor': return c + (c === 1 ? ' physician treats' : ' physicians treat') + ' at once, +' + pc(0.12 * lv) + ' treatment speed'
    case 'nurse': return 'Assesses ' + (c * (0.35 + 0.05 * lv)).toFixed(2) + ' patients/s at ' + pc(d.triageAcc) + ' accuracy, +' + pc(0.03 * c * (1 + 0.1 * lv)) + ' patience'
    case 'paramedic': return '+' + pc(0.04 * c * (1 + 0.1 * lv)) + ' patient arrival rate'
    case 'tech': return '+' + pc(0.04 * c * (1 + 0.15 * lv)) + ' treatment speed'
    default: return '+' + pc(0.04 * c * (1 + 0.1 * lv)) + ' billing fees'
  }
}

export default function Staff({ go }) {
  const { state: s, dispatch, d } = useGame()
  const f = useFmt()
  const [qty, setQty] = useState(1)
  const room = Math.max(0, d.staffCap - d.staffUsed)
  const full = room <= 0
  const gen = s.upgrades.generator || 0
  return (
    <Page title="Team" sub={d.staffUsed + ' of ' + d.staffCap + ' staff employed'}>
      <div className="card">
        <h2><Users size={18} />Staff capacity</h2>
        <Meter label="Employed" value={d.staffUsed} max={d.staffCap} />
        <div style={{ marginTop: 14 }}><span className="lbl">Hire quantity</span></div>
        <div style={{ marginTop: 6 }}><Segmented value={qty} options={QTY} onChange={setQty} /></div>
        <small style={{ display: 'block', marginTop: 10 }}>Capacity grows with hospital level and the Staff Lounge upgrade.</small>
        {full && (
          <div className="row" style={{ marginTop: 10 }}>
            <small className="sp">Capacity is full. Raise it to hire more.</small>
            <button className="btn sm" onClick={() => go('upgrades')}>Open upgrades</button>
          </div>
        )}
      </div>
      {STAFF.map((r) => {
        const st = s.staff[r.id]
        const c = st.count
        const l = st.level
        const want = qty === 'max' ? room : Math.min(qty, room)
        const k = affordable(s.funds, r.base, r.g, c, want)
        const shown = k > 0 ? k : Math.min(1, want)
        const hireCost = geoCost(r.base, r.g, c, shown)
        const lvCost = staffLevelCost(r, l)
        const maxed = l >= STAFF_MAX
        const canTrain = c > 0 && !maxed && s.funds >= lvCost
        const idle = c * r.passive * (1 + 0.25 * (l - 1)) * (1 + 0.15 * gen) * (1 + 0.01 * s.level)
        return (
          <div className="card" key={r.id}>
            <div className="row">
              <div className={'ic' + (c > 0 ? '' : ' off')}><Ico n={r.id} size={20} /></div>
              <div className="sp"><b>{r.name}</b><br /><small>{r.blurb}</small></div>
            </div>
            <div className="chips" style={{ margin: '10px 0' }}>
              <span className={'chip' + (c > 0 ? ' ac' : '')}>Employed {c}</span>
              <span className="chip">Level {l} / {STAFF_MAX}</span>
              {c > 0 && <span className="chip">Idle income {f.r(idle)}</span>}
            </div>
            <p className="eff">{effect(r, c, l, d)}</p>
            <div style={{ margin: '10px 0 12px' }}><Bar v={l / STAFF_MAX} tone="blue" /></div>
            <div className="grid2">
              <div>
                <button className="btn pri block" disabled={k <= 0} onClick={() => dispatch({ type: 'HIRE', role: r.id, qty })}>
                  <Plus size={16} />{full ? 'Capacity full' : 'Hire ' + shown}
                </button>
                <small className="cost">{full ? 'No free slots' : (k > 0 && k < want ? 'Can afford ' + k + ' of ' + want + '. ' : '') + 'Cost ' + f.m(hireCost)}</small>
              </div>
              <div>
                <button className="btn block" disabled={!canTrain} onClick={() => dispatch({ type: 'STAFF_LEVEL', role: r.id })}>
                  <ArrowUp size={16} />{maxed ? 'Max level' : c < 1 ? 'Hire first' : 'Train to ' + (l + 1)}
                </button>
                <small className="cost">{maxed ? 'Fully trained' : 'Cost ' + f.m(lvCost)}</small>
              </div>
            </div>
          </div>
        )
      })}
    </Page>
  )
}
