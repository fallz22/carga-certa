import type { Metadata } from 'next'
import Link from 'next/link'
import { History } from 'lucide-react'
import { AppHeader, iconButtonClass } from '@/components/app-header'
import { SetForm } from '@/components/set-form'
import { exerciseName, isExerciseSlug } from '@/lib/exercises'

export const metadata: Metadata = { title: 'Registrar série — Carga Certa' }

export default async function RegisterSetPage({
  searchParams,
}: {
  searchParams: Promise<{ exercicio?: string }>
}) {
  const { exercicio } = await searchParams
  const slug = isExerciseSlug(exercicio) ? exercicio : 'supino-reto'

  return (
    <>
      <AppHeader
        eyebrow="Registrar série"
        title={exerciseName(slug)}
        backHref="/exercicios"
        backLabel="Voltar para exercícios"
        trailing={
          <Link
            href={`/historico?exercicio=${slug}`}
            aria-label="Ver histórico do exercício"
            className={`${iconButtonClass} text-primary`}
          >
            <History className="size-[22px]" aria-hidden="true" />
          </Link>
        }
      />
      <SetForm slug={slug} />
    </>
  )
}
