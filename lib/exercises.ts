export type SetEntry = { data: string; carga: number; reps: number }
export type ExerciseSlug = string
export type Exercise = { slug: ExerciseSlug; name: string }
export type SeriesData = Record<ExerciseSlug, SetEntry[]>

export const DEFAULT_EXERCISES: Exercise[] = [
  { slug: 'supino-reto', name: 'Supino reto' },
  { slug: 'leg-press', name: 'Leg press' },
  { slug: 'remada-baixa', name: 'Remada baixa' },
]

export const EXERCISE_NAME_MAX_LENGTH = 40

export function slugify(value: string) {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

export function normalizeExerciseName(value: string) {
  return value.trim().replace(/\s+/g, ' ')
}

export function formatWeight(value: number) {
  return String(value).replace('.', ',')
}

export function formatSet(entry: Pick<SetEntry, 'carga' | 'reps'>) {
  return `${formatWeight(entry.carga)} kg × ${entry.reps} ${entry.reps === 1 ? 'repetição' : 'repetições'}`
}

export function todayLabel(withYear = true) {
  const now = new Date()
  const day = String(now.getDate()).padStart(2, '0')
  const month = String(now.getMonth() + 1).padStart(2, '0')
  return withYear ? `${day}/${month}/${now.getFullYear()}` : `${day}/${month}`
}
