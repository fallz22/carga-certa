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

export * from './exercises'

export const DEFAULT_DATA: SeriesData = {
  'supino-reto': [
    { data: '01/12/2026', carga: 35, reps: 10 },
    { data: '27/11/2026', carga: 35, reps: 8 },
    { data: '22/11/2026', carga: 32.5, reps: 10 },
    { data: '18/11/2026', carga: 30, reps: 12 },
  ],
  'leg-press': [
    { data: '30/11/2026', carga: 120, reps: 12 },
    { data: '25/11/2026', carga: 110, reps: 12 },
    { data: '20/11/2026', carga: 110, reps: 10 },
  ],
  'remada-baixa': [
    { data: '28/11/2026', carga: 45, reps: 10 },
    { data: '23/11/2026', carga: 40, reps: 12 },
    { data: '19/11/2026', carga: 40, reps: 10 },
  ],
}

const SERIES_KEY = 'carga_certa_series_v1'
const EXERCISES_KEY = 'carga_certa_exercicios_v1'
const listeners = new Set<() => void>()

function isSetEntry(value: unknown): value is SetEntry {
  if (!value || typeof value !== 'object') return false
  const entry = value as Record<string, unknown>
  return typeof entry.data === 'string' && typeof entry.carga === 'number' && typeof entry.reps === 'number'
}

function createCachedReader<T>(key: string, fallback: T, parse: (raw: string) => T) {
  let cachedRaw: string | null | undefined
  let cachedValue = fallback
  return {
    read(): T {
      let raw: string | null
      try {
        raw = localStorage.getItem(key)
      } catch {
        return cachedValue
      }
      if (raw === cachedRaw) return cachedValue
      cachedRaw = raw
      try {
        cachedValue = raw ? parse(raw) : fallback
      } catch {
        cachedValue = fallback
      }
      return cachedValue
    },
    write(value: T) {
      const raw = JSON.stringify(value)
      try {
        localStorage.setItem(key, raw)
      } catch {}
      cachedRaw = raw
      cachedValue = value
      listeners.forEach((listener) => listener())
    },
  }
}

const seriesStore = createCachedReader<SeriesData>(SERIES_KEY, DEFAULT_DATA, (raw) => {
  const parsed = JSON.parse(raw) as Record<string, unknown>
  const data: SeriesData = { ...DEFAULT_DATA }
  for (const [slug, list] of Object.entries(parsed ?? {})) {
    if (!Array.isArray(list)) continue
    const entries = list.filter(isSetEntry)
    if (entries.length > 0 || !(slug in DEFAULT_DATA)) data[slug] = entries
  }
  return data
})

const EMPTY_EXERCISES: Exercise[] = []

const customExercisesStore = createCachedReader<Exercise[]>(EXERCISES_KEY, EMPTY_EXERCISES, (raw) => {
  const parsed = JSON.parse(raw) as unknown
  if (!Array.isArray(parsed)) return EMPTY_EXERCISES
  return parsed.filter(
    (item): item is Exercise =>
      !!item && typeof item.slug === 'string' && typeof item.name === 'string' && item.slug.length > 0,
  )
})

let cachedCustom: Exercise[] | undefined
let cachedAll: Exercise[] = DEFAULT_EXERCISES

function readAllExercises() {
  const custom = customExercisesStore.read()
  if (custom !== cachedCustom) {
    cachedCustom = custom
    const defaultSlugs = new Set(DEFAULT_EXERCISES.map((exercise) => exercise.slug))
    cachedAll = [...DEFAULT_EXERCISES, ...custom.filter((exercise) => !defaultSlugs.has(exercise.slug))]
  }
  return cachedAll
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  const onStorage = (event: StorageEvent) => {
    if (event.key === SERIES_KEY || event.key === EXERCISES_KEY) listener()
  }
  window.addEventListener('storage', onStorage)
  return () => {
    listeners.delete(listener)
    window.removeEventListener('storage', onStorage)
  }
}

export function useSeries(): SeriesData {
  return useSyncExternalStore(subscribe, seriesStore.read, () => DEFAULT_DATA)
}

export function useExercises(): Exercise[] {
  return useSyncExternalStore(subscribe, readAllExercises, () => DEFAULT_EXERCISES)
}

const subscribeNoop = () => () => {}

export function useHydrated() {
  return useSyncExternalStore(
    subscribeNoop,
    () => true,
    () => false,
  )
}

export function addSet(slug: ExerciseSlug, entry: SetEntry) {
  const current = seriesStore.read()
  seriesStore.write({ ...current, [slug]: [entry, ...(current[slug] ?? [])] })
}

export type AddExerciseResult = { ok: true; exercise: Exercise } | { ok: false; error: string }

export function addExercise(rawName: string): AddExerciseResult {
  const name = normalizeExerciseName(rawName)
  if (!name) return { ok: false, error: 'Informe o nome do exercício.' }
  if (name.length > EXERCISE_NAME_MAX_LENGTH) {
    return { ok: false, error: `Use no máximo ${EXERCISE_NAME_MAX_LENGTH} caracteres.` }
  }

  const all = readAllExercises()
  const baseSlug = slugify(name)
  const nameKey = baseSlug || name.toLocaleLowerCase('pt-BR')
  const isDuplicate = all.some(
    (exercise) => (slugify(exercise.name) || exercise.name.toLocaleLowerCase('pt-BR')) === nameKey,
  )
  if (isDuplicate) return { ok: false, error: 'Já existe um exercício com esse nome.' }

  const taken = new Set(all.map((exercise) => exercise.slug))
  let slug = baseSlug || `exercicio-${Date.now()}`
  for (let suffix = 2; taken.has(slug); suffix++) slug = `${baseSlug || 'exercicio'}-${suffix}`

  const exercise: Exercise = { slug, name }
  customExercisesStore.write([...customExercisesStore.read(), exercise])
  return { ok: true, exercise }
}
