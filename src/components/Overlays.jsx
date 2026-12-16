import { useState } from 'react'
import { ClipboardList, Info, TrendingUp, Stethoscope } from 'lucide-react'
import { useGame } from '../hooks/useGame.jsx'
import { useFmt } from '../hooks/useFmt.js'
import { dur } from '../engine/fmt.js'
import Modal from './Modal.jsx'
import Counter from './Counter.jsx'
export function Disclaimer() {
  return <div className="note"><Info size={16} /><span>Hospital Triage is a simulation game. All patients, cases and treatments are fictional and are not medical advice or real medical decision-making.</span></div>
}
export function Onboarding() {
  const { state, dispatch } = useGame()
  const [h, setH] = useState(state.settings.hospitalName)
  const [dn, setDn] = useState(state.settings.director)
  const start = () => {
    dispatch({ type: 'SET', key: 'hospitalName', value: (h.trim() || 'St. Meridian General').slice(0, 28) })
    dispatch({ type: 'SET', key: 'director', value: (dn.trim() || 'Dr. Avery').slice(0, 24) })
    dispatch({ type: 'ONBOARD' })
  }
  return (
    <Modal title="Welcome to Hospital Triage" actions={<button className="btn pri block" onClick={start}>Open the doors</button>}>
      <div className="steps">
        <div><ClipboardList size={18} /><span>Assess each arrival and assign a priority from 1 (critical) to 5 (minor).</span></div>
        <div><Stethoscope size={18} /><span>Start treatment when a bed and a physician are free. Accurate priorities pay more.</span></div>
        <div><TrendingUp size={18} /><span>Reinvest in staff, equipment and departments. Income keeps growing while you are away.</span></div>
      </div>
      <div><label className="lbl">Hospital name</label><input className="field" value={h} maxLength={28} onChange={(e) => setH(e.target.value)} /></div>
      <div><label className="lbl">Director</label><input className="field" value={dn} maxLength={24} onChange={(e) => setDn(e.target.value)} /></div>
      <Disclaimer />
    </Modal>
  )
}
export function WelcomeBack() {
  const { state, dispatch } = useGame()
  const f = useFmt()
  const w = state.welcome
  return (
    <Modal title="Welcome back" onClose={() => dispatch({ type: 'ACK_WELCOME' })} actions={<button className="btn pri block" onClick={() => dispatch({ type: 'ACK_WELCOME' })}>Continue</button>}>
      <p>You were away for {dur(w.away)}. Your staff kept the hospital running.</p>
      <div className="tile"><div className="tile-h"><span>Offline earnings</span></div><div className="tile-v num"><Counter value={w.earned} format={f.m} /></div>{w.capped && <small>Offline earnings are capped. The Offline Vault upgrade raises the cap.</small>}</div>
    </Modal>
  )
}
