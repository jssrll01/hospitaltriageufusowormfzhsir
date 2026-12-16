import { useEffect, useRef, useState } from 'react'
import { AlertTriangle, Bell, Check, Database, Download, Gamepad2, Info, Palette, RotateCcw, Smartphone, Upload } from 'lucide-react'
import { useGame } from '../hooks/useGame.jsx'
import { useFmt } from '../hooks/useFmt.js'
import { localDay } from '../engine/game.js'
import { BACKUP_KEY, SAVE_KEY, SAVE_VERSION, parseSave, serialize, wipeSave } from '../engine/save.js'
import Page from '../components/Skeleton.jsx'
import Modal from '../components/Modal.jsx'
import { Disclaimer } from '../components/Overlays.jsx'
import { Segmented, ToggleRow } from '../components/ui.jsx'

function readMeta() {
  try {
    const raw = localStorage.getItem(SAVE_KEY)
    const backup = !!localStorage.getItem(BACKUP_KEY)
    if (!raw) return { at: null, kb: 0, backup }
    const j = JSON.parse(raw)
    return { at: j && j.savedAt, kb: Math.max(1, Math.round(raw.length / 1024)), backup }
  } catch (e) {
    return { at: null, kb: 0, backup: false }
  }
}

function Opt({ title, hint, children }) {
  return (
    <div className="trow" style={{ flexDirection: 'column', alignItems: 'stretch', gap: 8 }}>
      <div><b>{title}</b>{hint && <small>{hint}</small>}</div>
      {children}
    </div>
  )
}

function Install() {
  const [ready, setReady] = useState(() => !!window.__htInstall)
  useEffect(() => {
    const on = () => setReady(!!window.__htInstall)
    const done = () => { window.__htInstall = null; setReady(false) }
    window.addEventListener('ht-install', on)
    window.addEventListener('appinstalled', done)
    on()
    return () => { window.removeEventListener('ht-install', on); window.removeEventListener('appinstalled', done) }
  }, [])
  const standalone = !!(window.matchMedia && window.matchMedia('(display-mode: standalone)').matches)
  if (!ready || standalone) return null
  const run = async () => {
    const p = window.__htInstall
    if (!p) { setReady(false); return }
    try { p.prompt(); await p.userChoice } catch (e) {}
    window.__htInstall = null
    setReady(false)
  }
  return (
    <div className="card">
      <h2><Smartphone size={18} />Install app</h2>
      <p><small>Add Hospital Triage to your home screen to play full screen and offline.</small></p>
      <button className="btn pri block" style={{ marginTop: 10 }} onClick={run}><Download size={16} />Install Hospital Triage</button>
    </div>
  )
}

export default function Settings() {
  const { state: s, dispatch } = useGame()
  const f = useFmt()
  const st = s.settings
  const set = (key, value) => dispatch({ type: 'SET', key, value })
  const [hn, setHn] = useState(st.hospitalName)
  const [dn, setDn] = useState(st.director)
  const [msg, setMsg] = useState(null)
  const [pend, setPend] = useState(null)
  const [reset, setReset] = useState(false)
  const [meta, setMeta] = useState(readMeta)
  const fileRef = useRef(null)
  useEffect(() => {
    const id = setInterval(() => setMeta(readMeta()), 4000)
    return () => clearInterval(id)
  }, [])

  const seg = (key, options) => <Segmented value={st[key]} options={options} onChange={(v) => set(key, v)} />

  const doExport = () => {
    try {
      const blob = new Blob([serialize(s)], { type: 'application/json' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = 'hospital-triage-' + localDay() + '.json'
      document.body.appendChild(a)
      a.click()
      a.remove()
      setTimeout(() => URL.revokeObjectURL(url), 4000)
      setMsg({ tone: 'ok', text: 'Save file created. Check your downloads.' })
    } catch (e) {
      setMsg({ tone: 'err', text: 'The save file could not be created on this device.' })
    }
  }

  const onFile = async (e) => {
    const file = e.target.files && e.target.files[0]
    e.target.value = ''
    if (!file) return
    if (file.size > 5 * 1024 * 1024) { setMsg({ tone: 'err', text: 'That file is too large to be a save (limit 5 MB).' }); return }
    try {
      const text = await file.text()
      const state = parseSave(text)
      setPend({ state, name: file.name })
      setMsg(null)
    } catch (err) {
      setMsg({ tone: 'err', text: err instanceof SyntaxError ? 'This file is not valid JSON, so it cannot be a save.' : (err && err.message) || 'The file could not be read.' })
    }
  }

  const doImport = () => {
    dispatch({ type: 'IMPORT', state: pend.state })
    setPend(null)
    setMsg({ tone: 'ok', text: 'Save imported.' })
  }

  const doReset = () => {
    wipeSave()
    dispatch({ type: 'RESET' })
    setReset(false)
    setHn('St. Meridian General')
    setDn('Dr. Avery')
    setMsg(null)
  }

  return (
    <Page title="Settings" sub="Customize the game and manage your save">
      <Install />

      <div className="card">
        <h2><Palette size={18} />Appearance</h2>
        <Opt title="Theme">{seg('theme', [{ value: 'system', label: 'System' }, { value: 'light', label: 'Light' }, { value: 'dark', label: 'Dark' }])}</Opt>
        <Opt title="Text size">{seg('textSize', [{ value: 's', label: 'Small' }, { value: 'm', label: 'Medium' }, { value: 'l', label: 'Large' }])}</Opt>
        <Opt title="Density">{seg('density', [{ value: 'comfortable', label: 'Comfortable' }, { value: 'compact', label: 'Compact' }])}</Opt>
        <Opt title="Corners">{seg('corners', [{ value: 'soft', label: 'Soft' }, { value: 'round', label: 'Round' }, { value: 'sharp', label: 'Sharp' }])}</Opt>
        <Opt title="Motion" hint="Your device reduced motion setting always takes priority.">{seg('motion', [{ value: 'full', label: 'Full' }, { value: 'reduced', label: 'Reduced' }, { value: 'off', label: 'Off' }])}</Opt>
        <Opt title="Number format">{seg('numFmt', [{ value: 'compact', label: 'Compact' }, { value: 'full', label: 'Full' }])}</Opt>
        <Opt title="Currency symbol">{seg('currency', [{ value: '$', label: '$' }, { value: '€', label: '€' }, { value: '£', label: '£' }, { value: '¥', label: '¥' }])}</Opt>
        <Opt title="Toast position">{seg('toastPos', [{ value: 'top', label: 'Top' }, { value: 'bottom', label: 'Bottom' }])}</Opt>
        <ToggleRow title="Show patient vitals" hint="Heart rate, blood pressure, oxygen and temperature on cards" on={st.showVitals} onChange={(v) => set('showVitals', v)} />
      </div>

      <div className="card">
        <h2><Gamepad2 size={18} />Gameplay</h2>
        <div className="trow" style={{ flexDirection: 'column', alignItems: 'stretch', gap: 6 }}>
          <label className="lbl" htmlFor="hn">Hospital name</label>
          <input id="hn" className="field" value={hn} maxLength={28} onChange={(e) => { setHn(e.target.value); if (e.target.value.trim()) set('hospitalName', e.target.value.slice(0, 28)) }} onBlur={() => setHn(st.hospitalName)} />
        </div>
        <div className="trow" style={{ flexDirection: 'column', alignItems: 'stretch', gap: 6 }}>
          <label className="lbl" htmlFor="dn">Director</label>
          <input id="dn" className="field" value={dn} maxLength={24} onChange={(e) => { setDn(e.target.value); if (e.target.value.trim()) set('director', e.target.value.slice(0, 24)) }} onBlur={() => setDn(st.director)} />
        </div>
        <Opt title="Game speed" hint="Speeds up arrivals, treatment and income together.">{seg('speed', [{ value: 1, label: '1x' }, { value: 1.5, label: '1.5x' }, { value: 2, label: '2x' }])}</Opt>
        <ToggleRow title="Auto triage" hint="Triage nurses assess arrivals for you" on={st.autoTriage} onChange={(v) => set('autoTriage', v)} />
        <ToggleRow title="Auto treat" hint="Start the highest priority patient when a bed and physician are free" on={st.autoTreat} onChange={(v) => set('autoTreat', v)} />
        <ToggleRow title="Sound" hint="Short tones for events" on={st.sound} onChange={(v) => set('sound', v)} />
        <ToggleRow title="Vibration" hint="Short buzz for arrivals and losses, where supported" on={st.vibrate} onChange={(v) => set('vibrate', v)} />
      </div>

      <div className="card">
        <h2><Bell size={18} />Notifications</h2>
        <ToggleRow title="Arrivals" hint="A new patient walks in" on={st.notifyArrival} onChange={(v) => set('notifyArrival', v)} />
        <ToggleRow title="Discharges" hint="Treatment finished and fee collected" on={st.notifyDischarge} onChange={(v) => set('notifyDischarge', v)} />
        <ToggleRow title="Losses" hint="Walk-outs and diverted patients" on={st.notifyLost} onChange={(v) => set('notifyLost', v)} />
        <ToggleRow title="Everything else" hint="Level ups, achievements, hiring and upgrades" on={st.notifyMisc} onChange={(v) => set('notifyMisc', v)} />
      </div>

      <div className="card">
        <h2><Database size={18} />Save data</h2>
        <div className="sg" style={{ marginBottom: 12 }}>
          <div className="st"><small>Save version</small><b>{SAVE_VERSION}</b></div>
          <div className="st"><small>Save size</small><b>{meta.kb ? meta.kb + ' KB' : 'None yet'}</b></div>
          <div className="st" style={{ gridColumn: '1 / -1' }}><small>Last saved</small><b>{meta.at ? new Date(meta.at).toLocaleString() : 'Not saved yet'}</b></div>
        </div>
        <small style={{ display: 'block', marginBottom: 12 }}>Progress autosaves on this device every few seconds. Funds now: {f.m(s.funds)}.</small>
        {meta.backup && <div className="note" style={{ marginBottom: 12 }}><Info size={16} /><span>A backup copy of unreadable save data is stored on this device.</span></div>}
        {msg && <div className={msg.tone === 'err' ? 'err' : 'okmsg'} role="status" style={{ marginBottom: 12 }}>{msg.tone === 'err' ? <AlertTriangle size={16} /> : <Check size={16} />}<span>{msg.text}</span></div>}
        <input ref={fileRef} type="file" accept=".json,application/json" style={{ display: 'none' }} onChange={onFile} />
        <div className="grid2">
          <button className="btn" onClick={doExport}><Download size={16} />Export</button>
          <button className="btn" onClick={() => fileRef.current && fileRef.current.click()}><Upload size={16} />Import</button>
        </div>
        <button className="btn dng block" style={{ marginTop: 10 }} onClick={() => setReset(true)}><RotateCcw size={16} />Reset all progress</button>
      </div>

      <Disclaimer />

      {pend && (
        <Modal title="Replace current progress?" onClose={() => setPend(null)} actions={<>
          <button className="btn block" onClick={() => setPend(null)}>Cancel</button>
          <button className="btn pri block" onClick={doImport}>Import</button>
        </>}>
          <p>The file <b>{pend.name}</b> is a valid save. Importing replaces your current hospital.</p>
          <div className="sg">
            <div className="st"><small>Level</small><b>{pend.state.level}</b></div>
            <div className="st"><small>Funds</small><b>{f.m(pend.state.funds)}</b></div>
            <div className="st"><small>Treated</small><b>{f.n(pend.state.stats.treated)}</b></div>
            <div className="st"><small>Hospital</small><b>{pend.state.settings.hospitalName}</b></div>
          </div>
          <small>Export first if you want to keep your current progress.</small>
        </Modal>
      )}

      {reset && (
        <Modal title="Reset all progress?" onClose={() => setReset(false)} actions={<>
          <button className="btn block" onClick={() => setReset(false)}>Cancel</button>
          <button className="btn dng block" onClick={doReset}>Erase everything</button>
        </>}>
          <p>This permanently deletes your hospital, staff, upgrades, records and settings on this device. It cannot be undone.</p>
          <small>Tip: export a save file first.</small>
        </Modal>
      )}
    </Page>
  )
}
