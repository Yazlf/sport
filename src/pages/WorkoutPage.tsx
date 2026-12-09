import { useLiveQuery } from 'dexie-react-hooks'
import { useEffect, useRef, useState } from 'react'
import { Check, Trophy, X } from 'lucide-react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import ExerciseImage from '../components/ExerciseImage'
import ExercisePicker from '../components/ExercisePicker'
import { db, doneSetsCount, workoutVolume, type Exercise, type Workout, type WorkoutSet } from '../db'
import { formatDate, formatDuration, formatKg } from '../format'
import { bestE1rmBefore, e1rm } from '../stats'

/** Rafraîchit l'affichage du chrono de séance chaque seconde */
function useTick(active: boolean) {
  const [, setT] = useState(0)
  useEffect(() => {
    if (!active) return
    const i = setInterval(() => setT((t) => t + 1), 1000)
    return () => clearInterval(i)
  }, [active])
}

/** Dernières séries réalisées sur un exercice, hors séance courante */
async function lastPerformance(exerciseId: number, excludeWorkoutId: number): Promise<WorkoutSet[] | undefined> {
  const workouts = await db.workouts.orderBy('startedAt').reverse().toArray()
  for (const w of workouts) {
    if (w.id === excludeWorkoutId) continue
    const ex = w.exercises.find((e) => e.exerciseId === exerciseId)
    const done = ex?.sets.filter((s) => s.done)
    if (done?.length) return done
  }
  return undefined
}

export default function WorkoutPage() {
  const { id } = useParams()
  const workoutId = Number(id)
  const navigate = useNavigate()
  const [picking, setPicking] = useState(false)

  // État local (réactif immédiatement) + écriture en base à chaque modif
  const [workout, setWorkout] = useState<Workout | null | undefined>(undefined)
  const ref = useRef<Workout | null | undefined>(undefined)
  useEffect(() => {
    db.workouts.get(workoutId).then((w) => {
      ref.current = w ?? null
      setWorkout(w ?? null)
    })
  }, [workoutId])
  const exercisesById = useLiveQuery(async () => {
    const all = await db.exercises.toArray()
    return new Map(all.map((e) => [e.id!, e]))
  })
  const history = useLiveQuery(async () => {
    type H = { prev?: WorkoutSet[]; best: number }
    if (!workout) return new Map<number, H>()
    const all = (await db.workouts.toArray()).filter((w) => w.id !== workoutId)
    const entries = await Promise.all(
      workout.exercises.map(
        async (e) =>
          [
            e.exerciseId,
            {
              prev: await lastPerformance(e.exerciseId, workoutId),
              best: bestE1rmBefore(e.exerciseId, all, workout.startedAt),
            },
          ] as const,
      ),
    )
    return new Map(entries)
  }, [workout?.exercises.map((e) => e.exerciseId).join(',')])

  const inProgress = !!workout && !workout.endedAt
  useTick(inProgress)

  if (workout === undefined) return <p className="muted">Chargement…</p>
  if (workout === null) return <p>Séance introuvable.</p>

  async function save(mutate: (w: Workout) => void) {
    if (!ref.current) return
    const next = structuredClone(ref.current)
    mutate(next)
    ref.current = next
    setWorkout(next)
    await db.workouts.put(next)
  }

  async function addExercise(ex: Exercise) {
    setPicking(false)
    const prev = await lastPerformance(ex.id!, workoutId)
    const sets: WorkoutSet[] = prev
      ? prev.map((s) => ({ reps: s.reps, weightKg: s.weightKg, done: false }))
      : [{ reps: 10, weightKg: 0, done: false }]
    await save((w) => w.exercises.push({ exerciseId: ex.id!, sets }))
  }

  function updateSet(ei: number, si: number, patch: Partial<WorkoutSet>) {
    save((w) => Object.assign(w.exercises[ei].sets[si], patch))
  }

  async function finish() {
    await save((w) => {
      // On retire les séries non validées et les exercices vides
      w.exercises = w.exercises
        .map((e) => ({ ...e, sets: e.sets.filter((s) => s.done) }))
        .filter((e) => e.sets.length > 0)
      w.endedAt = new Date().toISOString()
    })
    navigate('/historique')
  }

  async function remove() {
    if (!confirm('Supprimer cette séance ?')) return
    await db.workouts.delete(workoutId)
    navigate('/')
  }

  return (
    <>
      <input
        className="title-input"
        value={workout.name}
        onChange={(e) => save((w) => (w.name = e.target.value))}
        aria-label="Nom de la séance"
      />
      <p className="muted">
        {formatDate(workout.startedAt)} · {formatDuration(workout.startedAt, workout.endedAt)} ·{' '}
        {doneSetsCount(workout)} séries · {formatKg(workoutVolume(workout))}
      </p>

      {workout.exercises.map((we, ei) => {
        const ex = exercisesById?.get(we.exerciseId)
        const h = history?.get(we.exerciseId)
        const prev = h?.prev
        return (
          <section key={ei} className="card">
            <div className="ex-head">
              <Link to={`/exercice/${we.exerciseId}`} className="ex-head-link">
                <ExerciseImage image={ex?.image} />
                <div className="grow">
                  <strong>{ex?.name ?? 'Exercice supprimé'}</strong>
                  {prev && (
                    <span className="muted small">
                      Dernière fois : {prev.map((s) => `${s.reps}×${s.weightKg}`).join(' · ')}
                    </span>
                  )}
                </div>
              </Link>
              <button
                className="icon-btn"
                aria-label="Retirer l'exercice"
                onClick={() => save((w) => w.exercises.splice(ei, 1))}
              >
                <X size={18} />
              </button>
            </div>
            <div className="sets">
              <div className="set-row set-head">
                <span>#</span>
                <span>Reps</span>
                <span>Kg</span>
                <span>OK</span>
                <span />
              </div>
              {we.sets.map((s, si) => (
                <div key={si} className={`set-row${s.done ? ' set-done' : ''}`}>
                  {s.done && h && h.best > 0 && e1rm(s) > h.best ? (
                    <span className="pr" title="Nouveau record">
                      <Trophy size={16} />
                    </span>
                  ) : (
                    <span className="set-num">{si + 1}</span>
                  )}
                  <input
                    type="number"
                    inputMode="numeric"
                    min={0}
                    value={s.reps}
                    onChange={(e) => updateSet(ei, si, { reps: Number(e.target.value) })}
                  />
                  <input
                    type="number"
                    inputMode="decimal"
                    min={0}
                    step={0.5}
                    value={s.weightKg}
                    onChange={(e) => updateSet(ei, si, { weightKg: Number(e.target.value) })}
                  />
                  <button
                    className={`check${s.done ? ' check-on' : ''}`}
                    aria-pressed={s.done}
                    aria-label="Série validée"
                    onClick={() => updateSet(ei, si, { done: !s.done })}
                  >
                    <Check size={18} strokeWidth={3} />
                  </button>
                  <button
                    className="icon-btn"
                    aria-label="Supprimer la série"
                    onClick={() => save((w) => w.exercises[ei].sets.splice(si, 1))}
                  >
                    −
                  </button>
                </div>
              ))}
            </div>
            <button
              className="btn"
              onClick={() =>
                save((w) => {
                  const sets = w.exercises[ei].sets
                  const lastSet = sets.at(-1) ?? { reps: 10, weightKg: 0 }
                  sets.push({ reps: lastSet.reps, weightKg: lastSet.weightKg, done: false })
                })
              }
            >
              + Série
            </button>
          </section>
        )
      })}

      <button className="btn btn-big btn-dashed" onClick={() => setPicking(true)}>
        + Ajouter un exercice
      </button>

      <div className="actions">
        {inProgress && (
          <button className="btn btn-primary btn-big" onClick={finish}>
            Terminer la séance
          </button>
        )}
        <button className="btn btn-danger" onClick={remove}>
          Supprimer la séance
        </button>
      </div>

      {picking && <ExercisePicker onPick={addExercise} onClose={() => setPicking(false)} />}
    </>
  )
}
