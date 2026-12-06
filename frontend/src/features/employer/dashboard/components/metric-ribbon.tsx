import { HugeiconsIcon } from '@hugeicons/react'
import { ArrowDown01Icon, ArrowUp01Icon } from '@hugeicons/core-free-icons'

import { Card } from '@/components/ui/card'
import { cn } from '@/lib/utils'
import type { Metric } from '../data'

/**
 * Four dashboard measures in one instrument panel. A single divided surface
 * rather than four equal cards keeps the top of the page quiet and makes the
 * numbers the only thing competing for attention.
 */
export function MetricRibbon({ metrics }: { metrics: Metric[] }) {
  return (
    <Card variant="raised" className="mt-6 gap-0 overflow-hidden py-0">
      <dl className="grid grid-cols-2 lg:grid-cols-4">
        {metrics.map((metric, index) => {
          const trendClass =
            metric.trend === 'flat'
              ? 'text-[var(--neu-accent-ink)]'
              : metric.good
                ? 'text-[color:var(--neu-success-text)]'
                : 'text-[var(--neu-error-text)]'

          return (
            <div
              key={metric.id}
              className={cn(
                'flex min-w-0 flex-col gap-3 px-5 py-5 md:px-6 md:py-6',
                index % 2 === 1 && 'border-l border-[color:var(--border)]',
                index >= 2 && 'border-t border-[color:var(--border)] lg:border-t-0',
                index > 0 && 'lg:border-l lg:border-[color:var(--border)]',
              )}
            >
              <dt className="text-[13px] font-medium text-[var(--muted-foreground)]">
                {metric.label}
              </dt>
              <dd className="flex min-w-0 flex-col gap-1.5">
                <span className="text-[28px] font-semibold leading-none tracking-[-0.04em] tabular-nums text-[var(--foreground)] md:text-[32px]">
                  {metric.value}
                  {metric.unit && (
                    <span className="ml-1.5 text-sm font-medium tracking-normal text-[var(--muted-foreground)]">
                      {metric.unit}
                    </span>
                  )}
                </span>
                <span className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs">
                  <span className={cn('inline-flex items-center gap-0.5 font-semibold tabular-nums', trendClass)}>
                    {metric.trend !== 'flat' && (
                      <HugeiconsIcon
                        icon={metric.trend === 'up' ? ArrowUp01Icon : ArrowDown01Icon}
                        strokeWidth={2}
                        aria-hidden="true"
                        className="size-3.5"
                      />
                    )}
                    {metric.trendLabel}
                  </span>
                  <span className="text-[var(--muted-foreground)]">{metric.note}</span>
                </span>
              </dd>
            </div>
          )
        })}
      </dl>
    </Card>
  )
}
