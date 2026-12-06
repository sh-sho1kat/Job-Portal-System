import { HugeiconsIcon } from '@hugeicons/react'
import {
  ArrowDown01Icon,
  ArrowUp01Icon,
  Briefcase01Icon,
  Calendar03Icon,
  Clock01Icon,
  MinusSignIcon,
  UserMultipleIcon,
} from '@hugeicons/core-free-icons'

import { Card } from '@/components/ui/card'
import { cn } from '@/lib/utils'
import type { Metric } from '../data'

const METRIC_ICONS: Record<string, typeof Briefcase01Icon> = {
  'open-roles': Briefcase01Icon,
  'new-applications': UserMultipleIcon,
  interviews: Calendar03Icon,
  'time-to-hire': Clock01Icon,
}

const TREND_ICONS = {
  up: ArrowUp01Icon,
  down: ArrowDown01Icon,
  flat: MinusSignIcon,
} as const

/**
 * Four dashboard measures, each on its own raised card — the numbers read as
 * individual dials rather than divisions of one strip.
 */
export function MetricRibbon({ metrics }: { metrics: Metric[] }) {
  return (
    <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
      {metrics.map((metric) => {
        const trendClass =
          metric.trend === 'flat'
            ? 'text-[var(--neu-accent-ink)]'
            : metric.good
              ? 'text-[color:var(--neu-success-text)]'
              : 'text-[var(--neu-error-text)]'

        return (
          <Card key={metric.id} variant="raised" className="min-w-0 gap-0 px-4 py-4 md:px-5">
            <dl className="flex min-w-0 flex-col gap-3">
              <dt className="flex items-center gap-2.5">
                <span
                  aria-hidden="true"
                  className="flex size-8 shrink-0 items-center justify-center rounded-[var(--neu-radius-control)] bg-[var(--neu-surface)] [background-image:var(--neu-fill-raised)] text-[var(--neu-accent-ink)] shadow-[var(--neu-shadow-raised-sm)]"
                >
                  <HugeiconsIcon
                    icon={METRIC_ICONS[metric.id] ?? Briefcase01Icon}
                    strokeWidth={1.8}
                    className="size-4"
                  />
                </span>
                <span className="truncate text-[12.5px] font-medium text-[var(--muted-foreground)]">
                  {metric.label}
                </span>
              </dt>

              <dd className="flex min-w-0 flex-col gap-2">
                <span className="text-[30px] font-semibold leading-none tracking-[-0.04em] tabular-nums text-[var(--foreground)] md:text-[34px]">
                  {metric.value}
                  {metric.unit && (
                    <span className="ml-1.5 text-sm font-medium tracking-normal text-[var(--muted-foreground)]">
                      {metric.unit}
                    </span>
                  )}
                </span>
                <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                  <span
                    className={cn(
                      'inline-flex items-center gap-1 rounded-full bg-[var(--neu-surface)] px-2 py-0.5 text-[11px] font-semibold tabular-nums shadow-[var(--neu-shadow-raised-sm)]',
                      trendClass,
                    )}
                  >
                    <HugeiconsIcon
                      icon={TREND_ICONS[metric.trend]}
                      strokeWidth={2.2}
                      aria-hidden="true"
                      className="size-3"
                    />
                    {metric.trendLabel}
                  </span>
                  <span className="text-[11.5px] leading-tight text-[var(--muted-foreground)]">
                    {metric.note}
                  </span>
                </span>
              </dd>
            </dl>
          </Card>
        )
      })}
    </div>
  )
}
