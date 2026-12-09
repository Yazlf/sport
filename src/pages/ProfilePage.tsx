import { useLiveQuery } from 'dexie-react-hooks'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { db, DEFAULT_PROFILE, exportAll, importAll, type Equipment, type Goal, type Level, type Profile } from '../db'
import { formatDate, formatKg } from '../format'
import { EQUIPMENT_LABELS } from '../labels'

const GOALS: Record<Goal, string> = {
  masse: 'Prise de masse',
  force: 'Force',
  seche: 'Sèche / perte de gras',
  forme: 'Forme générale',
}
const LEVELS: Record<Level, string> = {
  debutant: 'Débutant (< 1 an)',
  intermediaire: 'Intermédiaire (1 à 3 ans)',
  avance: 'Avancé (> 3 ans)',
}

const optNum = (v: string) => (v === '' ? undefined : Number(v))

export default function ProfilePage() {
  const stored = useLiveQuery(() => db.profile.get(1))
  const weights = useLiveQuery(() => db.weights.orderBy('date').reverse().limit(10).toArray())
  const [newWeight, setNewWeight] = useState('')
  const [msg, setMsg] = useState('')
  const fileRef = useRef<HTMLInputElement>(null)
  // Copie locale pour une saisie fluide, synchronisée au chargement
  const [p, setP] = useState<Profile>(DEFAULT_PROFILE)
  const loaded = useRef(false)
  useEffect(() => {
    if (stored !== undefined && !loaded.current) {
      loaded.current = true
      if (stored) setP(stored)
    }
  }, [stored])

  const update = (patch: Partial<Profile>) => {
    const next = { ...p, ...patch }
    setP(next)
    return db.profile.put(next)
  }

  async function addWeight(e: FormEvent) {
    e.preventDefault()
    const w = Number(newWeight.replace(',', '.'))
    if (!w) return
    await db.weights.add({ date: new Date().toISOString(), weightKg: w })
    await update({ weightKg: w })
    setNewWeight('')
  }

  async function doExport() {
    const blob = new Blob([await exportAll()], { type: 'application/json' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `suivi-sportif-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(a.href)
  }

  async function doImport(file: File) {
    if (!confirm('Remplacer toutes les données actuelles par cette sauvegarde ?')) return
    try {
      await importAll(await file.text())
      setMsg('Sauvegarde restaurée ✔')
      setTimeout(() => location.reload(), 800)
    } catch (err) {
      setMsg(`Erreur : ${(err as Error).message}`)
    }
  }

  function toggleEquipment(eq: Equipment) {
    const set = new Set(p.equipment)
    if (set.has(eq)) set.delete(eq)
    else set.add(eq)
    update({ equipment: [...set] })
  }

  return (
    <>
      <h1>Profil</h1>
      <div className="card form">
        <label>
          Prénom
          <input value={p.name} onChange={(e) => update({ name: e.target.value })} />
        </label>
        <div className="row">
          <label>
            Sexe
            <select value={p.sex} onChange={(e) => update({ sex: e.target.value as Profile['sex'] })}>
              <option value="">–</option>
              <option value="homme">Homme</option>
              <option value="femme">Femme</option>
            </select>
          </label>
          <label>
            Année de naissance
            <input
              type="number"
              inputMode="numeric"
              value={p.birthYear ?? ''}
              onChange={(e) => update({ birthYear: optNum(e.target.value) })}
            />
          </label>
        </div>
        <div className="row">
          <label>
            Taille (cm)
            <input
              type="number"
              inputMode="numeric"
              value={p.heightCm ?? ''}
              onChange={(e) => update({ heightCm: optNum(e.target.value) })}
            />
          </label>
          <label>
            Poids actuel
            <input readOnly value={p.weightKg ? formatKg(p.weightKg) : '–'} />
          </label>
        </div>
        <label>
          Objectif
          <select value={p.goal} onChange={(e) => update({ goal: e.target.value as Goal })}>
            {Object.entries(GOALS).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
        </label>
        <label>
          Niveau
          <select value={p.level} onChange={(e) => update({ level: e.target.value as Level })}>
            {Object.entries(LEVELS).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
        </label>
        <label>
          Séances par semaine : {p.daysPerWeek}
          <input
            type="range"
            min={1}
            max={7}
            value={p.daysPerWeek}
            onChange={(e) => update({ daysPerWeek: Number(e.target.value) })}
          />
        </label>
        <fieldset>
          <legend>Matériel disponible</legend>
          {(Object.keys(EQUIPMENT_LABELS) as Equipment[]).map((eq) => (
            <label key={eq} className="check-label">
              <input type="checkbox" checked={p.equipment.includes(eq)} onChange={() => toggleEquipment(eq)} />
              {EQUIPMENT_LABELS[eq]}
            </label>
          ))}
        </fieldset>
      </div>

      <h2>Poids</h2>
      <form className="card" onSubmit={addWeight}>
        <div className="row">
          <input
            type="text"
            inputMode="decimal"
            placeholder="Poids du jour (kg)"
            value={newWeight}
            onChange={(e) => setNewWeight(e.target.value)}
          />
          <button className="btn btn-primary">Noter</button>
        </div>
      </form>
      {weights?.map((w) => (
        <div key={w.id} className="list-item row-between">
          <span>{formatDate(w.date)}</span>
          <strong>{formatKg(w.weightKg)}</strong>
        </div>
      ))}

      <h2>Sauvegarde</h2>
      <p className="muted small">
        Tes données restent sur ce téléphone. Exporte-les de temps en temps pour ne rien perdre.
      </p>
      <div className="row">
        <button className="btn" onClick={doExport}>
          Exporter
        </button>
        <button className="btn" onClick={() => fileRef.current?.click()}>
          Importer
        </button>
        <input
          ref={fileRef}
          type="file"
          accept="application/json"
          hidden
          onChange={(e) => e.target.files?.[0] && doImport(e.target.files[0])}
        />
      </div>
      {msg && <p>{msg}</p>}
    </>
  )
}
