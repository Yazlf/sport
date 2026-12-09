export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' })
}

export function formatDuration(startIso: string, endIso?: string): string {
  const ms = (endIso ? new Date(endIso) : new Date()).getTime() - new Date(startIso).getTime()
  const min = Math.max(0, Math.round(ms / 60000))
  if (min < 60) return `${min} min`
  return `${Math.floor(min / 60)} h ${String(min % 60).padStart(2, '0')}`
}

export function formatKg(n: number): string {
  return `${n.toLocaleString('fr-FR', { maximumFractionDigits: 1 })} kg`
}

export function defaultWorkoutName(date = new Date()): string {
  const h = date.getHours()
  const moment = h < 12 ? 'du matin' : h < 18 ? "de l'après-midi" : 'du soir'
  return `Séance ${moment}`
}
