import { HugeiconsIcon } from '@hugeicons/react'
import { ArrowRight01Icon, Flag02Icon } from '@hugeicons/core-free-icons'

import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { cn } from '@/lib/utils'
import type { EmployerApplication } from '../../applications/data'
import { formatShortDate, initials } from '../../applications/data'
import type { ScreeningRecord } from '../data'
import {
  AI_SHORTLIST_STATUS_LABEL,
  SCREENING_REVIEW_DECISION_LABEL,
  applicationName,
} from '../data'
import { MatchScoreMark, ScreeningStatusPill } from './screening-score'

interface ScreeningRowProps {
  application: EmployerApplication
  record: ScreeningRecord
  active: boolean
  onSelect: (application: EmployerApplication) => void
}

export function ScreeningRow({ application, record, active, onSelect }: ScreeningRowProps) {
  const name = applicationName(application)
  const decision = record.decision

  return (
    <button
      type="button"
      onClick={() => onSelect(application)}
      aria-pressed={active}
      aria-label={`${name}, ${AI_SHORTLIST_STATUS_LABEL[record.status]}${
        record.score !== null ? `, score ${record.score}` : ''
      }${decision ? `, your call ${SCREENING_REVIEW_DECISION_LABEL[decision]}` : ''}`}
      className={cn(
        'group relative flex w-full min-w-0 items-start gap-3 border-b border-[color:var(--border)] px-4 py-3.5 text-left outline-hidden transition-[background-color,box-shadow] duration-[var(--neu-duration)] last:border-b-0 hover:bg-[var(--neu-surface-soft)] focus-visible:z-10 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[color:var(--ring)] motion-reduce:transition-none md:px-5',
        active && 'bg-[var(--neu-selected)] hover:bg-[var(--neu-selected)]',
      )}
    >
      {active ? (
        <span
          aria-hidden="true"
          className="absolute inset-y-0 left-0 w-[3px] bg-[var(--primary)]"
        />
      ) : null}

      <Avatar size="sm" className="mt-0.5">
        <AvatarFallback>{initials(application.candidate)}</AvatarFallback>
      </Avatar>

      <span className="min-w-0 flex-1">
        <span className="flex items-center gap-1.5">
          <span className="truncate text-[13.5px] font-semibold leading-5 text-[var(--foreground)]">
            {name}
          </span>
          {decision === 'SHORTLIST' ? (
            <HugeiconsIcon
              icon={Flag02Icon}
              strokeWidth={1.8}
              className="size-3.5 shrink-0 text-[var(--primary)]"
              aria-label="You marked this candidate to shortlist"
            />
          ) : null}
          <span className="ms-auto shrink-0 text-[10.5px] font-medium tabular-nums text-[var(--muted-foreground)]">
            {formatShortDate(application.appliedAt)}
          </span>
        </span>

        <span className="mt-0.5 line-clamp-2 block text-[11.5px] leading-4 text-[var(--muted-foreground)]">
          {application.resume.personalInfo.headline}
        </span>

        <span className="mt-2 flex min-w-0 flex-wrap items-center gap-1.5">
          <ScreeningStatusPill status={record.status} />
          {decision ? (
            <span className="inline-flex h-5 items-center gap-1 rounded-full border border-[color:var(--border)] bg-[var(--neu-surface-low)] px-1.5 text-[10.5px] font-semibold leading-none text-[var(--muted-foreground)]">
              Call: {SCREENING_REVIEW_DECISION_LABEL[decision]}
            </span>
          ) : null}
        </span>
      </span>

      <span className="flex shrink-0 flex-col items-center gap-1">
        <MatchScoreMark score={record.score} status={record.status} />
        <HugeiconsIcon
          icon={ArrowRight01Icon}
          strokeWidth={1.8}
          className={cn(
            'size-3.5 text-[var(--muted-foreground)] transition-transform duration-[var(--neu-duration)] motion-reduce:transition-none',
            active
              ? 'translate-x-0 text-[var(--primary)]'
              : '-translate-x-1 opacity-0 group-hover:translate-x-0 group-hover:opacity-100',
          )}
          aria-hidden="true"
        />
      </span>
    </button>
  )
}
