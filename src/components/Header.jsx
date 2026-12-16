import { Coins, Settings } from 'lucide-react'
import { useGame } from '../hooks/useGame.jsx'
import { useFmt } from '../hooks/useFmt.js'
import { xpNeed } from '../engine/game.js'
import { PAGES } from '../pages/index.js'
import Counter from './Counter.jsx'
import { Bar } from './ui.jsx'
export default function Header({ go }) {
  const { state: s } = useGame()
  const f = useFmt()
  return (
    <header className="hdr">
      <div className="hdr-in">
        <div className="brand">
          <img src="/icon-192.png" alt="" width="34" height="34" />
          <div><b>{s.settings.hospitalName}</b><small>Level {s.level}</small></div>
        </div>
        <div className="pill"><Coins size={16} /><Counter value={s.funds} format={f.m} /></div>
        {PAGES.settings && <button className="icon-btn" aria-label="Settings" onClick={() => go('settings')}><Settings size={18} /></button>}
      </div>
      <div className="xp"><Bar v={s.xp / xpNeed(s.level)} tone="blue" /></div>
    </header>
  )
}
