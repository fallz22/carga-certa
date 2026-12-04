import type { Metadata } from 'next'
import { HistoryView } from '@/components/history-view'

export const metadata: Metadata = { title: 'Histórico — Carga Certa' }

export default async function HistoryPage({
  searchParams,
}: {
  searchParams: Promise<{ exercicio?: string; saved?: string }>
}) {
  const { exercicio, saved } = await searchParams
  const slug = exercicio || 'supino-reto'

  return <HistoryView key={`${slug}-${saved}`} initialSlug={slug} saved={saved === '1'} />
}
