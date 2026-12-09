import type { Exercise } from './db'

export const SEED_EXERCISES: Exercise[] = [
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
