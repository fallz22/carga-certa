import type { Metadata } from 'next'
import { AppShell } from '@/components/app-shell'
import { HistoryView } from '@/components/history-view'

export const metadata: Metadata = { title: 'Evolução — Carga Certa' }

export default async function HistoryPage({ searchParams }: { searchParams: Promise<{ exercicio?: string; saved?: string }> }) {
  const { exercicio, saved } = await searchParams
  return <AppShell active="history"><HistoryView key={`${exercicio}-${saved}`} initialSlug={exercicio || 'supino-reto'} saved={saved === '1'} /></AppShell>
}
