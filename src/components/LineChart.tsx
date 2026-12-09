import { useEffect, useId, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'

export interface Point {
  date: string // ISO
  value: number
}

interface Props {
  points: Point[]
  format: (v: number) => string
  label: string // nom de la série (lecteurs d'écran / tooltip)
  height?: number
}

const PAD = { top: 16, right: 16, bottom: 26, left: 44 }

function niceTicks(min: number, max: number, count = 4): number[] {
  if (min === max) {
    min -= 1
    max += 1
  }
  const raw = (max - min) / (count - 1)
  const mag = 10 ** Math.floor(Math.log10(raw))
  const step = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((s) => s >= raw) ?? raw
  const start = Math.floor(min / step) * step
  const ticks: number[] = []
  for (let t = start; t <= max + step * 0.001; t += step) ticks.push(Number(t.toFixed(6)))
  if (ticks.at(-1)! < max) ticks.push(ticks.at(-1)! + step)
  return ticks
}

const shortDate = (iso: string) => new Date(iso).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })

export default function LineChart({ points, format, label, height = 200 }: Props) {
  const wrap = useRef<HTMLDivElement>(null)
  const [width, setWidth] = useState(320)
  const [active, setActive] = useState<number | null>(null)
  const gradId = useId()

  useEffect(() => {
    const el = wrap.current
    if (!el) return
    const ro = new ResizeObserver(([e]) => setWidth(e.contentRect.width))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  if (points.length === 0) return <p className="muted small">Pas encore de données.</p>

  const values = points.map((p) => p.value)
  const ticks = niceTicks(Math.min(...values), Math.max(...values))
  const yMin = ticks[0]
  const yMax = ticks.at(-1)!
  const times = points.map((p) => new Date(p.date).getTime())
  const tMin = times[0]
  const tMax = times.at(-1)!
  const innerW = Math.max(10, width - PAD.left - PAD.right)
  const innerH = height - PAD.top - PAD.bottom

  const x = (i: number) => PAD.left + (tMax === tMin ? innerW / 2 : ((times[i] - tMin) / (tMax - tMin)) * innerW)
  const y = (v: number) => PAD.top + innerH - ((v - yMin) / (yMax - yMin || 1)) * innerH

  const line = points.map((p, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(p.value).toFixed(1)}`).join('')
  const area = `${line}L${x(points.length - 1).toFixed(1)},${PAD.top + innerH}L${x(0).toFixed(1)},${PAD.top + innerH}Z`
  const showDots = points.length <= 24

  function nearest(clientX: number) {
    const rect = wrap.current!.getBoundingClientRect()
    const px = clientX - rect.left
    let best = 0
    for (let i = 1; i < points.length; i++) if (Math.abs(x(i) - px) < Math.abs(x(best) - px)) best = i
    return best
  }

  function onKey(e: KeyboardEvent) {
    if (e.key === 'ArrowRight') setActive((a) => Math.min(points.length - 1, (a ?? -1) + 1))
    else if (e.key === 'ArrowLeft') setActive((a) => Math.max(0, (a ?? points.length) - 1))
    else return
    e.preventDefault()
  }

  const last = points.length - 1
  const a = active ?? null
  const tipLeft = a === null ? 0 : Math.min(Math.max(x(a), 60), width - 60)

  return (
    <div
      ref={wrap}
      className="chart"
      tabIndex={0}
      role="img"
      aria-label={`${label} : de ${format(values[0])} à ${format(values[last])}`}
      onPointerMove={(e: PointerEvent) => setActive(nearest(e.clientX))}
      onPointerDown={(e: PointerEvent) => setActive(nearest(e.clientX))}
      onPointerLeave={() => setActive(null)}
      onBlur={() => setActive(null)}
      onKeyDown={onKey}
    >
      <svg width={width} height={height}>
        <defs>
          <linearGradient id={gradId} x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="var(--accent)" stopOpacity="0.28" />
            <stop offset="100%" stopColor="var(--accent)" stopOpacity="0" />
          </linearGradient>
        </defs>
        {ticks.map((t) => (
          <g key={t}>
            <line x1={PAD.left} x2={width - PAD.right} y1={y(t)} y2={y(t)} className="chart-grid" />
            <text x={PAD.left - 8} y={y(t)} className="chart-axis" textAnchor="end" dominantBaseline="middle">
              {format(t).replace(/\s?kg$/, '')}
            </text>
          </g>
        ))}
        <text x={x(0)} y={height - 6} className="chart-axis" textAnchor={points.length > 1 ? 'start' : 'middle'}>
          {shortDate(points[0].date)}
        </text>
        {points.length > 1 && (
          <text x={x(last)} y={height - 6} className="chart-axis" textAnchor="end">
            {shortDate(points[last].date)}
          </text>
        )}
        <path d={area} fill={`url(#${gradId})`} />
        <path
          d={line}
          fill="none"
          stroke="var(--accent)"
          strokeWidth={2}
          strokeLinejoin="round"
          strokeLinecap="round"
        />
        {a !== null && <line x1={x(a)} x2={x(a)} y1={PAD.top} y2={PAD.top + innerH} className="chart-crosshair" />}
        {points.map((p, i) =>
          showDots || i === a || i === last ? (
            <circle
              key={i}
              cx={x(i)}
              cy={y(p.value)}
              r={i === a ? 6 : 4}
              fill="var(--accent)"
              stroke="var(--surface)"
              strokeWidth={2}
            />
          ) : null,
        )}
      </svg>
      {a !== null && (
        <div className="chart-tip" style={{ left: tipLeft }}>
          <strong>{format(points[a].value)}</strong>
          <span>{shortDate(points[a].date)}</span>
        </div>
      )}
    </div>
  )
}
