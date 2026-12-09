import type { Exercise } from './db'

/** Images : Free Exercise DB (domaine public, Unlicense) — github.com/yuhonas/free-exercise-db */
export const EXERCISE_IMAGES: Record<string, string> = {
  'Développé couché barre': 'Barbell_Bench_Press_-_Medium_Grip',
  'Développé incliné haltères': 'Incline_Dumbbell_Press',
  'Écarté à la poulie': 'Cable_Crossover',
  Pompes: 'Pushups',
  Dips: 'Dips_-_Chest_Version',
  Tractions: 'Pullups',
  'Tirage vertical': 'Wide-Grip_Lat_Pulldown',
  'Rowing barre': 'Bent_Over_Barbell_Row',
  'Rowing haltère un bras': 'One-Arm_Dumbbell_Row',
  'Tirage horizontal poulie': 'Seated_Cable_Rows',
  'Soulevé de terre': 'Barbell_Deadlift',
  'Développé militaire': 'Standing_Military_Press',
  'Développé haltères assis': 'Seated_Dumbbell_Press',
  'Élévations latérales': 'Side_Lateral_Raise',
  'Oiseau (deltoïde arrière)': 'Reverse_Flyes',
  'Face pull': 'Face_Pull',
  'Curl barre': 'Barbell_Curl',
  'Curl haltères': 'Dumbbell_Bicep_Curl',
  'Curl marteau': 'Hammer_Curls',
  'Extension triceps poulie': 'Triceps_Pushdown',
  'Barre au front': 'EZ-Bar_Skullcrusher',
  'Extension nuque haltère': 'Standing_Dumbbell_Triceps_Extension',
  'Squat barre': 'Barbell_Squat',
  'Presse à cuisses': 'Leg_Press',
  'Fentes haltères': 'Dumbbell_Lunges',
  'Leg extension': 'Leg_Extensions',
  'Leg curl': 'Lying_Leg_Curls',
  'Squat goblet': 'Goblet_Squat',
  'Squat poids du corps': 'Bodyweight_Squat',
  'Hip thrust': 'Barbell_Hip_Thrust',
  'Soulevé de terre roumain': 'Romanian_Deadlift',
  'Mollets debout': 'Standing_Calf_Raises',
  'Gainage planche': 'Plank',
  Crunch: 'Crunches',
  'Relevé de jambes suspendu': 'Hanging_Leg_Raise',
  Rameur: 'Rowing_Stationary',
  'Corde à sauter': 'Rope_Jumping',
}

const BASE_EXERCISES: Exercise[] = [
  // Pectoraux
  { name: 'Développé couché barre', muscle: 'Pectoraux', equipment: 'salle' },
  { name: 'Développé incliné haltères', muscle: 'Pectoraux', equipment: 'halteres' },
  { name: 'Écarté à la poulie', muscle: 'Pectoraux', equipment: 'salle' },
  { name: 'Pompes', muscle: 'Pectoraux', equipment: 'poids_du_corps' },
  { name: 'Dips', muscle: 'Pectoraux', equipment: 'poids_du_corps' },
  // Dos
  { name: 'Tractions', muscle: 'Dos', equipment: 'poids_du_corps' },
  { name: 'Tirage vertical', muscle: 'Dos', equipment: 'salle' },
  { name: 'Rowing barre', muscle: 'Dos', equipment: 'salle' },
  { name: 'Rowing haltère un bras', muscle: 'Dos', equipment: 'halteres' },
  { name: 'Tirage horizontal poulie', muscle: 'Dos', equipment: 'salle' },
  { name: 'Soulevé de terre', muscle: 'Dos', equipment: 'salle' },
  // Épaules
  { name: 'Développé militaire', muscle: 'Épaules', equipment: 'salle' },
  { name: 'Développé haltères assis', muscle: 'Épaules', equipment: 'halteres' },
  { name: 'Élévations latérales', muscle: 'Épaules', equipment: 'halteres' },
  { name: 'Oiseau (deltoïde arrière)', muscle: 'Épaules', equipment: 'halteres' },
  { name: 'Face pull', muscle: 'Épaules', equipment: 'salle' },
  // Bras
  { name: 'Curl barre', muscle: 'Biceps', equipment: 'salle' },
  { name: 'Curl haltères', muscle: 'Biceps', equipment: 'halteres' },
  { name: 'Curl marteau', muscle: 'Biceps', equipment: 'halteres' },
  { name: 'Extension triceps poulie', muscle: 'Triceps', equipment: 'salle' },
  { name: 'Barre au front', muscle: 'Triceps', equipment: 'salle' },
  { name: 'Extension nuque haltère', muscle: 'Triceps', equipment: 'halteres' },
  // Jambes
  { name: 'Squat barre', muscle: 'Jambes', equipment: 'salle' },
  { name: 'Presse à cuisses', muscle: 'Jambes', equipment: 'salle' },
  { name: 'Fentes haltères', muscle: 'Jambes', equipment: 'halteres' },
  { name: 'Leg extension', muscle: 'Jambes', equipment: 'salle' },
  { name: 'Leg curl', muscle: 'Jambes', equipment: 'salle' },
  { name: 'Squat goblet', muscle: 'Jambes', equipment: 'halteres' },
  { name: 'Squat poids du corps', muscle: 'Jambes', equipment: 'poids_du_corps' },
  // Fessiers / mollets
  { name: 'Hip thrust', muscle: 'Fessiers', equipment: 'salle' },
  { name: 'Soulevé de terre roumain', muscle: 'Fessiers', equipment: 'salle' },
  { name: 'Mollets debout', muscle: 'Mollets', equipment: 'salle' },
  // Abdos
  { name: 'Gainage planche', muscle: 'Abdos', equipment: 'poids_du_corps' },
  { name: 'Crunch', muscle: 'Abdos', equipment: 'poids_du_corps' },
  { name: 'Relevé de jambes suspendu', muscle: 'Abdos', equipment: 'poids_du_corps' },
  // Cardio
  { name: 'Rameur', muscle: 'Cardio', equipment: 'salle' },
  { name: 'Corde à sauter', muscle: 'Cardio', equipment: 'poids_du_corps' },
]

export const SEED_EXERCISES: Exercise[] = BASE_EXERCISES.map((e) => ({ ...e, image: EXERCISE_IMAGES[e.name] }))
