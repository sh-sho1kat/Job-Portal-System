import { HugeiconsIcon } from '@hugeicons/react'
import { ArrowRight01Icon } from '@hugeicons/core-free-icons'
import { Link } from 'react-router-dom'

import { Badge } from '@/components/ui/badge'
import { buttonClassName } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { PIPELINE } from '../data'

/**
 * The funnel as a ledger, not a chart. Counts are the information; the short
 * bars only make the drop-off between stages readable at a glance.
 */
export function PipelineCard() {
  const total = PIPELINE.reduce((sum, stage) => sum + stage.count, 0)

  return (
    <Card variant="raised" className="gap-0 py-0">
      <CardHeader className="px-5 pt-5 md:px-6 md:pt-6">
        <CardTitle>Hiring pipeline</CardTitle>
        <CardDescription>Candidates moving through your live roles.</CardDescription>
        <div className="col-start-2 row-span-2 row-start-1 justify-self-end">
          <Badge variant="soft" className="rounded-full px-2.5 py-0.5 text-[11px]">
            {total} candidates
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="flex flex-1 flex-col px-5 pt-5 md:px-6">
        <ul className="flex flex-1 flex-col justify-evenly gap-3.5">
          {PIPELINE.map((stage) => (
            <li key={stage.id} className="grid gap-1.5">
              <div className="flex items-baseline justify-between gap-3">
                <span className="flex min-w-0 items-center gap-2 text-[13px] font-medium text-[var(--foreground)]">
                  <span
                    aria-hidden="true"
                    className="size-1.5 shrink-0 rounded-full bg-[var(--primary)]"
                    style={{ opacity: stage.strength }}
                  />
                  <span className="truncate">{stage.label}</span>
                </span>
                <span className="text-sm font-semibold tabular-nums text-[var(--foreground)]">
                  {stage.count}
                </span>
              </div>
              <div className="h-1.5 overflow-hidden rounded-full bg-[var(--neu-surface)] shadow-[var(--neu-shadow-inset-sm)]">
                <div
                  className="h-full rounded-full bg-[var(--primary)]"
                  style={{
                    width: `${(stage.count / PIPELINE[0].count) * 100}%`,
                    opacity: stage.strength,
                  }}
                />
              </div>
            </li>
          ))}
        </ul>
      </CardContent>

      <CardFooter className="mt-5 h-12 border-t border-[color:var(--border)] px-3">
        <Link
          to="/employer/applications"
          className={buttonClassName({
            variant: 'ghost',
            size: 'sm',
            className: 'w-full justify-between text-[var(--neu-accent-ink)]',
          })}
        >
          Open review inbox
          <HugeiconsIcon icon={ArrowRight01Icon} strokeWidth={2} aria-hidden="true" className="size-3.5" />
        </Link>
      </CardFooter>
    </Card>
  )
}
