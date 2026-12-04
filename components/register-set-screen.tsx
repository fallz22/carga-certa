'use client'

import Link from 'next/link'
import { History } from 'lucide-react'
import { AppHeader, iconButtonClass } from '@/components/app-header'
import { SetForm } from '@/components/set-form'
import { useExercises, useHydrated } from '@/lib/store'

export function RegisterSetScreen({ slug }: { slug: string }) {
  const exercises = useExercises()
  const hydrated = useHydrated()
  const exercise = exercises.find((item) => item.slug === slug)

  if (!exercise) {
    return (
      <>
        <AppHeader
          eyebrow="Registrar série"
          title={hydrated ? 'Exercício não encontrado' : 'Carregando…'}
          backHref="/exercicios"
          backLabel="Voltar para exercícios"
        />
        {hydrated && (
          <main className="flex flex-1 flex-col items-start gap-4 px-4 py-6">
            <p className="text-body text-on-surface-variant">
              Esse exercício não está salvo neste aparelho.
            </p>
            <Link
              href="/exercicios"
              className="inline-flex min-h-12 items-center justify-center rounded-full bg-primary px-6 text-label-lg font-semibold text-on-primary"
            >
              Ver exercícios
            </Link>
          </main>
        )}
      </>
    )
  }

  return (
    <>
      <AppHeader
        eyebrow="Registrar série"
        title={exercise.name}
        backHref="/exercicios"
        backLabel="Voltar para exercícios"
        trailing={
          <Link
            href={`/historico?exercicio=${encodeURIComponent(exercise.slug)}`}
            aria-label="Ver histórico do exercício"
            className={`${iconButtonClass} text-primary`}
          >
            <History className="size-[22px]" aria-hidden="true" />
          </Link>
        }
      />
      <SetForm slug={exercise.slug} />
    </>
  )
}
