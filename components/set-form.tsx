'use client'

import { useState, type FormEvent } from 'react'
import { useRouter } from 'next/navigation'
import { CheckCircle2 } from 'lucide-react'
import { addSet, formatSet, formatWeight, todayLabel, useProfile, useSeries, type ExerciseSlug, type SetEntry } from '@/lib/store'

export function SetForm({ slug }: { slug: ExerciseSlug }) {
  const latest = useSeries()[slug]?.[0]
  return (
    <SetFormFields
      key={latest ? `${latest.data}-${latest.carga}-${latest.reps}` : 'empty'}
      slug={slug}
      latest={latest}
    />
  )
}

type Adjuster = { delta: number; label: string; tone: 'minus' | 'plus' }

function getLoadAdjusters(step: number): Adjuster[] {
  return [
    { delta: -step, label: `-${formatWeight(step)}`, tone: 'minus' },
    { delta: step, label: `+${formatWeight(step)}`, tone: 'plus' },
    { delta: step * 2, label: `+${formatWeight(step * 2)}`, tone: 'plus' },
  ]
}

const repAdjusters: Adjuster[] = [
  { delta: -1, label: '-1', tone: 'minus' },
  { delta: 1, label: '+1', tone: 'plus' },
  { delta: 2, label: '+2', tone: 'plus' },
]

const inputClass =
  'min-h-[60px] w-full rounded-md border border-outline-variant bg-surface-lowest px-4 font-mono text-mono-lg font-bold tabular-nums text-on-surface placeholder:text-outline focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20'

function parseNumber(value: string) {
  return Number.parseFloat(value.replace(',', '.'))
}

function SetFormFields({ slug, latest }: { slug: ExerciseSlug; latest?: SetEntry }) {
  const router = useRouter()
  const profile = useProfile()
  const [carga, setCarga] = useState(latest ? formatWeight(latest.carga) : '')
  const [reps, setReps] = useState(latest ? String(latest.reps) : '')
  const [error, setError] = useState(false)

  function adjust(value: string, delta: number, min: number) {
    const next = Math.max(min, (parseNumber(value) || 0) + delta)
    return formatWeight(Math.round(next * 100) / 100)
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const cargaValue = parseNumber(carga)
    const repsValue = Number.parseInt(reps, 10)
    if (Number.isNaN(cargaValue) || cargaValue < 0 || Number.isNaN(repsValue) || repsValue < 1) {
      setError(true)
      return
    }
    setError(false)
    addSet(slug, { data: todayLabel(), carga: cargaValue, reps: repsValue })
    router.push(`/historico?exercicio=${encodeURIComponent(slug)}&saved=1`)
  }

  return (
    <>
      <main className="flex flex-1 flex-col gap-6 px-4 pt-6 pb-32">
        <article className="flex w-full flex-col gap-1 rounded-lg border border-outline-variant bg-surface-lowest p-4">
          <header className="flex items-center justify-between gap-2">
            <h2 className="text-label-sm font-semibold uppercase tracking-wider text-on-surface-variant">
              Última série registrada
            </h2>
            {latest && (
              <span className="rounded-full bg-secondary-container px-2 py-1 text-label-sm font-semibold tabular-nums text-on-secondary-container">
                {latest.data}
              </span>
            )}
          </header>
          {latest ? (
            <p className="font-mono text-mono-lg font-bold tabular-nums text-primary">{formatSet(latest)}</p>
          ) : (
            <p className="text-body text-on-surface-variant">Nenhuma série registrada. Informe a carga e as repetições da primeira série.</p>
          )}
        </article>

        <form id="set-form" onSubmit={handleSubmit} noValidate className="flex flex-col gap-6">
          <FieldGroup
            id="input-carga"
            label="Carga (kg)"
            value={carga}
            onChange={setCarga}
            inputMode="decimal"
            placeholder={latest ? formatWeight(latest.carga) : '0'}
            adjusters={getLoadAdjusters(profile.weightIncrement)}
            onAdjust={(delta) => setCarga((value) => adjust(value, delta, 0))}
          />
          <FieldGroup
            id="input-reps"
            label="Repetições"
            value={reps}
            onChange={setReps}
            inputMode="numeric"
            placeholder={latest ? String(latest.reps) : '10'}
            adjusters={repAdjusters}
            onAdjust={(delta) => setReps((value) => adjust(value, delta, 1))}
          />

          {error && (
            <p role="alert" className="rounded-md bg-error-container px-4 py-2 text-body text-on-error-container">
              Informe uma carga e um número de repetições válidos.
            </p>
          )}
        </form>
      </main>

      <div className="fixed bottom-0 left-1/2 z-20 w-full max-w-[390px] -translate-x-1/2 border-t border-outline-variant bg-surface-lowest px-4 pt-4 pb-[max(16px,env(safe-area-inset-bottom))]">
        <button
          type="submit"
          form="set-form"
          className="inline-flex min-h-14 w-full items-center justify-center gap-2 rounded-full bg-primary px-6 text-label-lg font-semibold text-on-primary transition-transform duration-100 ease-out hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-surface-lowest active:scale-[0.98]"
        >
          <CheckCircle2 className="size-[22px]" aria-hidden="true" />
          Salvar série
        </button>
      </div>
    </>
  )
}

type FieldGroupProps = {
  id: string
  label: string
  value: string
  onChange: (value: string) => void
  inputMode: 'decimal' | 'numeric'
  placeholder: string
  adjusters: Adjuster[]
  onAdjust: (delta: number) => void
}

function FieldGroup({ id, label, value, onChange, inputMode, placeholder, adjusters, onAdjust }: FieldGroupProps) {
  return (
    <div className="flex flex-col gap-2">
      <div className="flex w-full flex-col gap-1">
        <label htmlFor={id} className="text-label-lg font-semibold text-on-surface">
          {label}
        </label>
        <input
          id={id}
          type="text"
          inputMode={inputMode}
          autoComplete="off"
          value={value}
          placeholder={placeholder}
          onChange={(event) => onChange(event.target.value.replace(/[^\d.,]/g, ''))}
          required
          className={inputClass}
        />
      </div>
      <div className="grid grid-cols-3 gap-2" role="group" aria-label={`Ajuste rápido de ${label.toLowerCase()}`}>
        {adjusters.map(({ delta, label: buttonLabel, tone }) => (
          <button
            key={buttonLabel}
            type="button"
            onClick={() => onAdjust(delta)}
            className={`min-h-12 rounded-md border border-outline-variant font-mono text-mono-md font-bold tabular-nums transition-transform duration-100 active:scale-95 ${
              tone === 'minus'
                ? 'bg-surface-low text-on-surface hover:bg-surface-container'
                : 'bg-secondary-container text-on-secondary-container hover:bg-surface-high'
            }`}
          >
            {buttonLabel}
          </button>
        ))}
      </div>
    </div>
  )
}
