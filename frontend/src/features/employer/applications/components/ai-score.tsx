import { HugeiconsIcon } from '@hugeicons/react'
import { SparklesIcon } from '@hugeicons/core-free-icons'

import { cn } from '@/lib/utils'
import type { ApplicationScreening } from '../data'
import { AI_SHORTLIST_STATUS_LABEL } from '../data'

type ScoreBand = 'strong' | 'promising' | 'mixed' | 'weak' | 'unscreened'

const BAND_LABEL: Record<ScoreBand, string> = {
  strong: 'Strong match',
  promising: 'Promising match',
  mixed: 'Mixed match',
  weak: 'Low match',
  unscreened: 'Not screened',
}

const PILL_CLASS: Record<ScoreBand, string> = {
  strong:
    'border-[color:var(--success)]/25 bg-[color:var(--success)]/10 text-[var(--neu-success-text)]',
  promising:
    'border-[color:var(--primary)]/25 bg-[var(--primary)]/10 text-[var(--neu-accent-ink)]',
  mixed:
    'border-[color:var(--border)] bg-[var(--neu-surface-low)] text-[var(--muted-foreground)]',
  weak:
    'border-[color:var(--destructive)]/25 bg-[color:var(--destructive)]/10 text-[var(--neu-error-text)]',
  unscreened: 'border-dashed border-[color:var(--border)] text-[var(--muted-foreground)]',
}

const BAR_CLASS: Record<ScoreBand, string> = {
  strong: 'bg-[color:var(--success)]',
  promising: 'bg-[var(--primary)]',
  mixed: 'bg-[var(--muted-foreground)]',
  weak: 'bg-[color:var(--destructive)]',
  unscreened: 'bg-transparent',
}

const RING_STROKE: Record<ScoreBand, string> = {
  strong: 'var(--success)',
  promising: 'var(--primary)',
  mixed: 'var(--muted-foreground)',
  weak: 'var(--destructive)',
  unscreened: 'var(--border)',
}

function bandFor(score: number | null): ScoreBand {
  if (score === null) return 'unscreened'
  if (score >= 85) return 'strong'
  if (score >= 70) return 'promising'
  if (score >= 50) return 'mixed'
  return 'weak'
}

export function AiScorePill({ screening }: { screening: ApplicationScreening }) {
  const score = screening.aiScore
  const band = bandFor(score)
  const label = score === null ? 'Not screened' : `${BAND_LABEL[band]} · ${score} out of 100`

  return (
    <span
      className={cn(
        'inline-flex h-5 items-center gap-1.5 rounded-full border px-1.5 text-[10.5px] font-semibold tabular-nums',
        PILL_CLASS[band],
      )}
      aria-label={`AI screening: ${label}`}
      title={label}
    >
      {score === null ? (
        <>
          <span className="size-1.5 rounded-full bg-[var(--muted-foreground)]/50" aria-hidden="true" />
          Unscreened
        </>
      ) : (
        <>
          <span
            className="relative h-1 w-4 overflow-hidden rounded-full bg-[var(--neu-shadow-dark)]/40"
            aria-hidden="true"
          >
            <span
              className={cn('absolute inset-y-0 left-0 rounded-full', BAR_CLASS[band])}
              style={{ width: `${Math.max(6, score)}%` }}
            />
          </span>
          {score}
        </>
      )}
    </span>
  )
}

/**
 * The detail-pane score ring. The number is the screening snapshot's
 * `aiScore`; the shortlist label stays separate so a low score never hides the
 * service's own recommendation state.
 */
export function AiScoreRing({ screening }: { screening: ApplicationScreening }) {
  const score = screening.aiScore
  const band = bandFor(score)
  const radius = 42
  const circumference = 2 * Math.PI * radius

  return (
    <div className="flex flex-col items-center gap-2">
      <div
        className="relative grid size-24 place-items-center rounded-full bg-[var(--neu-surface)] shadow-[var(--neu-shadow-inset)]"
        role="img"
        aria-label={
          score === null
            ? 'AI screening: not screened'
            : `AI screening: ${BAND_LABEL[band]}, ${score} out of 100`
        }
      >
        {score === null ? (
          <div className="flex flex-col items-center gap-1 text-[var(--muted-foreground)]">
            <HugeiconsIcon icon={SparklesIcon} strokeWidth={1.5} className="size-5" aria-hidden="true" />
            <span className="text-[10px] font-semibold">No score</span>
          </div>
        ) : (
          <>
            <svg viewBox="0 0 100 100" className="absolute inset-2 size-[calc(100%-1rem)] -rotate-90">
              <circle
                cx="50"
                cy="50"
                r={radius}
                fill="none"
                stroke="var(--border)"
                strokeWidth="7"
                strokeLinecap="round"
              />
              <circle
                cx="50"
                cy="50"
                r={radius}
                fill="none"
                stroke={RING_STROKE[band]}
                strokeWidth="7"
                strokeLinecap="round"
                strokeDasharray={`${(score / 100) * circumference} ${circumference}`}
              />
            </svg>
            <div className="relative flex flex-col items-center leading-none">
              <span className="text-[22px] font-bold tracking-[-0.05em] tabular-nums text-[var(--foreground)]">
                {score}
              </span>
              <span className="mt-1 text-[9px] font-semibold uppercase tracking-[0.12em] text-[var(--muted-foreground)]">
                match
              </span>
            </div>
          </>
        )}
      </div>
      <span className="text-center text-[10px] font-semibold text-[var(--muted-foreground)]">
        {AI_SHORTLIST_STATUS_LABEL[screening.aiShortListStatus]}
      </span>
    </div>
  )
}
