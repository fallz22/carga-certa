import Link from 'next/link'
import { ChevronRight, Dumbbell, History } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { AppHeader } from '@/components/app-header'
import { TodayBadge } from '@/components/today-badge'

const destinations: {
  href: string
  title: string
  description: string
  icon: LucideIcon
  iconClass: string
}[] = [
  {
    href: '/exercicios',
    title: 'Exercícios',
    description: 'Consulte sua última carga e registre uma série.',
    icon: Dumbbell,
    iconClass: 'bg-primary text-on-primary',
  },
  {
    href: '/historico?exercicio=supino-reto',
    title: 'Histórico',
    description: 'Veja as séries registradas por exercício.',
    icon: History,
    iconClass: 'bg-secondary-container text-on-secondary-container',
  },
]

export default function HomePage() {
  return (
    <>
      <AppHeader
        title="Carga Certa"
        subtitle="Seu treino sem chute"
        leading={
          <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary text-on-primary">
            <Dumbbell className="size-[22px]" aria-hidden="true" />
          </div>
        }
        trailing={<TodayBadge />}
      />

      <main className="flex flex-1 flex-col gap-6 px-4 pt-8 pb-28">
        <div className="flex flex-col gap-1">
          <h2 className="font-display text-headline font-bold text-on-surface">Início</h2>
          <p className="text-pretty text-body text-on-surface-variant">Escolha o que você quer fazer agora.</p>
        </div>

        <section aria-label="Atalhos principais" className="flex flex-col gap-4">
          {destinations.map(({ href, title, description, icon: Icon, iconClass }) => (
            <Link
              key={title}
              href={href}
              className="flex min-h-[124px] w-full items-center justify-between gap-4 rounded-lg border border-outline-variant bg-surface-lowest p-6 transition-colors duration-100 hover:bg-surface-low focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary active:scale-[0.99]"
            >
              <div className="flex items-start gap-4">
                <div className={`flex size-12 shrink-0 items-center justify-center rounded-full ${iconClass}`}>
                  <Icon className="size-6" aria-hidden="true" />
                </div>
                <div className="flex flex-col gap-1">
                  <h3 className="font-display text-headline font-bold text-on-surface">{title}</h3>
                  <p className="text-pretty text-body text-on-surface-variant">{description}</p>
                </div>
              </div>
              <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-surface-low text-primary">
                <ChevronRight className="size-6" aria-hidden="true" />
              </div>
            </Link>
          ))}
        </section>
      </main>
    </>
  )
}
