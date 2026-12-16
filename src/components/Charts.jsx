export function BarChart({ data, height = 160, fmt = (v) => String(v), label = 'Bar chart' }) {
  const W = 320
  const padT = 20
  const padB = 26
  const padX = 8
  const max = Math.max(1, ...data.map((x) => x.value))
  const bw = (W - padX * 2) / data.length
  const ch = height - padT - padB
  const base = height - padB
  return (
    <svg className="chart" viewBox={'0 0 ' + W + ' ' + height} role="img" aria-label={label}>
      <line className="gl" x1={padX} x2={W - padX} y1={base} y2={base} />
      {data.map((x, i) => {
        const h = Math.round((x.value / max) * ch)
        const bx = padX + i * bw + bw * 0.18
        const w = bw * 0.64
        const hh = x.value > 0 ? Math.max(h, 2) : 0
        return (
          <g key={i}>
            <rect x={bx} y={base - hh} width={w} height={hh} rx="4" style={{ fill: x.color }} />
            <text x={bx + w / 2} y={base - hh - 5} textAnchor="middle">{fmt(x.value)}</text>
            <text x={bx + w / 2} y={height - 8} textAnchor="middle">{x.label}</text>
          </g>
        )
      })}
    </svg>
  )
}

export function LineChart({ values, height = 150, fmt = (v) => String(v), label = 'Line chart' }) {
  const W = 320
  const padL = 8
  const padR = 8
  const padT = 18
  const padB = 14
  const n = values.length
  if (n < 2) return null
  const max = Math.max(1, ...values)
  const base = height - padB
  const X = (i) => padL + (i * (W - padL - padR)) / (n - 1)
  const Y = (v) => base - (v / max) * (height - padT - padB)
  const line = values.map((v, i) => (i === 0 ? 'M' : 'L') + X(i).toFixed(1) + ' ' + Y(v).toFixed(1)).join(' ')
  const area = line + ' L' + X(n - 1).toFixed(1) + ' ' + base + ' L' + X(0).toFixed(1) + ' ' + base + ' Z'
  return (
    <svg className="chart" viewBox={'0 0 ' + W + ' ' + height} role="img" aria-label={label}>
      {[0, 0.5, 1].map((t) => <line key={t} className="gl" x1={padL} x2={W - padR} y1={base - t * (height - padT - padB)} y2={base - t * (height - padT - padB)} />)}
      <path className="ar" d={area} />
      <path className="ln" d={line} />
      <text x={padL} y={11}>{'Peak ' + fmt(max)}</text>
    </svg>
  )
}
