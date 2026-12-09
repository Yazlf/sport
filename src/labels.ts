import type { Equipment, MuscleGroup } from './db'

export const MUSCLES: MuscleGroup[] = [
  'Pectoraux',
  'Dos',
  'Épaules',
  'Biceps',
  'Triceps',
  'Jambes',
  'Fessiers',
  'Abdos',
  'Mollets',
  'Cardio',
]

export const EQUIPMENT_LABELS: Record<Equipment, string> = {
  salle: 'Salle (machines, barres)',
  halteres: 'Haltères',
  poids_du_corps: 'Poids du corps',
  elastiques: 'Élastiques',
}
