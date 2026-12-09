import type { Workout, WorkoutSet } from './db'

/** 1RM estimé (formule d'Epley). Pour 1 rép, c'est la charge elle-même. */
export function e1rm(s: Pick<WorkoutSet, 'reps' | 'weightKg'>): number {
  if (s.reps <= 0 || s.weightKg <= 0) return 0
  if (s.reps === 1) return s.weightKg
  return s.weightKg * (1 + s.reps / 30)
}

export interface ExercisePoint {
  workoutId: number
  date: string
  maxWeight: number
  e1rm: number
  volume: number
  reps: number // total reps (utile pour le poids du corps)
  bestSet: WorkoutSet
  sets: WorkoutSet[]
}

/** Une entrée par séance terminée où l'exercice a été fait (ordre chronologique). */
export function exerciseHistory(exerciseId: number, workouts: Workout[]): ExercisePoint[] {
  const points: ExercisePoint[] = []
  for (const w of workouts) {
    if (!w.endedAt) continue
    const sets = w.exercises.filter((e) => e.exerciseId === exerciseId).flatMap((e) => e.sets.filter((s) => s.done))
    if (!sets.length) continue
    const bestSet = sets.reduce((a, b) => (e1rm(b) > e1rm(a) || (e1rm(a) === 0 && b.reps > a.reps) ? b : a))
    points.push({
      workoutId: w.id!,
      date: w.startedAt,
      maxWeight: Math.max(...sets.map((s) => s.weightKg)),
      e1rm: Math.max(...sets.map(e1rm)),
      volume: sets.reduce((a, s) => a + s.reps * s.weightKg, 0),
      reps: sets.reduce((a, s) => a + s.reps, 0),
      bestSet,
      sets,
    })
  }
  return points.sort((a, b) => a.date.localeCompare(b.date))
}

export interface Records {
  maxWeight?: ExercisePoint
  e1rm?: ExercisePoint
  volume?: ExercisePoint
  reps?: ExercisePoint
  sessions: number
}

export function records(points: ExercisePoint[]): Records {
  const best = (k: 'maxWeight' | 'e1rm' | 'volume' | 'reps') =>
    points.reduce<ExercisePoint | undefined>((a, p) => (!a || p[k] > a[k] ? p : a), undefined)
  return {
    maxWeight: best('maxWeight'),
    e1rm: best('e1rm'),
    volume: best('volume'),
    reps: best('reps'),
    sessions: points.length,
  }
}

/** Meilleur 1RM estimé avant une date donnée (pour détecter un record en séance). */
export function bestE1rmBefore(exerciseId: number, workouts: Workout[], beforeIso: string): number {
  return exerciseHistory(
    exerciseId,
    workouts.filter((w) => w.startedAt < beforeIso),
  ).reduce((m, p) => Math.max(m, p.e1rm), 0)
}

/** Variation en % entre la moyenne des 2 premières et des 2 dernières séances. */
export function trendPct(values: number[]): number | undefined {
  if (values.length < 3) return undefined
  const first = (values[0] + values[1]) / 2
  const last = (values.at(-1)! + values.at(-2)!) / 2
  if (!first) return undefined
  return ((last - first) / first) * 100
}
