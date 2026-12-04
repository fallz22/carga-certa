'use client'

import { todayLabel } from '@/lib/store'

export function TodayBadge() {
  return (
    <span
      suppressHydrationWarning
      className="shrink-0 rounded-full bg-secondary-container px-2 py-1 text-label-sm font-semibold tabular-nums text-on-secondary-container"
    >
      {todayLabel(false)}
    </span>
  )
}
