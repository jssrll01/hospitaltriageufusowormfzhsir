import { useLayoutEffect, useRef } from 'react'
export default function Counter({ value, format, className }) {
  const el = useRef(null)
  const cur = useRef(value)
  const raf = useRef(0)
  const fmt = format || ((n) => String(Math.round(n)))
  useLayoutEffect(() => {
    const to = value
    const from = cur.current
    const off = document.documentElement.dataset.motion === 'off'
    cancelAnimationFrame(raf.current)
    if (off || from === to) { cur.current = to; if (el.current) el.current.textContent = fmt(to); return }
    const t0 = performance.now()
    const step = (now) => {
      const k = Math.min(1, (now - t0) / 450)
      const e = 1 - Math.pow(1 - k, 3)
      cur.current = from + (to - from) * e
      if (el.current) el.current.textContent = fmt(cur.current)
      if (k < 1) raf.current = requestAnimationFrame(step)
    }
    raf.current = requestAnimationFrame(step)
    return () => cancelAnimationFrame(raf.current)
  }, [value, format])
  return <span ref={el} className={className} />
}
