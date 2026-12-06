import { HugeiconsIcon } from '@hugeicons/react'
import { ArrowRight01Icon, MapPinIcon, StarIcon } from '@hugeicons/core-free-icons'
import { Link } from 'react-router-dom'

import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { buttonClassName } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { cn } from '@/lib/utils'
import {
  AI_SHORTLIST_STATUS_LABEL,
  APPLICATION_STATUS_LABEL,
  APPLICATION_STATUS_TONE,
  RECENT_APPLICATIONS,
} from '../data'
import type { ApplicationScreening } from '../data'

/** `ApplicationResponse.appliedAt` is an `Instant` — render it as a short stamp. */
const appliedFormatter = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  hour: 'numeric',
  minute: '2-digit',
})

function formatAppliedAt(appliedAt: string): string {
  return appliedFormatter.format(new Date(appliedAt))
}

/**
 * AI score bands map straight onto the Clay theme's own tokens — the ink and
 * fill darken or warm with the score, so 90+ reads green, mid scores read in
 * the accent terracotta, and weak matches read red. Null = not screened yet.
 */
const SCORE_BANDS = {
  high: {
    pill: 'bg-[color-mix(in_srgb,var(--success)_14%,var(--neu-surface))] text-[color:var(--neu-success-text)]',
    bar: 'bg-[var(--success)]',
  },
  mid: {
    pill: 'bg-[color-mix(in_srgb,var(--primary)_14%,var(--neu-surface))] text-[var(--neu-accent-ink)]',
    bar: 'bg-[var(--primary)]',
  },
  low: {
    pill: 'bg-[color-mix(in_srgb,var(--destructive)_14%,var(--neu-surface))] text-[color:var(--neu-error-text)]',
    bar: 'bg-[var(--destructive)]',
  },
} as const

function scoreBand(score: number): keyof typeof SCORE_BANDS {
  if (score >= 85) return 'high'
  if (score >= 70) return 'mid'
  return 'low'
}

/** AI match as a tinted pill with a tiny meter, coloured by the score band. */
function AiScore({ screening }: { screening: ApplicationScreening }) {
  const score = screening.aiScore

  if (screening.aiShortListStatus === 'NOT_SCREENED' || score === null) {
    return (
      <span
        className="inline-flex w-fit items-center rounded-full border border-dashed border-[color:var(--border)] px-2 py-0.5 text-[11px] font-medium text-[var(--muted-foreground)]"
        aria-label={AI_SHORTLIST_STATUS_LABEL.NOT_SCREENED}
      >
        {AI_SHORTLIST_STATUS_LABEL.NOT_SCREENED}
      </span>
    )
  }

  const band = SCORE_BANDS[scoreBand(score)]

  return (
    <span
      className={cn(
        'inline-flex w-fit items-center gap-1.5 rounded-full py-0.5 pe-2 ps-1.5',
        band.pill,
      )}
      aria-label={`AI match ${score} out of 100`}
    >
      <span
        aria-hidden="true"
        className="h-1 w-7 overflow-hidden rounded-full bg-[var(--neu-surface)] shadow-[var(--neu-shadow-inset-sm)]"
      >
        <span className={cn('block h-full rounded-full', band.bar)} style={{ width: `${score}%` }} />
      </span>
      <span className="text-[11px] font-bold tabular-nums">{score}</span>
    </span>
  )
}

/* Shared column template so the header row and every candidate row line up. */
const GRID =
  'grid items-center gap-3 md:grid-cols-[minmax(0,1.1fr)_minmax(0,1.4fr)_7rem_8rem_9.5rem_2.25rem]'

const HEADER_LABELS = ['Candidate', 'Position', 'Status', 'AI score', 'Applied'] as const

/** The latest five candidates in the company inbox, as a quiet table. */
export function RecentApplicationsCard() {
  return (
    <Card variant="raised" className="gap-0 py-0">
      <CardHeader className="px-5 pt-5 md:px-6 md:pt-6">
        <CardTitle>Recent applications</CardTitle>
        <CardDescription>The latest people to reach your inbox.</CardDescription>
        <div className="col-start-2 row-span-2 row-start-1 justify-self-end">
          <Link
            to="/employer/applications"
            className={buttonClassName({
              variant: 'ghost',
              size: 'sm',
              className: 'text-[var(--neu-accent-ink)]',
            })}
          >
            View all
            <HugeiconsIcon icon={ArrowRight01Icon} strokeWidth={2} aria-hidden="true" className="size-3.5" />
          </Link>
        </div>
      </CardHeader>

      <CardContent className="px-0 pt-3">
        {/* Column captions on desktop; the rows below reuse the same grid. */}
        <div
          aria-hidden="true"
          className={cn(GRID, 'hidden px-5 pb-2 text-[10.5px] font-semibold uppercase tracking-[0.12em] text-[var(--muted-foreground)] md:grid md:px-6')}
        >
          {HEADER_LABELS.map((label) => (
            <span key={label} className="truncate">
              {label}
            </span>
          ))}
        </div>

        <ul className="flex flex-col">
          {RECENT_APPLICATIONS.map((application, index) => (
            <li key={application.id}>
              <Link
                to="/employer/applications"
                aria-label={`Review ${application.name}'s application for ${application.role}`}
                className={cn(
                  GRID,
                  'group px-5 py-3 outline-hidden transition-colors duration-[var(--neu-duration)] hover:bg-[var(--neu-surface-soft)] focus-visible:bg-[var(--neu-surface-soft)] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[color:var(--ring)] motion-reduce:transition-none md:px-6',
                )}
              >
                {/* Candidate */}
                <span className="flex min-w-0 items-center gap-2.5">
                  <Avatar size="sm" className="shrink-0">
                    <AvatarFallback className="text-[11px] font-bold text-[var(--neu-accent-ink)]">
                      {application.initials}
                    </AvatarFallback>
                  </Avatar>
                  <span className="flex min-w-0 items-center gap-1.5 text-sm font-semibold text-[var(--foreground)]">
                    <span className="truncate">{application.name}</span>
                    {application.starred && (
                      <HugeiconsIcon
                        icon={StarIcon}
                        strokeWidth={2}
                        role="img"
                        aria-label="Starred candidate"
                        className="size-3.5 shrink-0 text-[var(--primary)]"
                      />
                    )}
                  </span>
                </span>

                {/* Position + job location */}
                <span className="hidden min-w-0 flex-col gap-0.5 md:flex">
                  <span className="truncate text-[13px] text-[var(--foreground)]">{application.role}</span>
                  <span className="flex items-center gap-1 text-[11px] text-[var(--muted-foreground)]">
                    <HugeiconsIcon
                      icon={MapPinIcon}
                      strokeWidth={1.8}
                      aria-hidden="true"
                      className="size-3 shrink-0"
                    />
                    <span className="truncate">{application.location}</span>
                  </span>
                </span>

                {/* Status */}
                <span className="justify-self-start md:justify-self-center">
                  <Badge
                    variant={APPLICATION_STATUS_TONE[application.status]}
                    className="rounded-full px-2.5 py-0.5 text-[11px] font-semibold"
                  >
                    {APPLICATION_STATUS_LABEL[application.status]}
                  </Badge>
                </span>

                {/* AI score */}
                <span className="hidden md:block">
                  <AiScore screening={application.screening} />
                </span>

                {/* Applied */}
                <span className="hidden text-xs tabular-nums text-[var(--muted-foreground)] md:block">
                  {formatAppliedAt(application.appliedAt)}
                </span>

                {/* Action */}
                <span className="hidden items-center justify-end lg:flex">
                  <span className="rounded-[var(--neu-radius-control)] bg-[var(--neu-surface)] p-1 text-[var(--muted-foreground)] shadow-[var(--neu-shadow-raised-sm)] transition-colors duration-[var(--neu-duration)] group-hover:text-[var(--neu-accent-ink)] motion-reduce:transition-none">
                    <HugeiconsIcon icon={ArrowRight01Icon} strokeWidth={2} aria-hidden="true" className="size-3.5" />
                  </span>
                </span>

                {/* Mobile-only summary line under the name */}
                <span className="col-span-2 flex flex-wrap items-center gap-2 text-[11.5px] text-[var(--muted-foreground)] md:hidden">
                  <span className="truncate">{application.role}</span>
                  <span aria-hidden="true" className="text-[var(--muted-foreground)]/50">
                    ·
                  </span>
                  <span className="truncate">{application.location}</span>
                  <span aria-hidden="true" className="text-[var(--muted-foreground)]/50">
                    ·
                  </span>
                  <span className="tabular-nums">{formatAppliedAt(application.appliedAt)}</span>
                  <AiScore screening={application.screening} />
                </span>
              </Link>
              {index < RECENT_APPLICATIONS.length - 1 && <Separator className="mx-5 w-auto md:mx-6" />}
            </li>
          ))}
        </ul>
      </CardContent>

      <CardFooter className="mt-2 h-12 justify-between border-t border-[color:var(--border)] px-5 text-xs text-[var(--muted-foreground)] md:px-6">
        <span>
          Waiting for review: <span className="font-semibold text-[var(--foreground)]">6</span>
        </span>
        <span>Auto-sorted by newest</span>
      </CardFooter>
    </Card>
  )
}
