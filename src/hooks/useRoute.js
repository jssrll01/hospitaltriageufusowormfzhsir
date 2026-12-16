import { useCallback, useEffect, useState } from 'react'
import { PAGES } from '../pages/index.js'
const read = () => { const h = window.location.hash.replace('#', ''); return PAGES[h] ? h : 'home' }
export function useRoute() {
  const [r, setR] = useState(read)
  useEffect(() => {
    const f = () => { setR(read()); window.scrollTo(0, 0) }
    window.addEventListener('hashchange', f)
    return () => window.removeEventListener('hashchange', f)
  }, [])
  const go = useCallback((id) => { window.location.hash = id }, [])
  return [r, go]
}
