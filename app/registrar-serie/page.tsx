import type { Metadata } from 'next'
import { RegisterSetScreen } from '@/components/register-set-screen'

export const metadata: Metadata = { title: 'Registrar série — Carga Certa' }

export default async function RegisterSetPage({
  searchParams,
}: {
  searchParams: Promise<{ exercicio?: string }>
}) {
  const { exercicio } = await searchParams
  const slug = exercicio || 'supino-reto'

  return <RegisterSetScreen key={slug} slug={slug} />
}
