import { useMemo, useState } from 'react'
import { ClipboardList, Search, Stethoscope } from 'lucide-react'
import { useGame } from '../hooks/useGame.jsx'
import { useFmt } from '../hooks/useFmt.js'
import { COND, ACU } from '../data/conditions.js'
import Page from '../components/Skeleton.jsx'
import Dropdown from '../components/Dropdown.jsx'
import PatientCard from '../components/PatientCard.jsx'
import { Empty, Segmented } from '../components/ui.jsx'
const SORTS = [{ value: 'urgency', label: 'Sort: Urgency' }, { value: 'arrival', label: 'Sort: Arrival' }, { value: 'patience', label: 'Sort: Patience' }, { value: 'fee', label: 'Sort: Fee' }]
const LEVELS = [{ value: 0, label: 'All urgency' }, { value: -1, label: 'Unassessed' }, ...[1, 2, 3, 4, 5].map((n) => ({ value: n, label: n + ' ' + ACU[n].short }))]
const CMP = {
  urgency: (a, b) => (a.tri == null ? 0 : a.tri) - (b.tri == null ? 0 : b.tri) || a.pat / a.pmax - b.pat / b.pmax,
  arrival: (a, b) => a.id - b.id,
  patience: (a, b) => a.pat / a.pmax - b.pat / b.pmax,
  fee: (a, b) => COND[b.cid].fee - COND[a.cid].fee
}
export default function Triage() {
  const { state: s, dispatch, d } = useGame()
  const f = useFmt()
  const [tab, setTab] = useState('wait')
  const [q, setQ] = useState('')
  const [lv, setLv] = useState(0)
  const wait = s.patients.filter((p) => p.st === 'wait')
  const care = s.patients.filter((p) => p.st !== 'wait')
  const list = useMemo(() => {
    const ql = q.trim().toLowerCase()
    return (tab === 'wait' ? wait : care)
      .filter((p) => (lv === 0 ? true : lv === -1 ? p.tri == null : p.tri === lv))
      .filter((p) => !ql || p.name.toLowerCase().includes(ql) || String(p.id).includes(ql) || (p.tri != null && COND[p.cid].name.toLowerCase().includes(ql)))
      .sort(CMP[s.settings.sort] || CMP.urgency)
  }, [s.patients, tab, q, lv, s.settings.sort])
  const free = d.bedsUsed < d.beds && d.docUsed < d.docSlots
  const ready = wait.some((p) => p.tri != null)
  return (
    <Page title="Triage" sub={d.bedsUsed + ' of ' + d.beds + ' beds in use, ' + d.docUsed + ' of ' + d.docSlots + ' physicians busy'}>
      <Segmented value={tab} onChange={setTab} options={[{ value: 'wait', label: 'Waiting', count: wait.length }, { value: 'care', label: 'In care', count: care.length }]} />
      <div className="search"><Search size={18} /><input className="field" placeholder="Search name, ID or condition" value={q} onChange={(e) => setQ(e.target.value)} /></div>
      <div className="grid2">
        <Dropdown value={s.settings.sort} options={SORTS} onChange={(v) => dispatch({ type: 'SET', key: 'sort', value: v })} />
        <Dropdown value={lv} options={LEVELS} onChange={setLv} />
      </div>
      {tab === 'wait' && <button className="btn pri block" disabled={!ready || !free} onClick={() => dispatch({ type: 'TREAT_NEXT' })}><Stethoscope size={18} />Treat next patient</button>}
      {list.length === 0 && <Empty icon={<ClipboardList />} title={tab === 'wait' ? 'No patients waiting' : 'No patients in care'} text={tab === 'wait' ? 'New arrivals will appear here as they come in.' : 'Start treatment from the Waiting tab.'} />}
      {list.map((p) => <PatientCard key={p.id} p={p} d={d} f={f} gs={s.settings.speed} showVitals={s.settings.showVitals} funds={s.funds} dispatch={dispatch} />)}
    </Page>
  )
}
