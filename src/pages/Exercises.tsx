import { useLiveQuery } from 'dexie-react-hooks'
import { useState, type FormEvent } from 'react'
import { X } from 'lucide-react'
import { Link } from 'react-router-dom'
import ExerciseImage from '../components/ExerciseImage'
import { db, type Equipment, type MuscleGroup } from '../db'
import { EQUIPMENT_LABELS, MUSCLES } from '../labels'

export default function Exercises() {
  const exercises = useLiveQuery(() => db.exercises.orderBy('name').toArray())
  const [name, setName] = useState('')
  const [muscle, setMuscle] = useState<MuscleGroup>('Pectoraux')
  const [equipment, setEquipment] = useState<Equipment>('salle')

  async function add(e: FormEvent) {
    e.preventDefault()
    if (!name.trim()) return
    await db.exercises.add({ name: name.trim(), muscle, equipment, custom: true })
    setName('')
  }

  const groups = Map.groupBy(exercises ?? [], (e) => e.muscle)

  return (
    <>
      <h1>Exercices</h1>
      <form className="card" onSubmit={add}>
        <strong>Ajouter un exercice</strong>
        <input placeholder="Nom" value={name} onChange={(e) => setName(e.target.value)} />
        <div className="row">
          <select value={muscle} onChange={(e) => setMuscle(e.target.value as MuscleGroup)}>
            {MUSCLES.map((m) => (
              <option key={m}>{m}</option>
            ))}
          </select>
          <select value={equipment} onChange={(e) => setEquipment(e.target.value as Equipment)}>
            {Object.entries(EQUIPMENT_LABELS).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
        </div>
        <button className="btn btn-primary">Ajouter</button>
      </form>

      {MUSCLES.filter((m) => groups.has(m)).map((m) => (
        <section key={m}>
          <h2>{m}</h2>
          {groups.get(m)!.map((ex) => (
            <div key={ex.id} className="list-item list-item-img">
              <Link to={`/exercice/${ex.id}`} className="ex-head-link">
                <ExerciseImage image={ex.image} />
                <span className="grow">
                  {ex.name}
                  <span className="muted small block">{EQUIPMENT_LABELS[ex.equipment]}</span>
                </span>
              </Link>
              {ex.custom && (
                <button
                  className="icon-btn"
                  aria-label="Supprimer"
                  onClick={() => confirm(`Supprimer « ${ex.name} » ?`) && db.exercises.delete(ex.id!)}
                >
                  <X size={18} />
                </button>
              )}
            </div>
          ))}
        </section>
      ))}
    </>
  )
}
