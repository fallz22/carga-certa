'use client'

import Link from 'next/link'
import { ArrowUpRight, ChevronRight, Dumbbell, Play, Trophy, TrendingUp } from 'lucide-react'
import { formatSet, formatWeight, useExercises, useSeries } from '@/lib/store'

const categoryBySlug: Record<string, string> = {
  'supino-reto': 'Peito',
  'leg-press': 'Pernas',
  'remada-baixa': 'Costas',
}

function categoryFor(slug: string) {
  return categoryBySlug[slug] ?? 'Outro'
}

function formatProgress(value: number) {
  if (!Number.isFinite(value) || value === 0) return '—'
  return `${value > 0 ? '+' : ''}${value.toFixed(1).replace('.', ',')}%`
}

export function HomeDashboard() {
  const exercises = useExercises()
  const series = useSeries()
  const allEntries = Object.values(series).flat()
  const workoutDays = new Set(allEntries.map((entry) => entry.data)).size
  const records = exercises.map((exercise) => {
    const items = series[exercise.slug] ?? []
    const maximum = items.reduce((max, item) => Math.max(max, item.carga), 0)
    return { exercise, items, maximum }
  })
  const progressionValues = records
    .filter(({ items }) => items.length > 1)
    .map(({ items }) => ((items[0].carga - items[items.length - 1].carga) / Math.max(items[items.length - 1].carga, 1)) * 100)
  const progression = progressionValues.length
    ? progressionValues.reduce((sum, value) => sum + value, 0) / progressionValues.length
    : 0
  const recent = exercises.slice(0, 3)

  return (
    <main className="app-content flex-1">
      <header className="flex flex-col gap-5 border-b border-outline-variant pb-6 lg:flex-row lg:items-end lg:justify-between">
        <div className="flex flex-col gap-1">
          <span className="text-label-sm font-semibold uppercase tracking-wider text-primary">Seu painel de treino</span>
          <h1 className="text-display font-semibold leading-tight text-on-surface lg:text-display-lg">Bora treinar, Matheus!</h1>
          <p className="max-w-xl text-body text-on-surface-variant">Cada repetição conta. Supere sua última marca.</p>
        </div>
        <Link href="/exercicios" className="inline-flex min-h-14 w-full items-center justify-center gap-2 rounded-full bg-primary px-6 text-label-lg font-semibold text-on-primary transition-colors hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary active:scale-[0.98] lg:w-auto">
          <Play className="size-5 fill-current" aria-hidden="true" />
          Iniciar treino
        </Link>
      </header>

      <div className="mt-6 grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        <section className="flex flex-col gap-6 lg:col-span-7">
          <article className="surface-card flex flex-col gap-6 p-6">
            <div className="flex items-start justify-between gap-3">
              <div className="flex flex-col gap-1">
                <span className="text-label-sm font-semibold uppercase tracking-wider text-on-surface-variant">Desempenho recente</span>
                <h2 className="text-headline font-semibold text-on-surface">Resumo do seu treino</h2>
              </div>
              <span className="inline-flex items-center gap-1 rounded-full bg-secondary-container px-2 py-1 text-label-sm font-semibold text-on-secondary-container">
                <TrendingUp className="size-4" aria-hidden="true" />
                {formatProgress(progression)}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="surface-card-low flex flex-col gap-1 p-4">
                <span className="text-label-sm text-on-surface-variant">Treinos registrados</span>
                <div className="flex items-baseline gap-2">
                  <span className="font-mono text-mono-lg tabular-nums text-on-surface">{workoutDays}</span>
                  <span className="text-body text-on-surface-variant">sessões</span>
                </div>
              </div>
              <div className="surface-card-low flex flex-col gap-1 p-4">
                <span className="text-label-sm text-on-surface-variant">Maior carga</span>
                <div className="flex items-baseline gap-2">
                  <span className="font-mono text-mono-lg tabular-nums text-secondary">{allEntries.length ? formatWeight(Math.max(...allEntries.map((entry) => entry.carga))) : '—'}</span>
                  <span className="text-body text-on-surface-variant">kg</span>
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <span className="text-label-sm text-on-surface-variant">Evolução das cargas</span>
                <span className="text-label-sm text-primary">Histórico completo</span>
              </div>
              <div className="rounded-md border border-outline-variant bg-surface-low p-4">
                {allEntries.length ? (
                  <svg viewBox="0 0 320 110" className="h-28 w-full" role="img" aria-label="Gráfico de evolução das cargas">
                    <defs>
                      <linearGradient id="mintArea" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#80DAB5" stopOpacity="0.24" />
                        <stop offset="100%" stopColor="#80DAB5" stopOpacity="0" />
                      </linearGradient>
                    </defs>
                    <line x1="0" y1="20" x2="320" y2="20" stroke="#28332D" strokeDasharray="3 3" />
                    <line x1="0" y1="55" x2="320" y2="55" stroke="#28332D" strokeDasharray="3 3" />
                    <line x1="0" y1="90" x2="320" y2="90" stroke="#28332D" />
                    <path d="M 10 82 L 70 72 L 130 62 L 190 50 L 250 36 L 310 22 L 310 90 L 10 90 Z" fill="url(#mintArea)" />
                    <polyline fill="none" stroke="#80DAB5" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" points="10,82 70,72 130,62 190,50 250,36 310,22" />
                    {[10, 70, 130, 190, 250].map((x) => <circle key={x} cx={x} cy={x === 10 ? 82 : x === 70 ? 72 : x === 130 ? 62 : x === 190 ? 50 : 36} r="4" fill="#19221D" stroke="#80DAB5" strokeWidth="2.5" />)}
                    <circle cx="310" cy="22" r="5" fill="#80DAB5" stroke="#101613" strokeWidth="2" />
                  </svg>
                ) : (
                  <div className="flex h-28 items-center justify-center text-center text-body text-on-surface-variant">Registre algumas séries para visualizar sua evolução.</div>
                )}
                <div className="flex justify-between pt-1 text-label-sm text-on-surface-variant">
                  <span>Início</span><span>Meio</span><span className="text-primary">Hoje</span>
                </div>
              </div>
            </div>
          </article>

          <section className="flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <h2 className="text-headline font-semibold text-on-surface">Recordes pessoais</h2>
              <Link href="/historico?exercicio=supino-reto" className="inline-flex items-center gap-1 text-label-sm font-semibold text-primary hover:underline">Ver evolução <ArrowUpRight className="size-4" aria-hidden="true" /></Link>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              {records.slice(0, 3).map(({ exercise, items, maximum }) => (
                <article key={exercise.slug} className="surface-card flex flex-col gap-1 p-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-label-sm text-on-surface-variant">{exercise.name}</span>
                    <Trophy className="size-4 shrink-0 text-secondary" aria-hidden="true" />
                  </div>
                  <p className="font-mono text-mono-md font-bold tabular-nums text-on-surface">{items.length ? `${formatWeight(maximum)} kg` : '—'}</p>
                  <span className="text-label-sm text-secondary">{items.length ? 'Melhor marca' : 'Sem registros'}</span>
                </article>
              ))}
            </div>
          </section>
        </section>

        <section className="flex flex-col gap-4 lg:col-span-5">
          <div className="flex items-center justify-between">
            <h2 className="text-headline font-semibold text-on-surface">Exercícios recentes</h2>
            <Link href="/exercicios" className="inline-flex items-center gap-1 text-label-sm font-semibold text-primary hover:underline">Ver todos <ChevronRight className="size-4" aria-hidden="true" /></Link>
          </div>
          <div className="flex flex-col gap-3">
            {recent.map((exercise) => {
              const latest = series[exercise.slug]?.[0]
              return (
                <Link key={exercise.slug} href={`/registrar-serie?exercicio=${encodeURIComponent(exercise.slug)}`} className="surface-card flex items-center justify-between gap-4 p-4 transition-colors hover:bg-surface-high focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary active:scale-[0.99]">
                  <div className="flex min-w-0 flex-col gap-1">
                    <div className="flex items-center gap-2">
                      <h3 className="truncate text-title-md font-semibold text-on-surface">{exercise.name}</h3>
                      <span className="shrink-0 rounded-full border border-outline-variant bg-surface-low px-2 py-0.5 text-label-sm text-on-surface-variant">{categoryFor(exercise.slug)}</span>
                    </div>
                    <p className="font-mono text-mono-md tabular-nums text-primary">{latest ? formatSet(latest) : 'Nenhuma série registrada'}</p>
                  </div>
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-surface-low text-primary"><ChevronRight className="size-5" aria-hidden="true" /></span>
                </Link>
              )
            })}
            {!recent.length && <div className="surface-card flex flex-col items-center gap-3 p-8 text-center"><Dumbbell className="size-8 text-primary" /><p className="text-body text-on-surface-variant">Cadastre seu primeiro exercício para começar.</p></div>}
          </div>
        </section>
      </div>
    </main>
  )
}
