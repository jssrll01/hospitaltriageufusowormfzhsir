export function num(n, compact = true) {
  n = Math.floor(Number.isFinite(n) ? n : 0)
  if (!compact || Math.abs(n) < 10000) return n.toLocaleString('en-US')
  const u = ['', 'K', 'M', 'B', 'T', 'Qa', 'Qi']
  let i = 0
  let v = n
  while (Math.abs(v) >= 1000 && i < u.length - 1) { v /= 1000; i++ }
  return (Math.abs(v) >= 100 ? v.toFixed(0) : Math.abs(v) >= 10 ? v.toFixed(1) : v.toFixed(2)) + u[i]
}
export const money = (n, cur, compact) => cur + num(n, compact)
export function dur(sec) {
  sec = Math.max(0, Math.floor(sec))
  const h = Math.floor(sec / 3600)
  const m = Math.floor((sec % 3600) / 60)
  const s = sec % 60
  if (h > 0) return h + 'h ' + m + 'm'
  if (m > 0) return m + 'm ' + s + 's'
  return s + 's'
}
