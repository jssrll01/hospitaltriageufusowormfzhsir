import { useGame } from '../hooks/useGame.jsx'
import { NAV } from '../pages/index.js'
import { Ico } from './icons.jsx'
export default function BottomNav({ route, go }) {
  const { state } = useGame()
  const need = state.patients.filter((p) => p.st === 'wait' && p.tri == null).length
  return (
    <nav className="nav" aria-label="Main">
      <div className="nav-in">
        {NAV.map((n) => (
          <button key={n.id} className={route === n.id ? 'on' : ''} onClick={() => go(n.id)} aria-current={route === n.id ? 'page' : undefined}>
            <Ico n={n.icon} size={22} /><span>{n.label}</span>
            {n.id === 'triage' && need > 0 && <span className="nbadge">{need}</span>}
          </button>
        ))}
      </div>
    </nav>
  )
}
