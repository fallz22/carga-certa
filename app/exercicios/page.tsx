import type { Metadata } from 'next'
import { AppShell } from '@/components/app-shell'
import { AppHeader } from '@/components/app-header'
import { ExerciseList } from '@/components/exercise-list'
import { NewExerciseForm } from '@/components/new-exercise-form'

export const metadata: Metadata = { title: 'Exercícios — Carga Certa' }

export default function ExercisesPage() {
  return (
    <AppShell active="exercises">
      <main className="app-content flex-1">
        <AppHeader title="Exercícios" subtitle="Toque em um exercício para conferir sua última carga." />
        <div className="flex flex-col gap-5 pt-6">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-headline font-semibold text-on-surface">Sua lista</h2>
              <p className="text-body text-on-surface-variant">Registre uma série e acompanhe sua evolução.</p>
            </div>
          </div>
          <NewExerciseForm />
          <ExerciseList />
        </div>
      </main>
    </AppShell>
  )
}
