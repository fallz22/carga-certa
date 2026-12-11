import type { Metadata } from 'next'
import { AppShell } from '@/components/app-shell'
import { ProfileView } from '@/components/profile-view'

export const metadata: Metadata = { title: 'Perfil — Carga Certa' }

export default function ProfilePage() {
  return <AppShell active="profile"><ProfileView /></AppShell>
}
