import { useEffect, useState } from 'react'
export const Sk = ({ h = 16, w = '100%', r }) => <div className="sk" style={{ height: h, width: w, borderRadius: r }} />
export function PageSkeleton({ rows = 3 }) {
  return (
    <div className="stack" aria-busy="true">
      <div className="grid2"><Sk h={92} /><Sk h={92} /></div>
      {Array.from({ length: rows }).map((_, i) => <Sk key={i} h={120} />)}
    </div>
  )
}
export function usePageReady(ms = 380) {
  const [r, setR] = useState(false)
  useEffect(() => { const t = setTimeout(() => setR(true), ms); return () => clearTimeout(t) }, [ms])
  return r
}
export default function Page({ title, sub, children, skeleton }) {
  const ready = usePageReady()
  return (
    <section className="page">
      <div className="page-h"><h1>{title}</h1>{sub && <p>{sub}</p>}</div>
      {ready ? <div className="stack">{children}</div> : (skeleton || <PageSkeleton />)}
    </section>
  )
}
