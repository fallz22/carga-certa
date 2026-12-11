import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import type { ReactNode } from 'react'

type AppHeaderProps = {
  title: ReactNode
  subtitle?: ReactNode
  eyebrow?: ReactNode
  backHref?: string
  backLabel?: string
  leading?: ReactNode
  trailing?: ReactNode
}

export const iconButtonClass =
  'inline-flex size-11 shrink-0 items-center justify-center rounded-full border border-outline-variant bg-surface-container text-on-surface transition-colors duration-150 hover:bg-surface-high active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary'

export function AppHeader({ title, subtitle, eyebrow, backHref, backLabel, leading, trailing }: AppHeaderProps) {
  return (
    <header className="flex items-center justify-between gap-3 border-b border-outline-variant py-5 lg:py-6">
      <div className="flex min-w-0 items-center gap-3">
        {backHref ? (
          <Link href={backHref} aria-label={backLabel} className={iconButtonClass}>
            <ArrowLeft className="size-5" aria-hidden="true" />
          </Link>
        ) : (
          leading
        )}
        <div className="flex min-w-0 flex-col">
          {eyebrow && <span className="text-label-sm font-semibold uppercase tracking-wider text-on-surface-variant">{eyebrow}</span>}
          <h1 className="truncate text-display font-semibold leading-tight text-on-surface lg:text-display-lg">{title}</h1>
          {subtitle && <span className="text-body text-on-surface-variant">{subtitle}</span>}
        </div>
      </div>
      {trailing}
    </header>
  )
}
