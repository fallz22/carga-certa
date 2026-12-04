'use client'

import { useSyncExternalStore } from 'react'
import { EXERCISES, type ExerciseSlug, type SeriesData, type SetEntry } from './exercises'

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

const STORAGE_KEY = 'carga_certa_series_v1'
const listeners = new Set<() => void>()
let cachedRaw: string | null | undefined
let cachedData: SeriesData = DEFAULT_DATA

function readData(): SeriesData {
  let raw: string | null = null
  try {
    raw = localStorage.getItem(STORAGE_KEY)
  } catch {
    return cachedData
  }
  if (raw === cachedRaw) return cachedData
  cachedRaw = raw
  try {
    const parsed = raw ? (JSON.parse(raw) as Partial<SeriesData>) : null
    cachedData = { ...DEFAULT_DATA }
    if (parsed) {
      for (const { slug } of EXERCISES) {
        const list = parsed[slug]
        if (Array.isArray(list) && list.length > 0) cachedData[slug] = list
      }
    }
  } catch {
    cachedData = DEFAULT_DATA
  }
  return cachedData
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  const onStorage = (event: StorageEvent) => {
    if (event.key === STORAGE_KEY) listener()
  }
  window.addEventListener('storage', onStorage)
  return () => {
    listeners.delete(listener)
    window.removeEventListener('storage', onStorage)
  }
}

export function useSeries(): SeriesData {
  return useSyncExternalStore(subscribe, readData, () => DEFAULT_DATA)
}

export function addSet(slug: ExerciseSlug, entry: SetEntry) {
  const current = readData()
  const next: SeriesData = { ...current, [slug]: [entry, ...current[slug]] }
  const raw = JSON.stringify(next)
  try {
    localStorage.setItem(STORAGE_KEY, raw)
  } catch {}
  cachedRaw = raw
  cachedData = next
  listeners.forEach((listener) => listener())
}
