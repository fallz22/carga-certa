
'use client'

import { useSyncExternalStore } from 'react'
import {
  DEFAULT_EXERCISES,
  EXERCISE_NAME_MAX_LENGTH,
  normalizeExerciseName,
  slugify,
  type Exercise,
  type ExerciseSlug,
  type SeriesData,
  type SetEntry,
} from './exercises'

import {
  supabase,
  type ExerciseRow,
  type WorkoutSetRow,
} from './supabase'

export * from './exercises'

export const DEFAULT_DATA: SeriesData = {}

const listeners = new Set<() => void>()

// ---- Shared state ----

let exercisesById = new Map<string, Exercise>()
let seriesByExerciseId = new Map<string, SetEntry[]>()
let loadError: string | null = null
let loaded = false
let loading: Promise<void> | null = null

// ---- Cached snapshots ----

let cachedSeries: SeriesData = DEFAULT_DATA
let cachedExercises: Exercise[] = DEFAULT_EXERCISES

function updateSnapshots() {
  const data: SeriesData = {}

  for (const [exerciseId, entries] of seriesByExerciseId) {
    const exercise = exercisesById.get(exerciseId)

    if (exercise) {
      data[exercise.slug] = entries
    }
  }

  cachedSeries = data

  const custom: Exercise[] = []

  const defaults = DEFAULT_EXERCISES.filter((exercise) =>
    [...exercisesById.values()].some(
      (item) => item.slug === exercise.slug,
    ),
  )

  for (const exercise of exercisesById.values()) {
    if (!defaults.some((item) => item.slug === exercise.slug)) {
      custom.push(exercise)
    }
  }

  cachedExercises = [...defaults, ...custom]
}

function notify() {
  updateSnapshots()
  listeners.forEach((listener) => listener())
}

function subscribe(listener: () => void) {
  listeners.add(listener)

  return () => {
    listeners.delete(listener)
  }
}

// Return stable references instead of creating new objects.

function snapshotSeries(): SeriesData {
  return cachedSeries
}

function snapshotExercises(): Exercise[] {
  return cachedExercises
}

const getServerSnapshotDefault = () => DEFAULT_DATA
const getServerSnapshotExercises = () => DEFAULT_EXERCISES

// ---- Load data from Supabase ----

async function fetchAll() {
  const { data: exerciseRows, error: exercisesError } =
    await supabase
      .from('exercises')
      .select('id, slug, name, is_default')
      .order('created_at', { ascending: true })

  if (exercisesError) {
    loadError = 'Não foi possível carregar os exercícios.'
    notify()
    return
  }

  const rows = (exerciseRows ?? []) as ExerciseRow[]

  exercisesById = new Map(
    rows.map((row) => [
      row.id,
      {
        slug: row.slug,
        name: row.name,
      },
    ]),
  )

  const { data: setRows, error: setsError } =
    await supabase
      .from('workout_sets')
      .select('id, exercise_id, performed_on, weight_kg, reps')
      .order('performed_on', { ascending: false })
      .order('created_at', { ascending: false })

  if (setsError) {
    loadError = 'Não foi possível carregar o histórico de séries.'
  } else {
    loadError = null

    const grouped = new Map<string, SetEntry[]>()

    for (const row of (setRows ?? []) as WorkoutSetRow[]) {
      const list = grouped.get(row.exercise_id) ?? []

      list.push({
        data: formatDateLabel(row.performed_on),
        carga: Number(row.weight_kg),
        reps: row.reps,
      })

      grouped.set(row.exercise_id, list)
    }

    seriesByExerciseId = grouped
  }

  loaded = true
  notify()
}

function formatDateLabel(isoDate: string) {
  const [year, month, day] = isoDate.split('-')
  return `${day}/${month}/${year}`
}

function parseDateLabel(label: string) {
  const [day, month, year] = label.split('/')
  return `${year}-${month}-${day}`
}

function ensureLoaded() {
  if (!loaded && !loading) {
    loading = fetchAll().finally(() => {
      loading = null
    })
  }

  return loading
}

if (typeof window !== 'undefined') {
  void ensureLoaded()
}

// ---- React hooks ----

export function useSeries(): SeriesData {
  return useSyncExternalStore(
    subscribe,
    snapshotSeries,
    getServerSnapshotDefault,
  )
}

export function useExercises(): Exercise[] {
  return useSyncExternalStore(
    subscribe,
    snapshotExercises,
    getServerSnapshotExercises,
  )
}

const subscribeHydration = () => () => {}
const getClientHydration = () => true
const getServerHydration = () => false

export function useHydrated() {
  return useSyncExternalStore(
    subscribeHydration,
    getClientHydration,
    getServerHydration,
  )
}

export function useLoadError(): string | null {
  return useSyncExternalStore(
    subscribe,
    () => loadError,
    () => null,
  )
}

export function useDataLoaded(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => loaded,
    () => false,
  )
}

export function retryLoad() {
  loadError = null
  loaded = false

  notify()
  void ensureLoaded()
}

// ---- Mutations ----

export function addSet(
  slug: ExerciseSlug,
  entry: SetEntry,
) {
  const exercise = [...exercisesById.values()].find(
    (item) => item.slug === slug,
  )

  if (!exercise) return

  const exerciseId = [...exercisesById.entries()].find(
    ([, item]) => item.slug === slug,
  )?.[0]

  if (!exerciseId) return

  seriesByExerciseId = new Map(seriesByExerciseId).set(
    exerciseId,
    [
      entry,
      ...(seriesByExerciseId.get(exerciseId) ?? []),
    ],
  )

  notify()

  void supabase
    .from('workout_sets')
    .insert({
      exercise_id: exerciseId,
      performed_on: parseDateLabel(entry.data),
      weight_kg: entry.carga,
      reps: entry.reps,
    })
    .then(({ error }) => {
      if (error) {
        loadError =
          'Não foi possível salvar a série. Tente novamente.'

        notify()
        void fetchAll()
      }
    })
}

export type AddExerciseResult =
  | { ok: true; exercise: Exercise }
  | { ok: false; error: string }

export async function addExercise(
  rawName: string,
): Promise<AddExerciseResult> {
  const name = normalizeExerciseName(rawName)

  if (!name) {
    return {
      ok: false,
      error: 'Informe o nome do exercício.',
    }
  }

  if (name.length > EXERCISE_NAME_MAX_LENGTH) {
    return {
      ok: false,
      error: `Use no máximo ${EXERCISE_NAME_MAX_LENGTH} caracteres.`,
    }
  }

  const all = [...exercisesById.values()]
  const baseSlug = slugify(name)

  const nameKey =
    baseSlug || name.toLocaleLowerCase('pt-BR')

  const isDuplicate = all.some(
    (exercise) =>
      (
        slugify(exercise.name) ||
        exercise.name.toLocaleLowerCase('pt-BR')
      ) === nameKey,
  )

  if (isDuplicate) {
    return {
      ok: false,
      error: 'Já existe um exercício com esse nome.',
    }
  }

  const taken = new Set(
    all.map((exercise) => exercise.slug),
  )

  let slug = baseSlug || `exercicio-${Date.now()}`

  for (let suffix = 2; taken.has(slug); suffix++) {
    slug = `${baseSlug || 'exercicio'}-${suffix}`
  }

  const { data, error } = await supabase
    .from('exercises')
    .insert({ slug, name })
    .select('id, slug, name')
    .single()

  if (error || !data) {
    return {
      ok: false,
      error: 'Não foi possível salvar o exercício. Tente novamente.',
    }
  }

  const row = data as Pick<
    ExerciseRow,
    'id' | 'slug' | 'name'
  >

  exercisesById = new Map(exercisesById).set(
    row.id,
    {
      slug: row.slug,
      name: row.name,
    },
  )

  notify()

  return {
    ok: true,
    exercise: {
      slug: row.slug,
      name: row.name,
    },
  }
}
