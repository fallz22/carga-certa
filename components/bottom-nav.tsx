'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Dumbbell, History, House, UserRound } from 'lucide-react'

const items = [
  { href: '/', label: 'Início', icon: House },
  { href: '/exercicios', label: 'Exercícios', icon: Dumbbell },
  { href: '/historico', label: 'Histórico', icon: History },
  { href: '/perfil', label: 'Perfil', icon: UserRound },
]

export function BottomNav() {
  const pathname = usePathname()
  if (pathname.startsWith('/registrar-serie')) return null

  return (
    <nav
      aria-label="Navegação principal"
      className="fixed bottom-0 left-1/2 z-20 w-full max-w-[390px] -translate-x-1/2 border-t border-outline-variant bg-surface-lowest pb-[max(8px,env(safe-area-inset-bottom))]"
    >
      <ul className="grid grid-cols-4">
        {items.map(({ href, label, icon: Icon }) => {
          const active = href === '/' ? pathname === '/' : pathname.startsWith(href)
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={active ? 'page' : undefined}
                className="flex min-h-16 flex-col items-center justify-center gap-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary"
              >
                <span
                  className={`flex h-8 w-16 items-center justify-center rounded-full transition-colors duration-150 ${
                    active ? 'bg-secondary-container text-on-secondary-container' : 'text-on-surface-variant'
                  }`}
                >
                  <Icon className="size-[22px]" aria-hidden="true" />
                </span>
                <span
                  className={`text-label-sm font-semibold ${active ? 'text-on-surface' : 'text-on-surface-variant'}`}
                >
                  {label}
                </span>
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
