'use client'

import { useState, type FormEvent } from 'react'
import { useRouter } from 'next/navigation'
import { CheckCircle2 } from 'lucide-react'
import { addSet, formatSet, formatWeight, todayLabel, useSeries, type ExerciseSlug, type SetEntry } from '@/lib/store'

export function SetForm({ slug }: { slug: ExerciseSlug }) {
  const latest = useSeries()[slug]?.[0]
  return <SetFormFields key={latest ? `${latest.data}-${latest.carga}-${latest.reps}` : 'empty'} slug={slug} latest={latest} />
}

type Adjuster = { delta: number; label: string; tone: 'minus' | 'plus' }

const loadAdjusters: Adjuster[] = [
  { delta: -2.5, label: '-2,5', tone: 'minus' },
  { delta: 2.5, label: '+2,5', tone: 'plus' },
  { delta: 5, label: '+5', tone: 'plus' },
]

const repAdjusters: Adjuster[] = [
  { delta: -1, label: '-1', tone: 'minus' },
  { delta: 1, label: '+1', tone: 'plus' },
  { delta: 2, label: '+2', tone: 'plus' },
]

function parseNumber(value: string) {
  return Number.parseFloat(value.replace(',', '.'))
}

function SetFormFields({ slug, latest }: { slug: ExerciseSlug; latest?: SetEntry }) {
  const router = useRouter()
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
    <div className="grid flex-1 grid-cols-1 items-start gap-6 pb-28 pt-6 lg:grid-cols-12 lg:pb-10">
      <article className="surface-card flex flex-col gap-3 p-6 lg:col-span-5">
        <header className="flex items-center justify-between gap-2">
          <h2 className="text-label-sm font-semibold uppercase tracking-wider text-on-surface-variant">Última série registrada</h2>
          {latest && <span className="rounded-full bg-secondary-container px-2 py-1 text-label-sm font-semibold tabular-nums text-on-secondary-container">{latest.data}</span>}
        </header>
        {latest ? <p className="font-mono text-mono-lg font-bold tabular-nums text-primary">{formatSet(latest)}</p> : <p className="text-body text-on-surface-variant">Nenhuma série registrada. Informe a carga e as repetições da primeira série.</p>}
        <p className="border-t border-outline-variant pt-3 text-body text-on-surface-variant">Tente manter a técnica limpa ou progrida 2,5 kg quando completar todas as repetições.</p>
      </article>

      <form id="set-form" onSubmit={handleSubmit} noValidate className="surface-card flex flex-col gap-6 p-6 lg:col-span-7">
        <FieldGroup id="input-carga" label="Carga (kg)" value={carga} onChange={setCarga} inputMode="decimal" placeholder={latest ? formatWeight(latest.carga) : '0'} adjusters={loadAdjusters} onAdjust={(delta) => setCarga((value) => adjust(value, delta, 0))} />
        <FieldGroup id="input-reps" label="Repetições" value={reps} onChange={setReps} inputMode="numeric" placeholder={latest ? String(latest.reps) : '10'} adjusters={repAdjusters} onAdjust={(delta) => setReps((value) => adjust(value, delta, 1))} />
        {error && <p role="alert" className="rounded-md border border-error bg-error-container px-4 py-3 text-body text-on-error-container">Informe uma carga e um número de repetições válidos.</p>}
        <button type="submit" className="hidden min-h-14 w-full items-center justify-center gap-2 rounded-full bg-primary text-label-lg font-semibold text-on-primary transition-colors hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary active:scale-[0.98] lg:inline-flex"><CheckCircle2 className="size-5" aria-hidden="true" /> Salvar série</button>
      </form>

      <div className="fixed inset-x-0 bottom-0 z-20 border-t border-outline-variant bg-surface-lowest/95 px-5 pt-3 pb-[max(12px,env(safe-area-inset-bottom))] backdrop-blur lg:hidden">
        <button type="submit" form="set-form" className="mx-auto inline-flex min-h-14 w-full max-w-md items-center justify-center gap-2 rounded-full bg-primary px-6 text-label-lg font-semibold text-on-primary transition-colors hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary active:scale-[0.98]"><CheckCircle2 className="size-5" aria-hidden="true" /> Salvar série</button>
      </div>
    </div>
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
      <label htmlFor={id} className="text-label-lg font-semibold text-on-surface">{label}</label>
      <input id={id} type="text" inputMode={inputMode} autoComplete="off" value={value} placeholder={placeholder} onChange={(event) => onChange(event.target.value.replace(/[^\d.,]/g, ''))} required className="min-h-[60px] w-full rounded-md border border-outline-variant bg-surface-low px-4 font-mono text-mono-lg font-bold tabular-nums text-on-surface placeholder:text-outline focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/25" />
      <div className="grid grid-cols-3 gap-2" role="group" aria-label={`Ajuste rápido de ${label.toLowerCase()}`}>
        {adjusters.map(({ delta, label: buttonLabel, tone }) => <button key={buttonLabel} type="button" onClick={() => onAdjust(delta)} className={`min-h-12 rounded-md border border-outline-variant font-mono text-mono-md font-bold tabular-nums transition-colors active:scale-95 ${tone === 'minus' ? 'bg-surface-low text-on-surface hover:bg-surface-high' : 'bg-secondary-container text-on-secondary-container hover:bg-surface-high'}`}>{buttonLabel}</button>)}
      </div>
    </div>
  )
}
