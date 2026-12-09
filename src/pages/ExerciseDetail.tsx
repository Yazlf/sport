import { useLiveQuery } from 'dexie-react-hooks'
import { ChevronLeft, Trophy } from 'lucide-react'
import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import ExerciseImage from '../components/ExerciseImage'
import LineChart from '../components/LineChart'
import { db } from '../db'
import { formatDate, formatKg } from '../format'
import { EQUIPMENT_LABELS } from '../labels'
import { exerciseHistory, records, type ExercisePoint } from '../stats'

type Metric = 'e1rm' | 'maxWeight' | 'volume' | 'reps'
const METRICS: { key: Metric; label: string; fmt: (v: number) => string }[] = [
  { key: 'e1rm', label: '1RM estimé', fmt: formatKg },
  { key: 'maxWeight', label: 'Charge max', fmt: formatKg },
  { key: 'volume', label: 'Volume', fmt: formatKg },
  { key: 'reps', label: 'Reps', fmt: (v) => `${Math.round(v)} reps` },
]

export default function ExerciseDetail() {
  const { id } = useParams()
  const exId = Number(id)
  const navigate = useNavigate()
  const exercise = useLiveQuery(() => db.exercises.get(exId), [exId])
  const points = useLiveQuery(async () => exerciseHistory(exId, await db.workouts.toArray()), [exId])
  const bodyweight = exercise?.equipment === 'poids_du_corps'
  const [metric, setMetric] = useState<Metric | null>(null)
  const m = metric ?? (bodyweight ? 'reps' : 'e1rm')

  if (exercise === undefined || points === undefined) return <p className="muted">Chargement…</p>
  if (exercise === null) return <p>Exercice introuvable.</p>

  const rec = records(points)
  const def = METRICS.find((x) => x.key === m)!
  const setLabel = (p?: ExercisePoint) => (p ? `${p.bestSet.reps} × ${formatKg(p.bestSet.weightKg)}` : '–')

  return (
    <>
      <button className="back" onClick={() => navigate(-1)}>
        <ChevronLeft size={20} /> Retour
      </button>
      <ExerciseImage image={exercise.image} size="hero" animate />
      <h1 className="mt">{exercise.name}</h1>
      <div className="chips">
        <span className="chip">{exercise.muscle}</span>
        <span className="chip">{EQUIPMENT_LABELS[exercise.equipment]}</span>
        <span className="chip">
          {rec.sessions} séance{rec.sessions > 1 ? 's' : ''}
        </span>
      </div>

      <h2>
        <Trophy size={18} className="icon-inline" /> Records
      </h2>
      <div className="stats">
        {!bodyweight && (
          <>
            <div className="stat">
              <span className="stat-value">{rec.maxWeight ? formatKg(rec.maxWeight.maxWeight) : '–'}</span>
              <span className="stat-label">Charge max</span>
              {rec.maxWeight && <span className="stat-sub">{formatDate(rec.maxWeight.date)}</span>}
            </div>
            <div className="stat">
              <span className="stat-value">{rec.e1rm ? formatKg(Math.round(rec.e1rm.e1rm)) : '–'}</span>
              <span className="stat-label">1RM estimé</span>
              {rec.e1rm && <span className="stat-sub">{setLabel(rec.e1rm)}</span>}
            </div>
          </>
        )}
        <div className="stat">
          <span className="stat-value">{rec.volume ? formatKg(rec.volume.volume) : '–'}</span>
          <span className="stat-label">Volume max / séance</span>
          {rec.volume && <span className="stat-sub">{formatDate(rec.volume.date)}</span>}
        </div>
        <div className="stat">
          <span className="stat-value">{rec.reps ? rec.reps.reps : '–'}</span>
          <span className="stat-label">Reps max / séance</span>
          {rec.reps && <span className="stat-sub">{formatDate(rec.reps.date)}</span>}
        </div>
      </div>

      <h2>Progression</h2>
      <div className="segmented" role="tablist">
        {METRICS.filter((x) => !bodyweight || x.key === 'reps' || x.key === 'volume').map((x) => (
          <button key={x.key} role="tab" aria-selected={x.key === m} onClick={() => setMetric(x.key)}>
            {x.label}
          </button>
        ))}
      </div>
      <div className="card">
        <LineChart label={def.label} format={def.fmt} points={points.map((p) => ({ date: p.date, value: p[m] }))} />
      </div>

      {points.length > 0 && (
        <>
          <h2>Historique</h2>
          <table className="table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Séries</th>
                <th className="num">{def.label}</th>
              </tr>
            </thead>
            <tbody>
              {[...points].reverse().map((p) => (
                <tr key={p.workoutId} onClick={() => navigate(`/seance/${p.workoutId}`)}>
                  <td>{formatDate(p.date)}</td>
                  <td className="small">{p.sets.map((s) => `${s.reps}×${s.weightKg}`).join(' · ')}</td>
                  <td className="num">{def.fmt(m === 'e1rm' ? Math.round(p[m]) : p[m])}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}
    </>
  )
}
