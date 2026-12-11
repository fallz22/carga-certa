'use client'

import { useState } from 'react'
import Link from 'next/link'
import { ChevronRight } from 'lucide-react'
import { formatSet, useExercises, useLoadError, useSeries } from '@/lib/store'

type Filter = 'Todos' | 'Peito' | 'Pernas' | 'Costas' | 'Outro'

const categoryBySlug: Record<string, Filter> = {
  'supino-reto': 'Peito',
  'leg-press': 'Pernas',
  'remada-baixa': 'Costas',
}

function categoryFor(slug: string): Filter {
  return categoryBySlug[slug] ?? 'Outro'
}

export function ExerciseList() {
  const series = useSeries()
  const exercises = useExercises()
  const error = useLoadError()
  const [filter, setFilter] = useState<Filter>('Todos')
  const filters: Filter[] = ['Todos', 'Peito', 'Pernas', 'Costas']
  const visible = exercises.filter((exercise) => filter === 'Todos' || categoryFor(exercise.slug) === filter)

  return (
    <section aria-label="Lista de exercícios" className="flex flex-col gap-5">
      {error && <p role="alert" className="rounded-md border border-error bg-error-container px-4 py-3 text-body text-on-error-container">{error}</p>}
      <div role="tablist" aria-label="Filtrar por grupo muscular" className="flex flex-wrap gap-2">
        {filters.map((item) => {
          const active = item === filter
          return <button key={item} type="button" role="tab" aria-selected={active} onClick={() => setFilter(item)} className={`min-h-10 rounded-full px-4 text-label-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${active ? 'bg-primary text-on-primary' : 'border border-outline-variant bg-surface-container text-on-surface-variant hover:bg-surface-high hover:text-on-surface'}`}>{item}</button>
        })}
      </div>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {visible.map(({ slug, name }) => {
          const latest = series[slug]?.[0]
          return (
            <Link key={slug} href={`/registrar-serie?exercicio=${encodeURIComponent(slug)}`} className="surface-card flex min-h-52 flex-col justify-between gap-5 p-5 transition-colors hover:bg-surface-high focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary active:scale-[0.99]">
              <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 flex-col gap-2">
                  <span className="self-start rounded-full border border-outline-variant bg-surface-low px-2.5 py-0.5 text-label-sm text-on-surface-variant">{categoryFor(slug)}</span>
                  <h3 className="break-words text-headline font-semibold text-on-surface">{name}</h3>
                </div>
                <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-surface-low text-primary"><ChevronRight className="size-5" aria-hidden="true" /></span>
              </div>
              <div className="flex flex-col gap-2 border-t border-outline-variant pt-3">
                <p className="font-mono text-mono-md tabular-nums text-primary">{latest ? formatSet(latest) : 'Nenhuma série registrada'}</p>
                <span className="text-label-sm text-on-surface-variant">{latest ? `Última série • ${latest.data}` : 'Comece seu histórico'}</span>
              </div>
            </Link>
          )
        })}
        {!visible.length && <p className="col-span-full rounded-lg border border-dashed border-outline-variant bg-surface-container p-6 text-body text-on-surface-variant">Nenhum exercício nessa categoria.</p>}
      </div>
    </section>
  )
}
