import { useLiveQuery } from 'dexie-react-hooks'
import { Link } from 'react-router-dom'
import { db, doneSetsCount, workoutVolume } from '../db'
import { formatDate, formatDuration, formatKg } from '../format'

export default function History() {
  const workouts = useLiveQuery(() => db.workouts.orderBy('startedAt').reverse().toArray())
  const exercisesById = useLiveQuery(async () => new Map((await db.exercises.toArray()).map((e) => [e.id!, e.name])))

  if (!workouts) return <p className="muted">Chargement…</p>

  return (
    <>
      <h1>Historique</h1>
      {workouts.length === 0 && (
        <p className="muted">Aucune séance pour l'instant. Lance ta première depuis l'accueil.</p>
      )}
      {workouts.map((w) => (
        <Link key={w.id} to={`/seance/${w.id}`} className="card">
          <div className="row-between">
            <strong>{w.name}</strong>
            {!w.endedAt && <span className="badge">en cours</span>}
          </div>
          <span className="muted">
            {formatDate(w.startedAt)} · {formatDuration(w.startedAt, w.endedAt)} · {doneSetsCount(w)} séries ·{' '}
            {formatKg(workoutVolume(w))}
          </span>
          <span className="small">
            {w.exercises.map((e) => exercisesById?.get(e.exerciseId) ?? '?').join(', ') || 'Aucun exercice'}
          </span>
        </Link>
      ))}
    </>
  )
}
