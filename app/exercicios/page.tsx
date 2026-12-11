import type { Metadata } from 'next'
import { AppHeader } from '@/components/app-header'
import { ExerciseList } from '@/components/exercise-list'
import { NewExerciseForm } from '@/components/new-exercise-form'
import { TodayBadge } from '@/components/today-badge'

export const metadata: Metadata = { title: 'Exercícios — Carga Certa' }

export default function ExercisesPage() {
  return (
    <>
      <AppHeader
        title="Exercícios"
        subtitle="Treino de hoje"
        backHref="/"
        backLabel="Voltar para o início"
        trailing={<TodayBadge />}
      />
      <main className="flex flex-1 flex-col gap-4 px-4 pt-6 pb-28">
        <div className="flex flex-col gap-1">
          <h2 className="font-display text-headline font-bold text-on-surface">Exercícios</h2>
          <p className="text-pretty text-body text-on-surface-variant">
            Toque em um exercício para conferir a última carga e registrar uma nova série.
          </p>
        </div>
        <NewExerciseForm />
        <ExerciseList />
      </main>
    </>
  )
}
