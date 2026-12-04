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
  'inline-flex size-12 shrink-0 items-center justify-center rounded-full border border-outline-variant bg-surface-lowest transition-colors duration-100 hover:bg-surface-low active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary'

export function AppHeader({ title, subtitle, eyebrow, backHref, backLabel, leading, trailing }: AppHeaderProps) {
  return (
    <header className="sticky top-0 z-10 flex items-center justify-between gap-2 border-b border-outline-variant bg-surface px-4 pt-[max(24px,env(safe-area-inset-top))] pb-4">
      <div className="flex min-w-0 items-center gap-2">
        {backHref ? (
          <Link href={backHref} aria-label={backLabel} className={`${iconButtonClass} text-on-surface`}>
            <ArrowLeft className="size-[22px]" aria-hidden="true" />
          </Link>
        ) : (
          leading
        )}
        <div className="flex min-w-0 flex-col">
          {eyebrow && <span className="text-label-sm font-semibold text-on-surface-variant">{eyebrow}</span>}
          <h1 className="truncate font-display text-display font-bold leading-tight text-on-surface">{title}</h1>
          {subtitle && <span className="text-body text-on-surface-variant">{subtitle}</span>}
        </div>
      </div>
      {trailing}
    </header>
  )
}
