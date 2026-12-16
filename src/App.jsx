import { GameProvider, useGame } from './hooks/useGame.jsx'
import { useRoute } from './hooks/useRoute.js'
import { useGuards } from './hooks/useGuards.js'
import { PAGES } from './pages/index.js'
import Header from './components/Header.jsx'
import BottomNav from './components/BottomNav.jsx'
import Toasts from './components/Toasts.jsx'
import { Onboarding, WelcomeBack } from './components/Overlays.jsx'
const has = (id) => !!PAGES[id]
function Shell() {
  const { state } = useGame()
  const [route, go] = useRoute()
  useGuards()
  const Page = PAGES[route] || PAGES.home
  return (
    <div className="app">
      <Header go={go} />
      <main className="main"><Page key={route} go={go} has={has} /></main>
      <BottomNav route={route} go={go} />
      <Toasts />
      {!state.onboarded && <Onboarding />}
      {state.onboarded && state.welcome && <WelcomeBack />}
    </div>
  )
}
export default function App() {
  return <GameProvider><Shell /></GameProvider>
}
