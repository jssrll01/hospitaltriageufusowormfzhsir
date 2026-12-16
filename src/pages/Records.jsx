import { useState } from 'react'
import { Check, Flame, Lock, Target, Trash2, Trophy, X, BarChart3, TrendingUp, ClipboardList } from 'lucide-react'
import { useGame } from '../hooks/useGame.jsx'
import { useFmt } from '../hooks/useFmt.js'
import { ACU, COND } from '../data/conditions.js'
import { ACHIEVEMENTS } from '../data/achievements.js'
import { dur } from '../engine/fmt.js'
import Page from '../components/Skeleton.jsx'
import Dropdown from '../components/Dropdown.jsx'
import Modal from '../components/Modal.jsx'
import { BarChart, LineChart } from '../components/Charts.jsx'
import { Bar, Empty, Meter, Segmented, UBadge } from '../components/ui.jsx'

const FILTERS = [
  { value: 'all', label: 'All results' },
  { value: 'treated', label: 'Treated' },
  { value: 'left', label: 'Left without care' },
  { value: 'redirected', label: 'Redirected' }
]
const AFILTER = [{ value: 'all', label: 'All' }, { value: 'on', label: 'Unlocked' }, { value: 'off', label: 'Locked' }]
const RES = { treated: 'Treated', left: 'Left', redirected: 'Redirected' }

function progress(id, s, n) {
  const st = s.stats
  const treated = st.treated
  const staff = Object.values(s.staff).reduce((a, r) => a + r.count, 0)
  const ups = Object.values(s.upgrades).reduce((a, b) => a + b, 0)
  const depts = Object.values(s.depts).filter(Boolean).length
  const P = (cur, tgt) => ({ frac: Math.min(1, cur / tgt), text: n(Math.min(cur, tgt)) + ' / ' + n(tgt) })
  if (id === 'r45') return { frac: Math.min(1, s.rep / 4.5) * Math.min(1, treated / 30), text: 'Rating ' + s.rep.toFixed(1) + ' / 4.5, ' + Math.min(treated, 30) + ' / 30 patients' }
  if (id === 'sat') {
    const avg = treated ? st.sumSat / treated : 0
    return { frac: Math.min(1, treated / 50) * Math.min(1, avg / 0.9), text: Math.round(avg * 100) + '% of 90% satisfaction, ' + Math.min(treated, 50) + ' / 50 patients' }
  }
  const M = {
    t1: [treated, 1], t10: [treated, 10], t50: [treated, 50], t250: [treated, 250], t1000: [treated, 1000], t5000: [treated, 5000],
    e1k: [st.earned, 1e3], e25k: [st.earned, 25e3], e500k: [st.earned, 5e5], e10m: [st.earned, 1e7],
    l5: [s.level, 5], l10: [s.level, 10], l20: [s.level, 20], l30: [s.level, 30],
    x25: [st.exact, 25], x250: [st.exact, 250], c10: [st.byAc[1], 10],
    s8: [staff, 8], s20: [staff, 20], u10: [ups, 10], u60: [ups, 60], d3: [depts, 3], d6: [depts, 6],
    sg1: [st.surges, 1], sg10: [st.surges, 10], st3: [s.streak.count, 3], st7: [s.streak.count, 7]
  }
  const m = M[id]
  return m ? P(m[0], m[1]) : { frac: 0, text: '' }
}

export default function Records() {
  const { state: s, dispatch } = useGame()
  const f = useFmt()
  const [flt, setFlt] = useState('all')
  const [aflt, setAflt] = useState('all')
  const [show, setShow] = useState(20)
  const [ask, setAsk] = useState(false)
  const st = s.stats
  const tr = st.treated
  const avgWait = tr ? st.sumWait / tr : 0
  const avgSat = tr ? st.sumSat / tr : 0
  const assessed = st.exact + st.near + st.wrong
  const ap = (v) => (assessed ? Math.round((v / assessed) * 100) : 0)
  const hist = s.history.filter((h) => flt === 'all' || h.res === flt)
  const fees = s.history.filter((h) => h.res === 'treated').slice(0, 40).reverse().map((h) => Number(h.fee) || 0)
  const done = ACHIEVEMENTS.filter((a) => s.achievements[a.id]).length
  const alist = ACHIEVEMENTS.filter((a) => (aflt === 'all' ? true : aflt === 'on' ? !!s.achievements[a.id] : !s.achievements[a.id]))
  const stat = (label, value) => <div className="st" key={label}><small>{label}</small><b>{value}</b></div>
  return (
    <Page title="Records" sub="Lifetime numbers, goals and history">
      <div className="card">
        <h2><BarChart3 size={18} />Lifetime stats</h2>
        <div className="sg">
          {stat('Patients treated', f.n(tr))}
          {stat('Left without care', f.n(st.lost))}
          {stat('Diverted', f.n(st.diverted))}
          {stat('Redirected', f.n(st.redirected))}
          {stat('Total earned', f.m(st.earned))}
          {stat('Idle income earned', f.m(st.passive))}
          {stat('Average wait', dur(avgWait))}
          {stat('Average satisfaction', Math.round(avgSat * 100) + '%')}
          {stat('Staff hired', f.n(st.hired))}
          {stat('Surges used', f.n(st.surges))}
          {stat('Expedites', f.n(st.expedites))}
          {stat('Hand assessments', f.n(st.manual))}
          {stat('Time open', dur(s.t))}
          {stat('Reputation', s.rep.toFixed(1) + ' / 5')}
        </div>
      </div>

      <div className="card">
        <h2><Target size={18} />Triage accuracy</h2>
        {assessed === 0 ? <small>Assess a few patients to see your accuracy.</small> : (
          <div className="stack" style={{ gap: 12 }}>
            <div><div className="row"><span>Exact match</span><span className="sp" /><b>{ap(st.exact)}%</b><small>({f.n(st.exact)})</small></div><Bar v={st.exact / assessed} /></div>
            <div><div className="row"><span>Close call</span><span className="sp" /><b>{ap(st.near)}%</b><small>({f.n(st.near)})</small></div><Bar v={st.near / assessed} tone="blue" /></div>
            <div><div className="row"><span>Off target</span><span className="sp" /><b>{ap(st.wrong)}%</b><small>({f.n(st.wrong)})</small></div><Bar v={st.wrong / assessed} tone="bad" /></div>
          </div>
        )}
      </div>

      <div className="card">
        <h2><BarChart3 size={18} />Patients treated by urgency</h2>
        {tr === 0 ? <small>Treat patients to fill this chart.</small> : (
          <BarChart label="Patients treated by urgency level" fmt={(v) => f.n(v)} data={[1, 2, 3, 4, 5].map((n) => ({ label: ACU[n].short, value: st.byAc[n], color: 'var(--u' + n + ')' }))} />
        )}
      </div>

      <div className="card">
        <h2><TrendingUp size={18} />Recent earnings</h2>
        {fees.length < 2 ? <small>Fees from your last discharged patients will be charted here.</small> : (
          <>
            <LineChart values={fees} label="Fee per discharged patient, oldest to newest" fmt={(v) => f.m(v)} />
            <small>Fee per discharged patient, last {fees.length} treated.</small>
          </>
        )}
        <div className="sg" style={{ marginTop: 12 }}>
          {stat('Active income', f.m(Math.max(0, st.earned - st.passive)))}
          {stat('Idle income', f.m(st.passive))}
        </div>
      </div>

      <div className="card">
        <h2><Flame size={18} />Daily challenges</h2>
        <div className="chips" style={{ marginBottom: 6 }}>
          <span className="chip ac"><Flame size={14} style={{ marginRight: 4 }} />Day {s.streak.count} streak</span>
          <span className="chip">Resets at local midnight</span>
        </div>
        {s.daily.picks.length === 0 && <small>Challenges will appear shortly.</small>}
        {s.daily.picks.map((pk) => {
          const cur = Math.min(s.daily.progress[pk.key] || 0, pk.target)
          const ok = cur >= pk.target
          const claimed = !!s.daily.claimed[pk.id]
          const tv = pk.key === 'earn' ? f.m(pk.target) : f.n(pk.target)
          const cv = pk.key === 'earn' ? f.m(cur) : f.n(cur)
          return (
            <div className="ach" key={pk.id}>
              <div className="sp">
                <b>{pk.text.replace('{n}', tv)}</b>
                <Bar v={cur / pk.target} tone={ok ? '' : 'blue'} />
                <small>{cv} / {tv}, reward {f.m(pk.reward)}</small>
              </div>
              <button className={'btn sm' + (ok && !claimed ? ' pri' : '')} disabled={!ok || claimed} onClick={() => dispatch({ type: 'CLAIM', id: pk.id })}>
                {claimed ? <><Check size={16} />Claimed</> : ok ? 'Claim' : 'In progress'}
              </button>
            </div>
          )
        })}
      </div>

      <div className="card">
        <h2><Trophy size={18} />Achievements</h2>
        <Meter label="Unlocked" value={done} max={ACHIEVEMENTS.length} />
        <div style={{ margin: '12px 0 4px' }}>
          <Segmented value={aflt} onChange={setAflt} options={AFILTER.map((o) => ({ ...o, count: o.value === 'all' ? ACHIEVEMENTS.length : o.value === 'on' ? done : ACHIEVEMENTS.length - done }))} />
        </div>
        {alist.length === 0 && <small>Nothing here yet.</small>}
        {alist.map((a) => {
          const at = s.achievements[a.id]
          const on = !!at
          const p = progress(a.id, s, f.n)
          return (
            <div className={'ach' + (on ? '' : ' lock')} key={a.id}>
              <div className={'ic' + (on ? '' : ' off')}>{on ? <Trophy size={20} /> : <Lock size={20} />}</div>
              <div className="sp">
                <b>{a.name}</b>
                <small>{a.desc}</small>
                {on ? <small>Unlocked {new Date(at).toLocaleDateString()}</small> : <><Bar v={p.frac} tone="blue" /><small>{p.text}</small></>}
              </div>
              <span className={'chip' + (on ? ' ac' : '')}>+{f.m(a.reward)}</span>
            </div>
          )
        })}
      </div>

      <div className="card">
        <h2><ClipboardList size={18} />Treatment history</h2>
        <div className="row" style={{ marginBottom: 6 }}>
          <div className="sp"><Dropdown value={flt} options={FILTERS} onChange={(v) => { setFlt(v); setShow(20) }} /></div>
          <button className="btn dng sm" disabled={s.history.length === 0} onClick={() => setAsk(true)}><Trash2 size={16} />Clear</button>
        </div>
        <small>Showing the latest {s.history.length} of up to 120 records.</small>
        {hist.length === 0 && <Empty icon={<ClipboardList />} title="No records" text={s.history.length ? 'No records match this filter.' : 'Finished cases will be listed here.'} />}
        {hist.slice(0, show).map((h, i) => {
          const fee = Number(h.fee) || 0
          const okAc = h.ac >= 1 && h.ac <= 5
          return (
            <div className="hist" key={h.at + '-' + i}>
              {h.res === 'treated' ? <Check size={16} color="var(--acd)" /> : <X size={16} color="var(--u1)" />}
              <div className="sp" style={{ minWidth: 0 }}>
                <b>{h.name}</b><br />
                <small>{COND[h.cid] ? COND[h.cid].name : 'Unknown case'} - {new Date(h.at).toLocaleString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</small>
              </div>
              <div style={{ textAlign: 'right' }}>
                <b>{h.res === 'treated' ? '+' + f.m(fee) : RES[h.res] || 'Closed'}</b><br />
                {okAc && <UBadge n={h.ac} />}
              </div>
            </div>
          )
        })}
        {hist.length > show && <button className="btn block" style={{ marginTop: 10 }} onClick={() => setShow(show + 20)}>Show more ({hist.length - show} left)</button>}
      </div>

      {ask && (
        <Modal title="Clear history?" onClose={() => setAsk(false)} actions={<>
          <button className="btn block" onClick={() => setAsk(false)}>Cancel</button>
          <button className="btn pri block" onClick={() => { dispatch({ type: 'CLEAR_HISTORY' }); setAsk(false); setShow(20) }}>Clear history</button>
        </>}>
          <p>This removes the list of past cases. Your lifetime stats, funds and achievements are not affected.</p>
        </Modal>
      )}
    </Page>
  )
}
