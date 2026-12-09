import { useLiveQuery } from 'dexie-react-hooks'
import { ChevronRight, Flame, Play, Timer, Trophy } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { db, doneSetsCount, workoutVolume } from '../db'
import { defaultWorkoutName, formatDate, formatDuration, formatKg } from '../format'
import { exerciseHistory } from '../stats'

const DAY_LETTERS = ['D', 'L', 'M', 'M', 'J', 'V', 'S']

export default function Home() {
  const navigate = useNavigate()
  const profile = useLiveQuery(() => db.profile.get(1))
  const data = useLiveQuery(async () => {
    const workouts = await db.workouts.orderBy('startedAt').toArray()
    const current = workouts.find((w) => !w.endedAt)
    const finished = workouts.filter((w) => w.endedAt)
    const last = finished.at(-1)

    // 7 derniers jours (aujourd'hui inclus)
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const days = Array.from({ length: 7 }, (_, i) => {
      const d = new Date(today)
      d.setDate(d.getDate() - (6 - i))
      const key = d.toDateString()
      return { d, trained: finished.some((w) => new Date(w.startedAt).toDateString() === key) }
    })
    const weekStart = days[0].d.toISOString()
    const week = finished.filter((w) => w.startedAt >= weekStart)

    // Records battus sur la dernière séance
    let lastPRs = 0
    if (last) {
      const before = finished.filter((w) => w.startedAt < last.startedAt)
      for (const ex of last.exercises) {
        const prev = Math.max(0, ...exerciseHistory(ex.exerciseId, before).map((p) => p.e1rm))
        const now = Math.max(0, ...exerciseHistory(ex.exerciseId, [last]).map((p) => p.e1rm))
        if (prev > 0 && now > prev) lastPRs++
      }
    }
    return {
      current,
      last,
      days,
      weekCount: week.length,
      weekVolume: week.reduce((a, w) => a + workoutVolume(w), 0),
      lastPRs,
    }
  })

  async function startWorkout() {
    const id = await db.workouts.add({ startedAt: new Date().toISOString(), name: defaultWorkoutName(), exercises: [] })
    navigate(`/seance/${id}`)
  }

  const goal = profile?.daysPerWeek ?? 3

  return (
    <>
      <header className="hero">
        <span className="muted">
          {new Date().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })}
        </span>
        <h1>Salut{profile?.name ? ` ${profile.name}` : ''} 👋</h1>

        <div className="week">
          {data?.days.map(({ d, trained }, i) => (
            <div key={i} className={`day${trained ? ' day-on' : ''}${i === 6 ? ' day-today' : ''}`}>
              <span>{DAY_LETTERS[d.getDay()]}</span>
              <i />
            </div>
          ))}
        </div>
        <div className="progress-bar" aria-label={`${data?.weekCount ?? 0} séances sur ${goal}`}>
          <div style={{ width: `${Math.min(100, ((data?.weekCount ?? 0) / goal) * 100)}%` }} />
        </div>
        <span className="small muted">
          {data?.weekCount ?? 0} / {goal} séances sur les 7 derniers jours
        </span>
      </header>

      {data?.current ? (
        <Link to={`/seance/${data.current.id}`} className="cta cta-live">
          <Timer size={26} />
          <div className="grow">
            <strong>Séance en cours</strong>
            <span className="small">
              {data.current.name} · {formatDuration(data.current.startedAt)}
            </span>
          </div>
          <ChevronRight />
        </Link>
      ) : (
        <button className="cta" onClick={startWorkout}>
          <Play size={26} fill="currentColor" />
          <div className="grow">
            <strong>Démarrer une séance</strong>
            <span className="small">Séance libre, tu ajoutes tes exercices</span>
          </div>
          <ChevronRight />
        </button>
      )}

      <section className="stats">
        <div className="stat">
          <Flame size={18} className="stat-icon" />
          <span className="stat-value">{formatKg(data?.weekVolume ?? 0)}</span>
          <span className="stat-label">soulevés cette semaine</span>
        </div>
        <div className="stat">
          <Trophy size={18} className="stat-icon" />
          <span className="stat-value">{data?.lastPRs ?? 0}</span>
          <span className="stat-label">record(s) à la dernière séance</span>
        </div>
      </section>

      {data?.last && (
        <>
          <h2>Dernière séance</h2>
          <Link to={`/seance/${data.last.id}`} className="card card-row">
            <div className="grow">
              <strong>{data.last.name}</strong>
              <span className="muted small">
                {formatDate(data.last.startedAt)} · {formatDuration(data.last.startedAt, data.last.endedAt)} ·{' '}
                {doneSetsCount(data.last)} séries · {formatKg(workoutVolume(data.last))}
              </span>
            </div>
            <ChevronRight className="muted" />
          </Link>
        </>
      )}

      {profile === undefined && (
        <Link to="/profil" className="card card-row">
          <div className="grow">
            <strong>Complète ton profil</strong>
            <span className="muted small">Poids, objectif, niveau, matériel : ça servira aux recommandations.</span>
          </div>
          <ChevronRight className="muted" />
        </Link>
      )}
    </>
  )
}
