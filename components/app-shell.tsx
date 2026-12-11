import Link from 'next/link'
import { Dumbbell, Home, TrendingUp, User } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'

type AppSection = 'home' | 'exercises' | 'history' | 'profile'

type AppShellProps = {
  active: AppSection
  children: ReactNode
}

type NavigationItem = {
  href: string
  label: string
  section: AppSection
  icon: LucideIcon
}

const navigation: NavigationItem[] = [
  { href: '/', label: 'Início', section: 'home', icon: Home },
  { href: '/exercicios', label: 'Exercícios', section: 'exercises', icon: Dumbbell },
  { href: '/historico?exercicio=supino-reto', label: 'Evolução', section: 'history', icon: TrendingUp },
  { href: '/perfil', label: 'Perfil', section: 'profile', icon: User },
]

function Brand({ compact = false }: { compact?: boolean }) {
  return (
    <Link href="/" className="flex items-center gap-2">
      <span className="flex size-10 shrink-0 items-center justify-center rounded-md bg-primary text-on-primary">
        <Dumbbell className="size-[22px]" aria-hidden="true" />
      </span>
      {!compact && (
        <span className="flex flex-col leading-tight">
          <span className="text-title-md font-semibold text-on-surface">Carga Certa</span>
          <span className="text-label-sm text-on-surface-variant">Seu treino sem chute</span>
        </span>
      )}
    </Link>
  )
}

function NavigationLink({ item, active }: { item: NavigationItem; active: boolean }) {
  const Icon = item.icon
  return (
    <Link
      href={item.href}
      aria-current={active ? 'page' : undefined}
      className={`flex min-h-12 items-center gap-2 rounded-md px-4 text-label-lg transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
        active ? 'bg-primary text-on-primary' : 'text-on-surface-variant hover:bg-surface-container hover:text-on-surface'
      }`}
    >
      <Icon className="size-5" aria-hidden="true" />
      {item.label}
    </Link>
  )
}

export function AppShell({ active, children }: AppShellProps) {
  return (
    <div className="min-h-dvh bg-surface">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[260px] flex-col justify-between border-r border-outline-variant bg-surface-lowest p-6 lg:flex">
        <div className="flex flex-col gap-8">
          <Brand />
          <nav aria-label="Navegação principal" className="flex flex-col gap-1">
            {navigation.map((item) => (
              <NavigationLink key={item.section} item={item} active={item.section === active} />
            ))}
          </nav>
        </div>
        <Link
          href="/perfil"
          className="flex items-center gap-2 rounded-md border border-outline-variant bg-surface-container p-2 transition-colors hover:bg-surface-high focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-secondary-container text-title-md font-semibold text-on-secondary-container">M</span>
          <span className="flex min-w-0 flex-col">
            <span className="truncate text-label-lg text-on-surface">Matheus</span>
            <span className="truncate text-label-sm text-on-surface-variant">Meta: 4x na semana</span>
          </span>
        </Link>
      </aside>

      <div className="min-h-dvh lg:pl-[260px]">
        <div className="mx-auto flex min-h-dvh w-full max-w-6xl flex-col px-5 lg:px-8">
          <div className="flex items-center justify-between border-b border-outline-variant py-4 lg:hidden">
            <Brand />
            <Link href="/perfil" aria-label="Abrir perfil" className="flex size-10 items-center justify-center rounded-full border border-outline-variant bg-secondary-container text-label-lg font-semibold text-on-secondary-container">
              M
            </Link>
          </div>
          {children}
        </div>
      </div>

      <nav aria-label="Navegação principal" className="fixed inset-x-0 bottom-0 z-30 border-t border-outline-variant bg-surface-lowest/95 px-2 py-2 backdrop-blur lg:hidden">
        <ul className="mx-auto grid max-w-md grid-cols-4 gap-1">
          {navigation.map((item) => {
            const Icon = item.icon
            const isActive = item.section === active
            return (
              <li key={item.section}>
                <Link
                  href={item.href}
                  aria-current={isActive ? 'page' : undefined}
                  className={`flex min-h-12 flex-col items-center justify-center gap-1 rounded-md text-label-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                    isActive ? 'text-primary' : 'text-on-surface-variant hover:text-on-surface'
                  }`}
                >
                  <Icon className="size-5" aria-hidden="true" />
                  {item.label}
                </Link>
              </li>
            )
          })}
        </ul>
      </nav>
    </div>
  )
}
