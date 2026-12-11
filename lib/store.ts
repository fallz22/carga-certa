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

export type Profile = { name: string; weightIncrement: number }

const STORAGE_KEY = 'carga-certa:v1'
const DEFAULT_PROFILE: Profile = { name: '', weightIncrement: 2.5 }
const EMPTY_SERIES: SeriesData = {}

type State = { exercises: Exercise[]; series: SeriesData; profile: Profile }

let state: State = { exercises: DEFAULT_EXERCISES, series: EMPTY_SERIES, profile: DEFAULT_PROFILE }
let loaded = false

const listeners = new Set<() => void>()

function isValidEntry(value: unknown): value is SetEntry {
  if (!value || typeof value !== 'object') return false
  const entry = value as SetEntry
  return typeof entry.data === 'string' && Number.isFinite(entry.carga) && Number.isInteger(entry.reps)
}

function load() {
  if (loaded || typeof window === 'undefined') return
  loaded = true
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return
    const parsed = JSON.parse(raw) as Partial<State>
    const exercises = Array.isArray(parsed.exercises)
      ? parsed.exercises.filter(
          (item): item is Exercise => typeof item?.slug === 'string' && typeof item?.name === 'string',
        )
      : DEFAULT_EXERCISES
    const series: SeriesData = {}
    if (parsed.series && typeof parsed.series === 'object') {
      for (const [slug, entries] of Object.entries(parsed.series)) {
        if (Array.isArray(entries)) series[slug] = entries.filter(isValidEntry)
      }
    }
    state = {
      exercises: exercises.length ? exercises : DEFAULT_EXERCISES,
      series,
      profile: { ...DEFAULT_PROFILE, ...(parsed.profile ?? {}) },
    }
  } catch {
    // Corrupted storage: start from defaults.
  }
}

function commit(next: State) {
  state = next
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch {
    // Storage full or unavailable: keep the in-memory state.
  }
  listeners.forEach((listener) => listener())
}

function subscribe(listener: () => void) {
  load()
  listeners.add(listener)
  const onStorage = (event: StorageEvent) => {
    if (event.key !== STORAGE_KEY) return
    loaded = false
    load()
    listener()
  }
  window.addEventListener('storage', onStorage)
  return () => {
    listeners.delete(listener)
    window.removeEventListener('storage', onStorage)
  }
}

function getSnapshot() {
  load()
  return state
}

const serverState: State = { exercises: DEFAULT_EXERCISES, series: EMPTY_SERIES, profile: DEFAULT_PROFILE }
const getServerSnapshot = () => serverState

function useStore() {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)
}

export function useSeries(): SeriesData {
  return useStore().series
}

export function useExercises(): Exercise[] {
  return useStore().exercises
}

export function useProfile(): Profile {
  return useStore().profile
}

export function useHydrated() {
  return useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  )
}

export function addSet(slug: ExerciseSlug, entry: SetEntry) {
  if (!state.exercises.some((item) => item.slug === slug)) return
  commit({ ...state, series: { ...state.series, [slug]: [entry, ...(state.series[slug] ?? [])] } })
}

export function removeSet(slug: ExerciseSlug, index: number) {
  const list = state.series[slug] ?? []
  commit({ ...state, series: { ...state.series, [slug]: list.filter((_, i) => i !== index) } })
}

export function updateProfile(patch: Partial<Profile>) {
  commit({ ...state, profile: { ...state.profile, ...patch } })
}

export function resetData() {
  commit({ exercises: DEFAULT_EXERCISES, series: {}, profile: state.profile })
}

export function exportData() {
  return JSON.stringify(state, null, 2)
}

export type AddExerciseResult = { ok: true; exercise: Exercise } | { ok: false; error: string }

export async function addExercise(rawName: string): Promise<AddExerciseResult> {
  const name = normalizeExerciseName(rawName)
  if (!name) return { ok: false, error: 'Informe o nome do exercício.' }
  if (name.length > EXERCISE_NAME_MAX_LENGTH) {
    return { ok: false, error: `Use no máximo ${EXERCISE_NAME_MAX_LENGTH} caracteres.` }
  }

  const baseSlug = slugify(name)
  const nameKey = baseSlug || name.toLocaleLowerCase('pt-BR')
  const isDuplicate = state.exercises.some(
    (exercise) => (slugify(exercise.name) || exercise.name.toLocaleLowerCase('pt-BR')) === nameKey,
  )
  if (isDuplicate) return { ok: false, error: 'Já existe um exercício com esse nome.' }

  const taken = new Set(state.exercises.map((exercise) => exercise.slug))
  let slug = baseSlug || `exercicio-${Date.now()}`
  for (let suffix = 2; taken.has(slug); suffix++) slug = `${baseSlug || 'exercicio'}-${suffix}`

  const exercise = { slug, name }
  commit({ ...state, exercises: [...state.exercises, exercise] })
  return { ok: true, exercise }
}
