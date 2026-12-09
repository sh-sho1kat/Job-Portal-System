import { HugeiconsIcon } from '@hugeicons/react'
import { SparklesIcon } from '@hugeicons/core-free-icons'

import { cn } from '@/lib/utils'
import type { AiShortListStatus } from '../../dashboard/data'
import { AI_SHORTLIST_STATUS_LABEL } from '../data'

const STATUS_STROKE: Record<AiShortListStatus, string> = {
  AUTO_SHORTLISTED: 'var(--success)',
  REVIEW_RECOMMENDED: 'var(--primary)',
  PENDING_REVIEW: 'var(--muted-foreground)',
  LOW_MATCH: 'var(--destructive)',
  NOT_SCREENED: 'var(--border)',
}

const STATUS_PILL_CLASS: Record<AiShortListStatus, string> = {
  AUTO_SHORTLISTED:
    'border-[color:var(--success)]/25 bg-[color:var(--success)]/10 text-[var(--neu-success-text)]',
  REVIEW_RECOMMENDED:
    'border-[color:var(--primary)]/25 bg-[var(--primary)]/10 text-[var(--neu-accent-ink)]',
  PENDING_REVIEW:
    'border-[color:var(--border)] bg-[var(--neu-surface-low)] text-[var(--muted-foreground)]',
  LOW_MATCH:
    'border-[color:var(--destructive)]/25 bg-[color:var(--destructive)]/10 text-[var(--neu-error-text)]',
  NOT_SCREENED: 'border-dashed border-[color:var(--border)] text-[var(--muted-foreground)]',
}


export function ScreeningStatusPill({
  status,
  className,
}: {
  status: AiShortListStatus
  className?: string
}) {
  return (
    <span
      className={cn(
        'inline-flex h-5 items-center gap-1 rounded-full border px-1.5 text-[10.5px] font-semibold leading-none',
        STATUS_PILL_CLASS[status],
        className,
      )}
    >
      {status === 'AUTO_SHORTLISTED' ? (
        <span className="size-1.5 rounded-full bg-[color:var(--success)]" aria-hidden="true" />
      ) : status === 'NOT_SCREENED' ? (
        <span className="size-1.5 rounded-full border border-current" aria-hidden="true" />
      ) : null}
      {AI_SHORTLIST_STATUS_LABEL[status]}
    </span>
  )
}

/**
 * The score stamp in the queue. The score is intentionally kept as a number
 * with a short band label so it stays legible beside a name without turning
 * the list into a dashboard.
 */
export function MatchScoreMark({
  score,
  status,
  size = 'sm',
}: {
  score: number | null
  status: AiShortListStatus
  size?: 'sm' | 'lg'
}) {
  const label =
    score === null
      ? 'Not screened'
      : `${AI_SHORTLIST_STATUS_LABEL[status]} · ${score} out of 100`

  return (
    <span
      className={cn(
        'relative grid shrink-0 place-items-center rounded-full bg-[var(--neu-surface)] shadow-[var(--neu-shadow-inset)]',
        size === 'sm' ? 'size-11' : 'size-24',
      )}
      role="img"
      aria-label={`AI screening: ${label}`}
      title={`AI screening: ${label}`}
    >
      {score === null ? (
        <span className="flex flex-col items-center gap-0.5 text-[var(--muted-foreground)]">
          <HugeiconsIcon
            icon={SparklesIcon}
            strokeWidth={1.5}
            className={size === 'sm' ? 'size-3.5' : 'size-5'}
            aria-hidden="true"
          />
          <span className={cn('font-semibold', size === 'sm' ? 'text-[8px]' : 'text-[10px]')}>
            No score
          </span>
        </span>
      ) : (
        <>
          <span className="absolute inset-0 rounded-full" aria-hidden="true">
            <ScoreRing score={score} status={status} size={size} />
          </span>
          <span className="relative flex flex-col items-center leading-none">
            <span
              className={cn(
                'font-bold tracking-[-0.05em] tabular-nums text-[var(--foreground)]',
                size === 'sm' ? 'text-[16px]' : 'text-[23px]',
              )}
            >
              {score}
            </span>
            <span
              className={cn(
                'font-semibold uppercase tracking-[0.11em] text-[var(--muted-foreground)]',
                size === 'sm' ? 'mt-0.5 text-[7px]' : 'mt-1 text-[9px]',
              )}
            >
              match
            </span>
          </span>
        </>
      )}
    </span>
  )
}

function ScoreRing({
  score,
  status,
  size,
}: {
  score: number
  status: AiShortListStatus
  size: 'sm' | 'lg'
}) {
  const radius = 42
  const circumference = 2 * Math.PI * radius

  return (
    <svg
      viewBox="0 0 100 100"
      className={cn('absolute inset-0 size-full -rotate-90', size === 'sm' ? 'p-1.5' : 'p-2')}
    >
      <circle
        cx="50"
        cy="50"
        r={radius}
        fill="none"
        stroke="var(--border)"
        strokeWidth={size === 'sm' ? '8' : '7'}
        strokeLinecap="round"
      />
      <circle
        cx="50"
        cy="50"
        r={radius}
        fill="none"
        stroke={STATUS_STROKE[status]}
        strokeWidth={size === 'sm' ? '8' : '7'}
        strokeLinecap="round"
        strokeDasharray={`${(score / 100) * circumference} ${circumference}`}
      />
    </svg>
  )
}
