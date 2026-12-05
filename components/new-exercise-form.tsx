'use client'

import { useState, type FormEvent } from 'react'
import { Plus } from 'lucide-react'
import { EXERCISE_NAME_MAX_LENGTH, addExercise } from '@/lib/store'

export function NewExerciseForm() {
  const [open, setOpen] = useState(false)
  const [name, setName] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [savedName, setSavedName] = useState<string | null>(null)

  function close() {
    setOpen(false)
    setName('')
    setError(null)
  }

  const [saving, setSaving] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (saving) return
    setSaving(true)
    const result = await addExercise(name)
    setSaving(false)
    if (!result.ok) {
      setError(result.error)
      return
    }
    setSavedName(result.exercise.name)
    close()
  }

  if (!open) {
    return (
      <div className="flex flex-col gap-2">
        <button
          type="button"
          onClick={() => {
            setSavedName(null)
            setOpen(true)
          }}
          className="inline-flex min-h-14 w-full items-center justify-center gap-2 rounded-full border border-dashed border-primary bg-surface-lowest px-6 text-label-lg font-semibold text-primary transition-colors duration-100 hover:bg-surface-low focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary active:scale-[0.98]"
        >
          <Plus className="size-5" aria-hidden="true" />
          Novo exercício
        </button>
        {savedName && (
          <p role="status" className="text-center text-label-lg font-semibold text-primary">
            {`"${savedName}" adicionado à lista`}
          </p>
        )}
      </div>
    )
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      aria-label="Cadastrar novo exercício"
      className="flex flex-col gap-4 rounded-lg border border-primary bg-surface-lowest p-4 animate-in fade-in slide-in-from-top-1 duration-200"
    >
      <div className="flex flex-col gap-1">
        <label htmlFor="new-exercise-name" className="text-label-lg font-semibold text-on-surface">
          Nome do exercício
        </label>
        <input
          id="new-exercise-name"
          type="text"
          autoFocus
          autoComplete="off"
          maxLength={EXERCISE_NAME_MAX_LENGTH}
          value={name}
          placeholder="Ex.: Agachamento livre"
          aria-invalid={!!error}
          aria-describedby={error ? 'new-exercise-error' : undefined}
          onChange={(event) => {
            setName(event.target.value)
            if (error) setError(null)
          }}
          className="min-h-14 w-full rounded-md border border-outline-variant bg-surface px-4 text-body text-on-surface placeholder:text-outline focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 aria-invalid:border-error"
        />
        {error && (
          <p id="new-exercise-error" role="alert" className="text-body text-error">
            {error}
          </p>
        )}
      </div>
      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={close}
          className="min-h-12 rounded-full border border-outline-variant bg-surface-low text-label-lg font-semibold text-on-surface transition-colors duration-100 hover:bg-surface-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary active:scale-[0.98]"
        >
          Cancelar
        </button>
        <button
          type="submit"
          disabled={saving}
          className="min-h-12 rounded-full bg-primary text-label-lg font-semibold text-on-primary transition-opacity duration-100 hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-surface-lowest active:scale-[0.98] disabled:opacity-60"
        >
          {saving ? 'Salvando…' : 'Salvar'}
        </button>
      </div>
    </form>
  )
}
