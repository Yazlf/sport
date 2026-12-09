import { useLiveQuery } from 'dexie-react-hooks'
import { TrendingDown, TrendingUp } from 'lucide-react'
import { Link } from 'react-router-dom'
import ExerciseImage from '../components/ExerciseImage'
import LineChart from '../components/LineChart'
import { db } from '../db'
import { formatDate, formatKg } from '../format'
import { exerciseHistory, records, trendPct } from '../stats'

export default function Progress() {
  const data = useLiveQuery(async () => {
    const [workouts, exercises, weights] = await Promise.all([
      db.workouts.toArray(),
      db.exercises.toArray(),
      db.weights.orderBy('date').toArray(),
    ])
    const rows = exercises
      .map((ex) => {
        const pts = exerciseHistory(ex.id!, workouts)
        const bw = ex.equipment === 'poids_du_corps'
        const series = pts.map((p) => (bw ? p.reps : p.e1rm))
        return { ex, pts, rec: records(pts), bw, trend: trendPct(series), last: pts.at(-1)?.date ?? '' }
      })
      .filter((r) => r.pts.length > 0)
      .sort((a, b) => b.last.localeCompare(a.last))
    return { rows, weights }
  })

  if (!data) return <p className="muted">Chargement…</p>

  return (
    <>
      <h1>Progrès</h1>

      <h2>Poids de corps</h2>
      <div className="card">
        {data.weights.length ? (
          <LineChart
            label="Poids"
            format={(v) => formatKg(v)}
            height={170}
            points={data.weights.map((w) => ({ date: w.date, value: w.weightKg }))}
          />
        ) : (
          <p className="muted small">
            Note ton poids dans <Link to="/profil">Profil</Link> pour voir la courbe.
          </p>
        )}
      </div>

      <h2>Exercices et records</h2>
      {data.rows.length === 0 && (
        <p className="muted">Termine une séance pour voir tes records et tes courbes apparaître ici.</p>
      )}
      {data.rows.map(({ ex, rec, bw, trend, last }) => (
        <Link key={ex.id} to={`/exercice/${ex.id}`} className="card card-row">
          <ExerciseImage image={ex.image} />
          <div className="grow">
            <strong>{ex.name}</strong>
            <span className="muted small">
              {rec.sessions} séance{rec.sessions > 1 ? 's' : ''} · dernière le {formatDate(last)}
            </span>
          </div>
          <div className="record">
            <strong>{bw ? `${rec.reps?.reps ?? 0} reps` : formatKg(Math.round(rec.e1rm?.e1rm ?? 0))}</strong>
            {trend !== undefined && (
              <span className={trend >= 0 ? 'up' : 'down'}>
                {trend >= 0 ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
                {trend >= 0 ? '+' : ''}
                {Math.round(trend)} %
              </span>
            )}
          </div>
        </Link>
      ))}
    </>
  )
}
