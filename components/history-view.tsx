'use client'

import { useState } from 'react'
import Link from 'next/link'
import { CheckCircle2, Plus, Trophy } from 'lucide-react'
import { AppHeader } from '@/components/app-header'
import { formatSet, formatWeight, useExercises, useSeries, type ExerciseSlug } from '@/lib/store'

export function HistoryView({ initialSlug, saved }: { initialSlug: ExerciseSlug; saved: boolean }) {
  const [slug, setSlug] = useState<ExerciseSlug>(initialSlug)
  const series = useSeries()
  const exercises = useExercises()
  const items = series[slug] ?? []
  const showSaved = saved && slug === initialSlug && items.length > 0
  const exerciseName = exercises.find((exercise) => exercise.slug === slug)?.name ?? 'Exercício'
  const maximum = items.reduce((max, item) => Math.max(max, item.carga), 0)

  return (
    <main className="app-content flex-1">
      <AppHeader
        title="Evolução e histórico"
        subtitle={exerciseName}
        trailing={<Link href={`/registrar-serie?exercicio=${encodeURIComponent(slug)}`} className="inline-flex min-h-11 shrink-0 items-center justify-center gap-1 rounded-full bg-primary px-4 text-label-lg font-semibold text-on-primary transition-colors hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"><Plus className="size-[18px]" aria-hidden="true" /> Nova série</Link>}
      />

      <div className="flex flex-col gap-6 pt-6">
        {showSaved && <div role="status" className="flex items-center gap-2 rounded-md border border-secondary bg-secondary-container px-4 py-3 text-label-lg font-semibold text-on-secondary-container"><CheckCircle2 className="size-5 shrink-0" aria-hidden="true" /> Série salva no topo do histórico</div>}

        <div role="tablist" aria-label="Filtrar por exercício" className="flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none]">
          {exercises.map((exercise) => {
            const active = exercise.slug === slug
            return <button key={exercise.slug} type="button" role="tab" aria-selected={active} onClick={() => setSlug(exercise.slug)} className={`min-h-11 shrink-0 rounded-full px-4 text-label-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${active ? 'bg-primary text-on-primary' : 'border border-outline-variant bg-surface-container text-on-surface-variant hover:bg-surface-high hover:text-on-surface'}`}>{exercise.name}</button>
          })}
        </div>

        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
          <article className="surface-card flex flex-col gap-4 p-6 lg:col-span-5">
            <div className="flex items-center justify-between gap-3">
              <span className="text-label-sm font-semibold uppercase tracking-wider text-on-surface-variant">Carga máxima registrada</span>
              <Trophy className="size-5 text-secondary" aria-hidden="true" />
            </div>
            <p className="font-mono text-mono-lg tabular-nums text-primary">{items.length ? `${formatWeight(maximum)} kg` : '—'}</p>
            <div className="flex items-center justify-between border-t border-outline-variant pt-3">
              <span className="text-body text-on-surface-variant">Total de séries</span>
              <span className="text-label-lg tabular-nums text-on-surface">{items.length} {items.length === 1 ? 'série' : 'séries'}</span>
            </div>
          </article>

          <section className="flex flex-col gap-4 lg:col-span-7">
            <div className="flex items-center justify-between"><h2 className="text-headline font-semibold text-on-surface">Séries registradas</h2><span className="text-label-sm text-on-surface-variant">Mais recente primeiro</span></div>
            <ul id="history-list" role="tabpanel" className="flex flex-col gap-3">
              {items.length === 0 && <li className="rounded-lg border border-dashed border-outline-variant bg-surface-container p-6 text-body text-on-surface-variant">Nenhuma série registrada para este exercício.</li>}
              {items.map((item, index) => {
                const isNew = index === 0 && showSaved
                return <li key={`${item.data}-${item.carga}-${item.reps}-${index}`} className={`flex items-center justify-between gap-4 rounded-lg bg-surface-container p-4 ${isNew ? 'border-2 border-primary' : 'border border-outline-variant'}`}>
                  <div className="flex flex-col gap-1"><span className="font-mono text-mono-md font-bold tabular-nums text-on-surface">{formatSet(item)}</span><span className="text-body tabular-nums text-on-surface-variant">{isNew ? `Hoje, ${item.data}` : item.data}</span></div>
                  {index === 0 && <span className={`shrink-0 rounded-full px-2 py-1 text-label-sm font-semibold ${isNew ? 'bg-primary text-on-primary' : 'bg-surface-low text-on-surface-variant'}`}>{isNew ? 'Novo' : 'Mais recente'}</span>}
                </li>
              })}
            </ul>
          </section>
        </div>
      </div>
    </main>
  )
}
