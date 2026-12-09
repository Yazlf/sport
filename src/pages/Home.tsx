import { useLiveQuery } from 'dexie-react-hooks'
import { Link, useNavigate } from 'react-router-dom'
import { db, doneSetsCount, workoutVolume } from '../db'
import { defaultWorkoutName, formatDate, formatDuration, formatKg } from '../format'

export default function Home() {
  const navigate = useNavigate()
  const profile = useLiveQuery(() => db.profile.get(1))
  const current = useLiveQuery(() => db.workouts.filter((w) => !w.endedAt).first())
  const last = useLiveQuery(() =>
    db.workouts
      .orderBy('startedAt')
      .reverse()
      .filter((w) => !!w.endedAt)
      .first(),
  )
  const weekCount = useLiveQuery(() => {
    const since = new Date()
    since.setDate(since.getDate() - 7)
    return db.workouts.where('startedAt').above(since.toISOString()).count()
  })

  async function startWorkout() {
    const id = await db.workouts.add({
      startedAt: new Date().toISOString(),
      name: defaultWorkoutName(),
      exercises: [],
    })
    navigate(`/seance/${id}`)
  }

  return (
    <>
      <h1>Salut{profile?.name ? ` ${profile.name}` : ''} 💪</h1>

      {current ? (
        <Link to={`/seance/${current.id}`} className="card card-accent">
          <strong>Séance en cours</strong>
          <span className="muted">
            {current.name} · {formatDuration(current.startedAt)}
          </span>
          <span className="btn btn-primary">Reprendre</span>
        </Link>
      ) : (
        <button className="btn btn-primary btn-big" onClick={startWorkout}>
          Démarrer une séance
        </button>
      )}

      <section className="stats">
        <div className="stat">
          <span className="stat-value">{weekCount ?? 0}</span>
          <span className="stat-label">séances sur 7 jours</span>
        </div>
        <div className="stat">
          <span className="stat-value">{profile?.daysPerWeek ?? '–'}</span>
          <span className="stat-label">objectif / semaine</span>
        </div>
      </section>

      {last && (
        <>
          <h2>Dernière séance</h2>
          <Link to={`/seance/${last.id}`} className="card">
            <strong>{last.name}</strong>
            <span className="muted">
              {formatDate(last.startedAt)} · {formatDuration(last.startedAt, last.endedAt)} · {doneSetsCount(last)}{' '}
              séries · {formatKg(workoutVolume(last))}
            </span>
          </Link>
        </>
      )}

      {!profile && (
        <Link to="/profil" className="card">
          <strong>Complète ton profil</strong>
          <span className="muted">Poids, objectif, niveau, matériel : ça servira aux recommandations.</span>
        </Link>
      )}
    </>
  )
}
