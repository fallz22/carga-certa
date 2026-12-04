export type SetEntry = { data: string; carga: number; reps: number }
export type ExerciseSlug = 'supino-reto' | 'leg-press' | 'remada-baixa'
export type SeriesData = Record<ExerciseSlug, SetEntry[]>

export const EXERCISES: { slug: ExerciseSlug; name: string }[] = [
  { slug: 'supino-reto', name: 'Supino reto' },
  { slug: 'leg-press', name: 'Leg press' },
  { slug: 'remada-baixa', name: 'Remada baixa' },
]

export function isExerciseSlug(value: string | undefined): value is ExerciseSlug {
  return EXERCISES.some((exercise) => exercise.slug === value)
}

export function exerciseName(slug: ExerciseSlug) {
  return EXERCISES.find((exercise) => exercise.slug === slug)?.name ?? slug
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
