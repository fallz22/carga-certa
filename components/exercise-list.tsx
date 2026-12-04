'use client'

import Link from 'next/link'
import { ChevronRight } from 'lucide-react'
import { formatSet, useExercises, useSeries } from '@/lib/store'

export function ExerciseList() {
  const series = useSeries()
  const exercises = useExercises()

  return (
    <section aria-label="Lista de exercícios" className="flex flex-col gap-4">
      {exercises.map(({ slug, name }) => {
        const latest = series[slug]?.[0]
        return (
          <Link
            key={slug}
            href={`/registrar-serie?exercicio=${encodeURIComponent(slug)}`}
            className="flex min-h-24 w-full items-center justify-between gap-4 rounded-lg border border-outline-variant bg-surface-lowest p-4 transition-colors duration-100 hover:bg-surface-low focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary active:scale-[0.99]"
          >
            <div className="flex min-w-0 flex-col gap-1">
              <h3 className="break-words font-display text-headline font-bold text-on-surface">{name}</h3>
              {latest ? (
                <>
                  <p className="font-mono text-mono-md font-bold tabular-nums text-primary">{formatSet(latest)}</p>
                  <span className="text-label-sm font-semibold text-on-surface-variant">
                    {'Última série • '}
                    {latest.data}
                  </span>
                </>
              ) : (
                <p className="text-body text-on-surface-variant">Nenhuma série registrada</p>
              )}
            </div>
            <div className="flex size-11 shrink-0 items-center justify-center rounded-full bg-surface-low text-primary">
              <ChevronRight className="size-6" aria-hidden="true" />
            </div>
          </Link>
        )
      })}
    </section>
  )
}
