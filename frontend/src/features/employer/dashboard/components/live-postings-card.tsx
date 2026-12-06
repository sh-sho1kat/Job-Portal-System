import { HugeiconsIcon } from '@hugeicons/react'
import { ArrowRight01Icon, Briefcase01Icon } from '@hugeicons/core-free-icons'
import { Link } from 'react-router-dom'

import { Badge } from '@/components/ui/badge'
import { buttonClassName } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { JOB_STATUS_LABEL, JOB_STATUS_TONE, LIVE_POSTINGS } from '../data'

/**
 * The posting catalogue as four hairline-separated cells. At dashboard width
 * this reads like a rail of roles rather than another stack of cards.
 */
export function LivePostingsCard() {
  return (
    <Card variant="raised" className="mt-5 gap-0 overflow-hidden py-0">
      <CardHeader className="px-5 pt-5 md:px-6 md:pt-6">
        <CardTitle>Your postings</CardTitle>
        <CardDescription>Current and recent roles across your hiring desk.</CardDescription>
        <div className="col-start-2 row-span-2 row-start-1 justify-self-end">
          <Link
            to="/employer/jobs"
            className={buttonClassName({
              variant: 'ghost',
              size: 'sm',
              className: 'text-[var(--neu-accent-ink)]',
            })}
          >
            Manage postings
            <HugeiconsIcon icon={ArrowRight01Icon} strokeWidth={2} aria-hidden="true" className="size-3.5" />
          </Link>
        </div>
      </CardHeader>

      <CardContent className="mt-5 px-0 pb-0">
        <div className="grid gap-px border-t border-[color:var(--border)] bg-[color:var(--border)] sm:grid-cols-2 lg:grid-cols-4">
          {LIVE_POSTINGS.map((posting) => (
            <Link
              key={posting.id}
              to="/employer/jobs"
              className="group flex min-w-0 flex-col gap-3 bg-[var(--neu-surface)] p-5 outline-hidden transition-colors duration-[var(--neu-duration)] hover:bg-[var(--neu-surface-soft)] focus-visible:bg-[var(--neu-surface-soft)] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[color:var(--ring)] motion-reduce:transition-none md:px-6"
            >
              <div className="flex items-start justify-between gap-3">
                <span
                  aria-hidden="true"
                  className="flex size-9 shrink-0 items-center justify-center rounded-[var(--neu-radius-control)] bg-[var(--neu-surface)] [background-image:var(--neu-fill-inset)] text-[var(--neu-accent-ink)] shadow-[var(--neu-shadow-inset-sm)]"
                >
                  <HugeiconsIcon icon={Briefcase01Icon} strokeWidth={1.8} className="size-4" />
                </span>
                <Badge
                  variant={JOB_STATUS_TONE[posting.status]}
                  className="rounded-full px-2 py-0.5 text-[10.5px] font-semibold"
                >
                  {JOB_STATUS_LABEL[posting.status]}
                </Badge>
              </div>

              <div className="min-w-0">
                <p className="truncate text-[13px] font-semibold leading-snug text-[var(--foreground)]">
                  {posting.title}
                </p>
                <p className="mt-1 text-[11.5px] tabular-nums leading-relaxed text-[var(--muted-foreground)]">
                  {posting.applicants} applicants, {posting.views.toLocaleString('en-US')} views
                </p>
              </div>

              <div className="mt-auto flex items-center justify-between gap-2 pt-1 text-[10.5px] text-[var(--muted-foreground)]">
                <span className="truncate">{posting.closingLabel}</span>
                <HugeiconsIcon
                  icon={ArrowRight01Icon}
                  strokeWidth={2}
                  aria-hidden="true"
                  className="size-3.5 shrink-0 opacity-0 transition-opacity duration-[var(--neu-duration)] group-hover:opacity-100 group-focus-visible:opacity-100 motion-reduce:transition-none"
                />
              </div>
            </Link>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
