'use client'

import Link from 'next/link'
import { History } from 'lucide-react'
import { AppShell } from '@/components/app-shell'
import { AppHeader, iconButtonClass } from '@/components/app-header'
import { SetForm } from '@/components/set-form'
import { useExercises, useHydrated } from '@/lib/store'

export function RegisterSetScreen({ slug }: { slug: string }) {
  const exercises = useExercises()
  const hydrated = useHydrated()
  const exercise = exercises.find((item) => item.slug === slug)

  if (!exercise) {
    return <AppShell active="exercises"><main className="app-content flex-1"><AppHeader eyebrow="Registrar série" title={hydrated ? 'Exercício não encontrado' : 'Carregando…'} backHref="/exercicios" backLabel="Voltar para exercícios" />{hydrated && <div className="flex flex-col items-start gap-4 pt-6"><p className="text-body text-on-surface-variant">Esse exercício não está disponível.</p><Link href="/exercicios" className="inline-flex min-h-12 items-center justify-center rounded-full bg-primary px-6 text-label-lg font-semibold text-on-primary">Ver exercícios</Link></div>}</main></AppShell>
  }

  return <AppShell active="exercises"><main className="app-content flex-1"><AppHeader eyebrow="Registrar série" title={exercise.name} backHref="/exercicios" backLabel="Voltar para exercícios" trailing={<Link href={`/historico?exercicio=${encodeURIComponent(exercise.slug)}`} aria-label="Ver histórico do exercício" className={`${iconButtonClass} text-primary`}><History className="size-5" aria-hidden="true" /></Link>} /><SetForm slug={exercise.slug} /></main></AppShell>
}
