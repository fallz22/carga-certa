'use client'

import { useState } from 'react'
import Link from 'next/link'
import { CheckCircle2, Plus } from 'lucide-react'
import { AppHeader } from '@/components/app-header'
import { formatSet, useExercises, useSeries, type ExerciseSlug } from '@/lib/store'

export function HistoryView({ initialSlug, saved }: { initialSlug: ExerciseSlug; saved: boolean }) {
  const [slug, setSlug] = useState<ExerciseSlug>(initialSlug)
  const series = useSeries()
  const exercises = useExercises()
  const items = series[slug] ?? []
  const showSaved = saved && slug === initialSlug && items.length > 0
  const tabs = exercises.filter(
    (exercise) => (series[exercise.slug]?.length ?? 0) > 0 || exercise.slug === slug,
  )
  const exerciseName = exercises.find((exercise) => exercise.slug === slug)?.name ?? ''

  return (
    <>
      <AppHeader
        title="Histórico"
        subtitle={exerciseName}
        backHref="/"
        backLabel="Voltar para o início"
        trailing={
          <Link
            href={`/registrar-serie?exercicio=${encodeURIComponent(slug)}`}
            className="inline-flex min-h-11 shrink-0 items-center justify-center gap-1 rounded-full bg-secondary-container px-4 text-label-lg font-semibold text-on-secondary-container transition-colors duration-100 hover:bg-surface-high focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary active:scale-[0.98]"
          >
            <Plus className="size-[18px]" aria-hidden="true" />
            Nova
          </Link>
        }
      />

      <main className="flex flex-1 flex-col gap-4 px-4 pt-6 pb-28">
        {showSaved && (
          <div
            role="status"
            className="flex items-center gap-2 rounded-lg bg-secondary-container px-4 py-2 text-on-secondary-container animate-in fade-in slide-in-from-top-1 duration-200"
          >
            <CheckCircle2 className="size-5 shrink-0" aria-hidden="true" />
            <span className="text-label-lg font-semibold">Série salva no topo do histórico</span>
          </div>
        )}

        <div
          role="tablist"
          aria-label="Filtrar por exercício"
          className="-mx-4 flex gap-1 overflow-x-auto px-4 pb-1 [scrollbar-width:none]"
        >
          {tabs.map((exercise) => {
            const active = exercise.slug === slug
            return (
              <button
                key={exercise.slug}
                type="button"
                role="tab"
                aria-selected={active}
                aria-controls="history-list"
                onClick={() => setSlug(exercise.slug)}
                className={`min-h-11 min-w-[calc((100%-8px)/3)] shrink-0 whitespace-nowrap rounded-full px-4 text-label-sm font-semibold transition-colors duration-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                  active
                    ? 'bg-primary text-on-primary'
                    : 'border border-outline-variant bg-surface-lowest text-on-surface-variant hover:bg-surface-low'
                }`}
              >
                {exercise.name}
              </button>
            )
          })}
        </div>

        <div className="flex items-center justify-between">
          <h2 className="font-display text-headline font-bold text-on-surface">Séries registradas</h2>
          <span className="text-label-sm font-semibold tabular-nums text-on-surface-variant">
            {items.length} {items.length === 1 ? 'série' : 'séries'}
          </span>
        </div>

        <ul id="history-list" role="tabpanel" className="flex w-full flex-col gap-2">
          {items.length === 0 && (
            <li className="rounded-lg border border-dashed border-outline-variant bg-surface-lowest p-4 text-body text-on-surface-variant">
              Nenhuma série registrada
            </li>
          )}
          {items.map((item, index) => {
            const isNew = index === 0 && showSaved
            return (
              <li
                key={`${item.data}-${item.carga}-${item.reps}-${index}`}
                className={`flex items-center justify-between gap-4 rounded-lg bg-surface-lowest p-4 ${
                  isNew ? 'border-2 border-primary' : 'border border-outline-variant'
                }`}
              >
                <div className="flex flex-col gap-1">
                  <span className="font-mono text-mono-md font-bold tabular-nums text-on-surface">{formatSet(item)}</span>
                  <span className="text-body tabular-nums text-on-surface-variant">
                    {isNew ? `Hoje, ${item.data}` : item.data}
                  </span>
                </div>
                {index === 0 && (
                  <span
                    className={`shrink-0 rounded-full px-2 py-1 text-label-sm font-semibold ${
                      isNew ? 'bg-primary text-on-primary' : 'bg-surface-low text-on-surface-variant'
                    }`}
                  >
                    {isNew ? 'Novo' : 'Mais recente'}
                  </span>
                )}
              </li>
            )
          })}
        </ul>
      </main>
    </>
  )
}
