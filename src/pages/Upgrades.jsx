import { useState } from 'react'
import { Check, Lock, Plus, Target } from 'lucide-react'
import { useGame } from '../hooks/useGame.jsx'
import { useFmt } from '../hooks/useFmt.js'
import { DEPTS } from '../data/conditions.js'
import { UPGRADES } from '../data/upgrades.js'
import { geoCost, affordable } from '../engine/econ.js'
import Page from '../components/Skeleton.jsx'
import Dropdown from '../components/Dropdown.jsx'
import { Ico } from '../components/icons.jsx'
import { Bar, Segmented } from '../components/ui.jsx'

const QTY = [{ value: 1, label: 'x1' }, { value: 5, label: 'x5' }, { value: 10, label: 'x10' }, { value: 'max', label: 'Max' }]

export default function Upgrades() {
  const { state: s, dispatch } = useGame()
  const f = useFmt()
  const [qty, setQty] = useState(1)
  const opts = [{ value: 'any', label: 'Any department' }, ...DEPTS.filter((x) => s.depts[x.id]).map((x) => ({ value: x.id, label: x.name }))]
  const focus = opts.some((o) => o.value === s.settings.focus) ? s.settings.focus : 'any'
  return (
    <Page title="Upgrades" sub="Open departments and improve your equipment">
      <div className="card">
        <h2><Target size={18} />Arrival focus</h2>
        <p><small>Choose a department to make its cases about three times as likely to arrive.</small></p>
        <div style={{ marginTop: 10 }}>
          <Dropdown value={focus} options={opts} label="Any department" onChange={(v) => dispatch({ type: 'SET', key: 'focus', value: v })} />
        </div>
      </div>

      <span className="lbl">Departments</span>
      {DEPTS.map((x) => {
        const on = !!s.depts[x.id]
        const lvOk = s.level >= x.lvl
        const cashOk = s.funds >= x.cost
        return (
          <div className="card" key={x.id}>
            <div className="row">
              <div className={'ic' + (on ? '' : ' off')}><Ico n={x.id} size={20} /></div>
              <div className="sp"><b>{x.name}</b><br /><small>{x.blurb}</small></div>
              {on && <span className="chip ac">Open</span>}
            </div>
            <div className="chips" style={{ margin: '10px 0' }}>
              <span className="chip">Fees x{x.mult.toFixed(2)}</span>
              {!on && <span className={'chip' + (lvOk ? ' ac' : '')}>Level {x.lvl} {lvOk ? 'reached' : 'needed'}</span>}
              {!on && <span className={'chip' + (cashOk ? ' ac' : '')}>Cost {f.m(x.cost)}</span>}
            </div>
            {!on && (
              <button className="btn pri block" disabled={!lvOk || !cashOk} onClick={() => dispatch({ type: 'DEPT_UNLOCK', id: x.id })}>
                {lvOk ? <>Unlock for {f.m(x.cost)}</> : <><Lock size={16} />Reach level {x.lvl}</>}
              </button>
            )}
          </div>
        )
      })}

      <span className="lbl">Equipment</span>
      <div className="card">
        <span className="lbl">Buy quantity</span>
        <div style={{ marginTop: 6 }}><Segmented value={qty} options={QTY} onChange={setQty} /></div>
      </div>
      {UPGRADES.map((u) => {
        const owned = s.upgrades[u.id] || 0
        const left = u.max - owned
        const maxed = left <= 0
        const want = qty === 'max' ? left : Math.min(qty, left)
        const k = maxed ? 0 : affordable(s.funds, u.base, u.g, owned, want)
        const shown = k > 0 ? k : Math.min(1, want)
        const cost = geoCost(u.base, u.g, owned, shown)
        return (
          <div className="card" key={u.id}>
            <div className="row">
              <div className={'ic' + (owned > 0 ? '' : ' off')}><Ico n={u.id} size={20} /></div>
              <div className="sp"><b>{u.name}</b><br /><small>{u.desc}</small></div>
              <span className={'chip' + (maxed ? ' ac' : '')}>Lv {owned} / {u.max}</span>
            </div>
            <div style={{ margin: '10px 0 6px' }}><Bar v={owned / u.max} tone="blue" /></div>
            <p className="eff">Now: {u.eff(owned)}</p>
            {!maxed && <small>{k > 0 ? 'After: ' + u.eff(owned + k) : 'Next level: ' + u.eff(owned + 1)}</small>}
            <div style={{ marginTop: 12 }}>
              {maxed ? (
                <div className="chip ac"><Check size={14} style={{ marginRight: 4 }} />Maxed</div>
              ) : (
                <>
                  <button className="btn pri block" disabled={k <= 0} onClick={() => dispatch({ type: 'UPGRADE', id: u.id, qty })}>
                    <Plus size={16} />Upgrade {shown > 1 ? 'x' + shown : ''}
                  </button>
                  <small className="cost">{(k > 0 && k < want ? 'Can afford ' + k + ' of ' + want + '. ' : '') + 'Cost ' + f.m(cost)}</small>
                </>
              )}
            </div>
          </div>
        )
      })}
    </Page>
  )
}
