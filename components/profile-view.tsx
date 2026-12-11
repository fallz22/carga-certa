'use client'

import { useState } from 'react'
import { Download, RotateCcw, UserRound } from 'lucide-react'
import { exportData, formatWeight, resetData, updateProfile, useExercises, useProfile, useSeries } from '@/lib/store'

const increments = [1, 2.5, 5]

export function ProfileView() {
  const profile = useProfile()
  const series = useSeries()
  const exercises = useExercises()
  const [confirmReset, setConfirmReset] = useState(false)

  const allSets = Object.values(series).flat()
  const trainingDays = new Set(allSets.map((entry) => entry.data)).size
  const totalVolume = allSets.reduce((sum, entry) => sum + entry.carga * entry.reps, 0)

  const stats = [
    { label: 'Séries', value: String(allSets.length) },
    { label: 'Dias de treino', value: String(trainingDays) },
    { label: 'Volume (kg)', value: formatWeight(Math.round(totalVolume)) },
  ]

  function handleExport() {
    const blob = new Blob([exportData()], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = 'carga-certa-backup.json'
    link.click()
    URL.revokeObjectURL(url)
  }

  return (
    <main className="flex flex-1 flex-col gap-6 px-4 pt-6 pb-28">
      <section className="flex items-center gap-4 rounded-lg border border-outline-variant bg-surface-lowest p-4">
        <div className="flex size-14 shrink-0 items-center justify-center rounded-full bg-primary text-on-primary">
          <UserRound className="size-7" aria-hidden="true" />
        </div>
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <label htmlFor="profile-name" className="text-label-sm font-semibold text-on-surface-variant">
            Seu nome
          </label>
          <input
            id="profile-name"
            type="text"
            autoComplete="given-name"
            maxLength={40}
            value={profile.name}
            placeholder="Como quer ser chamado?"
            onChange={(event) => updateProfile({ name: event.target.value })}
            className="min-h-11 w-full rounded-md border border-outline-variant bg-surface px-3 font-display text-headline font-bold text-on-surface placeholder:font-sans placeholder:text-body placeholder:font-normal placeholder:text-outline focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
          />
        </div>
      </section>

      <section aria-labelledby="stats-title" className="flex flex-col gap-2">
        <h2 id="stats-title" className="font-display text-headline font-bold text-on-surface">
          Resumo
        </h2>
        <dl className="grid grid-cols-3 gap-2">
          {stats.map((stat) => (
            <div
              key={stat.label}
              className="flex flex-col gap-1 rounded-lg border border-outline-variant bg-surface-lowest p-4"
            >
              <dt className="text-label-sm font-semibold text-on-surface-variant">{stat.label}</dt>
              <dd className="font-mono text-mono-lg font-bold tabular-nums text-primary">{stat.value}</dd>
            </div>
          ))}
        </dl>
        <p className="text-body text-on-surface-variant">
          {exercises.length} {exercises.length === 1 ? 'exercício cadastrado' : 'exercícios cadastrados'}
        </p>
      </section>

      <section aria-labelledby="increment-title" className="flex flex-col gap-2">
        <h2 id="increment-title" className="font-display text-headline font-bold text-on-surface">
          Ajuste rápido de carga
        </h2>
        <p className="text-body text-on-surface-variant">Passo usado nos botões de ajuste ao registrar uma série.</p>
        <div role="radiogroup" aria-labelledby="increment-title" className="grid grid-cols-3 gap-2">
          {increments.map((value) => {
            const active = profile.weightIncrement === value
            return (
              <button
                key={value}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => updateProfile({ weightIncrement: value })}
                className={`min-h-12 rounded-full font-mono text-mono-md font-bold tabular-nums transition-colors duration-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                  active
                    ? 'bg-primary text-on-primary'
                    : 'border border-outline-variant bg-surface-lowest text-on-surface-variant hover:bg-surface-low'
                }`}
              >
                {`${formatWeight(value)} kg`}
              </button>
            )
          })}
        </div>
      </section>

      <section aria-labelledby="data-title" className="flex flex-col gap-2">
        <h2 id="data-title" className="font-display text-headline font-bold text-on-surface">
          Dados
        </h2>
        <p className="text-body text-on-surface-variant">Seus treinos ficam salvos neste aparelho, mesmo offline.</p>
        <button
          type="button"
          onClick={handleExport}
          className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-outline-variant bg-surface-lowest text-label-lg font-semibold text-on-surface transition-colors duration-100 hover:bg-surface-low focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          <Download className="size-5" aria-hidden="true" />
          Exportar backup
        </button>
        {confirmReset ? (
          <div role="alertdialog" aria-labelledby="reset-title" className="flex flex-col gap-2 rounded-lg bg-error-container p-4">
            <p id="reset-title" className="text-body font-semibold text-on-error-container">
              Apagar todas as séries e exercícios personalizados?
            </p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="min-h-11 rounded-full border border-outline-variant bg-surface-lowest text-label-lg font-semibold text-on-surface"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => {
                  resetData()
                  setConfirmReset(false)
                }}
                className="min-h-11 rounded-full bg-error text-label-lg font-semibold text-on-primary"
              >
                Apagar
              </button>
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full text-label-lg font-semibold text-error transition-colors duration-100 hover:bg-error-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-error"
          >
            <RotateCcw className="size-5" aria-hidden="true" />
            Apagar dados
          </button>
        )}
      </section>
    </main>
  )
}
