import Dexie, { type EntityTable } from 'dexie'
import { EXERCISE_IMAGES, SEED_EXERCISES } from './seed'

export type Goal = 'masse' | 'force' | 'seche' | 'forme'
export type Level = 'debutant' | 'intermediaire' | 'avance'
export type Equipment = 'salle' | 'halteres' | 'poids_du_corps' | 'elastiques'

export interface Profile {
  id: 1
  name: string
  sex: 'homme' | 'femme' | ''
  birthYear?: number
  heightCm?: number
  weightKg?: number
  goal: Goal
  level: Level
  equipment: Equipment[]
  daysPerWeek: number
}

export interface WeightEntry {
  id?: number
  date: string // ISO
  weightKg: number
}

export type MuscleGroup =
  | 'Pectoraux'
  | 'Dos'
  | 'Épaules'
  | 'Biceps'
  | 'Triceps'
  | 'Jambes'
  | 'Fessiers'
  | 'Abdos'
  | 'Mollets'
  | 'Cardio'

export interface Exercise {
  id?: number
  name: string
  muscle: MuscleGroup
  equipment: Equipment
  custom?: boolean
  /** Clé d'image dans public/exercises (2 positions : _0 et _1) */
  image?: string
}

export interface WorkoutSet {
  reps: number
  weightKg: number
  done: boolean
}

export interface WorkoutExercise {
  exerciseId: number
  sets: WorkoutSet[]
  note?: string
}

export interface Workout {
  id?: number
  startedAt: string // ISO
  endedAt?: string // ISO, absent = séance en cours
  name: string
  exercises: WorkoutExercise[]
  note?: string
}

export const db = new Dexie('suivi-sportif') as Dexie & {
  profile: EntityTable<Profile, 'id'>
  weights: EntityTable<WeightEntry, 'id'>
  exercises: EntityTable<Exercise, 'id'>
  workouts: EntityTable<Workout, 'id'>
}

db.version(1).stores({
  profile: 'id',
  weights: '++id, date',
  exercises: '++id, name, muscle',
  workouts: '++id, startedAt, endedAt',
})

// v2 : ajout des illustrations aux exercices de base déjà enregistrés
db.version(2)
  .stores({})
  .upgrade((tx) =>
    tx
      .table('exercises')
      .toCollection()
      .modify((e: Exercise) => {
        if (!e.custom && EXERCISE_IMAGES[e.name]) e.image = EXERCISE_IMAGES[e.name]
      }),
  )

db.on('populate', (tx) => {
  tx.table('exercises').bulkAdd(SEED_EXERCISES)
})

export const DEFAULT_PROFILE: Profile = {
  id: 1,
  name: '',
  sex: '',
  goal: 'masse',
  level: 'debutant',
  equipment: ['salle'],
  daysPerWeek: 3,
}

/** Volume d'une séance = somme(reps × charge) des séries validées */
export function workoutVolume(w: Workout): number {
  return w.exercises.reduce(
    (acc, ex) => acc + ex.sets.filter((s) => s.done).reduce((a, s) => a + s.reps * s.weightKg, 0),
    0,
  )
}

export function doneSetsCount(w: Workout): number {
  return w.exercises.reduce((acc, ex) => acc + ex.sets.filter((s) => s.done).length, 0)
}

/** Sauvegarde complète en JSON (les données ne vivent que sur le téléphone) */
export async function exportAll(): Promise<string> {
  const [profile, weights, exercises, workouts] = await Promise.all([
    db.profile.toArray(),
    db.weights.toArray(),
    db.exercises.toArray(),
    db.workouts.toArray(),
  ])
  return JSON.stringify(
    { app: 'suivi-sportif', version: 1, exportedAt: new Date().toISOString(), profile, weights, exercises, workouts },
    null,
    2,
  )
}

export async function importAll(json: string): Promise<void> {
  const data = JSON.parse(json)
  if (data?.app !== 'suivi-sportif') throw new Error("Ce fichier n'est pas une sauvegarde de l'app.")
  await db.transaction('rw', [db.profile, db.weights, db.exercises, db.workouts], async () => {
    await Promise.all([db.profile.clear(), db.weights.clear(), db.exercises.clear(), db.workouts.clear()])
    await db.profile.bulkAdd(data.profile ?? [])
    await db.weights.bulkAdd(data.weights ?? [])
    await db.exercises.bulkAdd(data.exercises ?? [])
    await db.workouts.bulkAdd(data.workouts ?? [])
  })
}
