import type { Metadata } from 'next'
import { AppHeader } from '@/components/app-header'
import { ProfileView } from '@/components/profile-view'

export const metadata: Metadata = { title: 'Perfil — Carga Certa' }

export default function ProfilePage() {
  return (
    <>
      <AppHeader title="Perfil" subtitle="Seus dados e preferências" />
      <ProfileView />
    </>
  )
}
