import { useLiveQuery } from 'dexie-react-hooks'
import { useState } from 'react'
import { db, type Exercise } from '../db'
import ExerciseImage from './ExerciseImage'

interface Props {
  onPick: (ex: Exercise) => void
  onClose: () => void
}

export default function ExercisePicker({ onPick, onClose }: Props) {
  const [q, setQ] = useState('')
  const exercises = useLiveQuery(() => db.exercises.orderBy('name').toArray(), [])
  const needle = q.trim().toLowerCase()
  const filtered = (exercises ?? []).filter(
    (e) => !needle || e.name.toLowerCase().includes(needle) || e.muscle.toLowerCase().includes(needle),
  )
  const groups = Map.groupBy(filtered, (e) => e.muscle)

  return (
    <div className="sheet-backdrop" onClick={onClose}>
      <div className="sheet" onClick={(e) => e.stopPropagation()}>
        <div className="sheet-head">
          <input
            autoFocus
            placeholder="Rechercher un exercice ou un muscle"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
          <button className="btn" onClick={onClose}>
            Fermer
          </button>
        </div>
        <div className="sheet-body">
          {[...groups.entries()].map(([muscle, list]) => (
            <div key={muscle}>
              <h3>{muscle}</h3>
              {list.map((ex) => (
                <button key={ex.id} className="list-item list-item-img" onClick={() => onPick(ex)}>
                  <ExerciseImage image={ex.image} />
                  <span>{ex.name}</span>
                </button>
              ))}
            </div>
          ))}
          {filtered.length === 0 && <p className="muted">Aucun résultat. Ajoute-le depuis l'onglet Exercices.</p>}
        </div>
      </div>
    </div>
  )
}
