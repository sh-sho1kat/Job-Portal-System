import { HugeiconsIcon } from '@hugeicons/react'
import {
  Briefcase01Icon,
  Cancel01Icon,
  CheckmarkCircle02Icon,
  EyeIcon,
  UserMultipleIcon,
} from '@hugeicons/core-free-icons'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import type { EmployerJob } from '../data'
import {
  EMPLOYMENT_TYPE_LABEL,
  EXPERIENCE_LEVEL_LABEL,
  JOB_STATUS_LABEL,
  JOB_STATUS_TONE,
  STATUS_DOT_CLASS,
  WORK_MODE_LABEL,
  formatInteger,
  jobLocation,
  jobTiming,
} from '../data'

const CLAY_PRIMARY =
  'border-transparent [background-image:var(--neu-fill-primary)] text-[var(--primary-foreground)] shadow-[var(--neu-shadow-primary)] hover:shadow-[var(--neu-shadow-primary-hover)]'

interface JobRowProps {
  job: EmployerJob
  onOpen: (job: EmployerJob) => void
  onPublish: (job: EmployerJob) => void
  onRequestClose: (job: EmployerJob) => void
}

/** One posting in the ledger — scannable, with the next lifecycle move in reach. */
export function JobRow({ job, onOpen, onPublish, onRequestClose }: JobRowProps) {
  const timing = jobTiming(job)
  const applications =
    job.applicationCount === 0 ? 'No applicants' : `${formatInteger(job.applicationCount)} applicants`

  return (
    <li className="border-b border-[color:var(--border)] last:border-b-0">
      <div className="flex flex-col gap-3 px-4 py-4 transition-colors duration-[var(--neu-duration)] hover:bg-[var(--neu-surface-soft)] md:px-5 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex min-w-0 items-start gap-3">
          <span
            aria-hidden="true"
            className="relative mt-0.5 flex size-10 shrink-0 items-center justify-center rounded-[var(--neu-radius-control)] bg-[var(--neu-surface)] [background-image:var(--neu-fill-inset)] text-[var(--neu-accent-ink)] shadow-[var(--neu-shadow-inset)]"
          >
            <HugeiconsIcon icon={Briefcase01Icon} strokeWidth={1.6} className="size-[18px]" />
            <span
              className={cn(
                'absolute -bottom-0.5 -right-0.5 size-2.5 rounded-full ring-2 ring-[var(--neu-surface)]',
                STATUS_DOT_CLASS[job.status],
              )}
            />
          </span>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
              <button
                type="button"
                onClick={() => onOpen(job)}
                aria-label={`View details for ${job.title}`}
                className="min-w-0 rounded-[var(--neu-radius-small)] text-left text-[14px] font-semibold leading-5 tracking-[-0.01em] text-[var(--foreground)] outline-hidden transition-colors hover:text-[var(--primary)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--ring)]"
              >
                {job.title}
              </button>
              <Badge variant={JOB_STATUS_TONE[job.status]}>{JOB_STATUS_LABEL[job.status]}</Badge>
            </div>

            <p className="mt-0.5 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[11.5px] leading-4 text-[var(--muted-foreground)]">
              <span>{EMPLOYMENT_TYPE_LABEL[job.employmentType]}</span>
              <MetaDot />
              <span>{WORK_MODE_LABEL[job.workMode]}</span>
              <MetaDot />
              <span>{jobLocation(job)}</span>
            </p>

            <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[10.5px] font-medium text-[var(--muted-foreground)]">
              <span>{EXPERIENCE_LEVEL_LABEL[job.experienceLevel]}</span>
              <span>
                {job.vacancies} {job.vacancies === 1 ? 'opening' : 'openings'}
              </span>
              <span className="inline-flex items-center gap-1">
                <HugeiconsIcon
                  icon={UserMultipleIcon}
                  strokeWidth={1.7}
                  className="size-3"
                  aria-hidden="true"
                />
                {applications}
              </span>
              <span className="inline-flex items-center gap-1">
                <HugeiconsIcon
                  icon={EyeIcon}
                  strokeWidth={1.7}
                  className="size-3"
                  aria-hidden="true"
                />
                {formatInteger(job.viewCount)} views
              </span>
              <span>
                {timing.label} {timing.value}
              </span>
            </div>
          </div>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2 ps-[52px] lg:justify-end lg:ps-0">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onOpen(job)}
            aria-label={`View details for ${job.title}`}
          >
            <HugeiconsIcon icon={EyeIcon} strokeWidth={1.8} aria-hidden="true" />
            Details
          </Button>

          {job.status === 'DRAFT' ? (
            <Button
              variant="primary"
              size="sm"
              onClick={() => onPublish(job)}
              aria-label={`Publish ${job.title}`}
              className={CLAY_PRIMARY}
            >
              <HugeiconsIcon icon={CheckmarkCircle02Icon} strokeWidth={2} aria-hidden="true" />
              Publish
            </Button>
          ) : null}

          {job.status === 'ACTIVE' ? (
            <Button
              variant="soft"
              size="sm"
              onClick={() => onRequestClose(job)}
              aria-label={`Close ${job.title}`}
            >
              <HugeiconsIcon icon={Cancel01Icon} strokeWidth={1.8} aria-hidden="true" />
              Close
            </Button>
          ) : null}
        </div>
      </div>
    </li>
  )
}

function MetaDot() {
  return <span className="size-0.5 rounded-full bg-[var(--muted-foreground)]/50" aria-hidden="true" />
}
