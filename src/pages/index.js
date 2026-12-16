import Dashboard from './Dashboard.jsx'
import Triage from './Triage.jsx'
import Staff from './Staff.jsx'
import Upgrades from './Upgrades.jsx'
import Records from './Records.jsx'
import Settings from './Settings.jsx'
export const PAGES = { home: Dashboard, triage: Triage, team: Staff, upgrades: Upgrades, records: Records, settings: Settings }
export const NAV = [
  { id: 'home', label: 'Home', icon: 'dash' },
  { id: 'triage', label: 'Triage', icon: 'triage' },
  { id: 'team', label: 'Team', icon: 'team' },
  { id: 'upgrades', label: 'Upgrades', icon: 'upgrades' },
  { id: 'records', label: 'Records', icon: 'records' }
]
