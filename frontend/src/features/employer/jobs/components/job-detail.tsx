import { HugeiconsIcon } from '@hugeicons/react'
import {
  ArrowRight01Icon,
  Briefcase01Icon,
  Cancel01Icon,
  CheckmarkCircle02Icon,
  Delete02Icon,
  DollarCircleIcon,
  EyeIcon,
  Location01Icon,
  UserMultipleIcon,
} from '@hugeicons/core-free-icons'
import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'

import { Badge } from '@/components/ui/badge'
import { Button, buttonClassName } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import type { EmployerJob } from '../data'
import {
  EMPLOYMENT_TYPE_LABEL,
  EXPERIENCE_LEVEL_LABEL,
  JOB_STATUS_LABEL,
  JOB_STATUS_TONE,
  STATUS_DOT_CLASS,
  WORK_MODE_LABEL,
  formatDate,
  formatDateTime,
  formatInteger,
  formatSalary,
  jobLocation,
  jobStatusNote,
} from '../data'

const CLAY_PRIMARY =
  'border-transparent [background-image:var(--neu-fill-primary)] text-[var(--primary-foreground)] shadow-[var(--neu-shadow-primary)] hover:shadow-[var(--neu-shadow-primary-hover)]'

interface JobDetailProps {
  job: EmployerJob
  onPublish: (job: EmployerJob) => void
  onRequestClose: (job: EmployerJob) => void
  onRequestDelete: (job: EmployerJob) => void
}

/** The posting review pane shown from the ledger's detail sheet. */
export function JobDetail({
  job,
  onPublish,
  onRequestClose,
  onRequestDelete,
}: JobDetailProps) {
  const note = jobStatusNote(job)
  const isWarning = job.status === 'SUSPENDED' || job.status === 'REJECTED'

  return (
    <div className="flex min-w-0 flex-col">
      <header className="border-b border-[color:var(--border)] px-5 pb-5 pt-5 md:px-6">
        <div className="flex items-start gap-3.5">
          <span
            aria-hidden="true"
            className="relative mt-0.5 flex size-12 shrink-0 items-center justify-center rounded-[var(--neu-radius-control)] bg-[var(--neu-surface)] [background-image:var(--neu-fill-inset)] text-[var(--neu-accent-ink)] shadow-[var(--neu-shadow-inset)]"
          >
            <HugeiconsIcon icon={Briefcase01Icon} strokeWidth={1.6} className="size-5" />
            <span
              className={cn(
                'absolute -bottom-0.5 -right-0.5 size-3 rounded-full ring-2 ring-[var(--neu-surface)]',
                STATUS_DOT_CLASS[job.status],
              )}
            />
          </span>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
              <h2 className="min-w-0 text-xl font-semibold leading-7 tracking-[-0.03em] text-[var(--foreground)]">
                {job.title}
              </h2>
              <Badge variant={JOB_STATUS_TONE[job.status]}>{JOB_STATUS_LABEL[job.status]}</Badge>
            </div>

            <p className="mt-1 text-[12px] font-medium text-[var(--foreground)]">{job.company.name}</p>

            <p className="mt-1 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[11.5px] leading-4 text-[var(--muted-foreground)]">
              <span>{EMPLOYMENT_TYPE_LABEL[job.employmentType]}</span>
              <MetaDot />
              <span>{EXPERIENCE_LEVEL_LABEL[job.experienceLevel]}</span>
              <MetaDot />
              <span>{WORK_MODE_LABEL[job.workMode]}</span>
            </p>

            <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11.5px] text-[var(--muted-foreground)]">
              <span className="inline-flex min-w-0 items-center gap-1.5">
                <HugeiconsIcon
                  icon={Location01Icon}
                  strokeWidth={1.7}
                  className="size-3.5 shrink-0"
                  aria-hidden="true"
                />
                <span>{jobLocation(job)}</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <HugeiconsIcon
                  icon={DollarCircleIcon}
                  strokeWidth={1.7}
                  className="size-3.5 shrink-0"
                  aria-hidden="true"
                />
                {formatSalary(job)}
              </span>
            </div>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          {job.status === 'DRAFT' ? (
            <Button
              variant="primary"
              size="sm"
              onClick={() => onPublish(job)}
              aria-label={`Publish ${job.title}`}
              className={CLAY_PRIMARY}
            >
              <HugeiconsIcon icon={CheckmarkCircle02Icon} strokeWidth={2} aria-hidden="true" />
              Publish posting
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
              Close posting
            </Button>
          ) : null}

          {job.applicationCount > 0 ? (
            <Link
              to={`/employer/applications?job=${job.id}`}
              aria-label={`Review ${formatInteger(job.applicationCount)} ${
                job.applicationCount === 1 ? 'application' : 'applications'
              } for ${job.title}`}
              className={buttonClassName({ variant: 'soft', size: 'sm' })}
            >
              <HugeiconsIcon icon={UserMultipleIcon} strokeWidth={1.8} aria-hidden="true" />
              Review applications
              <span
                aria-hidden="true"
                className="rounded-full bg-[var(--neu-surface-low)] px-1.5 py-0.5 text-[9.5px] font-bold leading-none tabular-nums text-[var(--muted-foreground)]"
              >
                {formatInteger(job.applicationCount)}
              </span>
            </Link>
          ) : null}

          <Button
            variant="destructive"
            size="sm"
            onClick={() => onRequestDelete(job)}
            aria-label={`Delete ${job.title}`}
            className="ms-auto"
          >
            <HugeiconsIcon icon={Delete02Icon} strokeWidth={1.8} aria-hidden="true" />
            Delete
          </Button>
        </div>

        {note ? (
          <p
            className={cn(
              'mt-3 rounded-[var(--neu-radius-control)] border px-3 py-2 text-[11px] leading-4',
              isWarning
                ? 'border-[color:var(--destructive)]/20 bg-[color:var(--destructive)]/6 text-[var(--neu-error-text)]'
                : 'border-[color:var(--border)] bg-[var(--neu-surface-soft)] text-[var(--muted-foreground)]',
            )}
          >
            {note}
          </p>
        ) : null}

        <p className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-[10.5px] text-[var(--muted-foreground)]">
          <span>
            {job.publishedAt
              ? `Posted ${formatDate(job.publishedAt)}`
              : `Created ${formatDate(job.createdAt)}`}
          </span>
          <MetaDot />
          <span>Updated {formatDateTime(job.updatedAt)}</span>
        </p>
      </header>

      <div className="space-y-6 px-5 py-5 md:px-6">
        <dl className="grid grid-cols-3 divide-x divide-[color:var(--border)] overflow-hidden rounded-[var(--neu-radius-control)] border border-[color:var(--border)] bg-[var(--neu-surface-soft)]">
          <Snapshot label="Applicants" value={formatInteger(job.applicationCount)} icon={UserMultipleIcon} />
          <Snapshot label="Views" value={formatInteger(job.viewCount)} icon={EyeIcon} />
          <Snapshot
            label="Openings"
            value={formatInteger(job.vacancies)}
            icon={Briefcase01Icon}
          />
        </dl>

        <section>
          <SectionLabel>About the role</SectionLabel>
          <Prose text={job.description} />
        </section>

        {job.responsibilities ? (
          <section>
            <SectionLabel>What you’ll do</SectionLabel>
            <BulletList text={job.responsibilities} />
          </section>
        ) : null}

        {job.requirements ? (
          <section>
            <SectionLabel>What we’re looking for</SectionLabel>
            <BulletList text={job.requirements} />
          </section>
        ) : null}

        {job.benefits ? (
          <section>
            <SectionLabel>What we offer</SectionLabel>
            <BulletList text={job.benefits} />
          </section>
        ) : null}

        <section className="border-t border-[color:var(--border)] pt-5">
          <SectionLabel>Posting details</SectionLabel>
          <dl className="mt-3 grid gap-x-5 gap-y-3 sm:grid-cols-2">
            <Detail label="Employment" value={EMPLOYMENT_TYPE_LABEL[job.employmentType]} />
            <Detail label="Experience" value={EXPERIENCE_LEVEL_LABEL[job.experienceLevel]} />
            <Detail label="Work mode" value={WORK_MODE_LABEL[job.workMode]} />
            <Detail label="Location" value={jobLocation(job)} />
            <Detail label="Compensation" value={formatSalary(job)} />
            <Detail label="Openings" value={String(job.vacancies)} />
            <Detail
              label="Applications close"
              value={job.applicationDeadline ? formatDate(job.applicationDeadline) : 'Rolling'}
            />
            <Detail
              label="Listing expires"
              value={job.expiresAt ? formatDate(job.expiresAt) : 'No expiry'}
            />
            <Detail
              label="Published"
              value={job.publishedAt ? formatDate(job.publishedAt) : 'Not published'}
            />
            <Detail
              label={job.closedAt ? 'Closed' : 'Last updated'}
              value={formatDate(job.closedAt ?? job.updatedAt)}
            />
          </dl>
        </section>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[color:var(--border)] pt-4 text-[10.5px] text-[var(--muted-foreground)]">
          <span>Job ID {job.id}</span>
          {job.applicationCount > 0 ? (
            <Link
              to={`/employer/applications?job=${job.id}`}
              className="inline-flex items-center gap-1 font-semibold text-[var(--neu-accent-ink)] transition-colors hover:text-[var(--primary)]"
            >
              Open application inbox
              <HugeiconsIcon icon={ArrowRight01Icon} strokeWidth={1.8} className="size-3" aria-hidden="true" />
            </Link>
          ) : null}
        </div>
      </div>
    </div>
  )
}

function Snapshot({
  label,
  value,
  icon,
}: {
  label: string
  value: string
  icon: typeof UserMultipleIcon
}) {
  return (
    <div className="flex min-w-0 flex-col gap-1 px-3 py-3.5 sm:px-4">
      <dt className="flex items-center gap-1.5 text-[9.5px] font-bold uppercase tracking-[0.1em] text-[var(--muted-foreground)]">
        <HugeiconsIcon icon={icon} strokeWidth={1.7} className="size-3" aria-hidden="true" />
        {label}
      </dt>
      <dd className="text-[18px] font-semibold leading-none tabular-nums tracking-[-0.03em] text-[var(--foreground)]">
        {value}
      </dd>
    </div>
  )
}

function SectionLabel({ children }: { children: ReactNode }) {
  return (
    <h3 className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.15em] text-[var(--neu-accent-ink)]">
      <span className="h-px w-4 bg-[var(--primary)]" aria-hidden="true" />
      {children}
    </h3>
  )
}

function Prose({ text }: { text: string }) {
  return (
    <div className="mt-2.5 space-y-2.5">
      {text
        .split('\n\n')
        .map((paragraph) => paragraph.trim())
        .filter(Boolean)
        .map((paragraph) => (
          <p key={paragraph} className="text-[12.5px] leading-6 text-[var(--muted-foreground)]">
            {paragraph}
          </p>
        ))}
    </div>
  )
}

function BulletList({ text }: { text: string }) {
  return (
    <ul className="mt-2.5 space-y-2">
      {text
        .split('\n')
        .map((item) => item.trim())
        .filter(Boolean)
        .map((item) => (
          <li
            key={item}
            className="flex items-start gap-2.5 text-[12.5px] leading-5 text-[var(--muted-foreground)]"
          >
            <span
              className="mt-[7px] size-1.5 shrink-0 rounded-full bg-[var(--primary)]/70"
              aria-hidden="true"
            />
            <span>{item}</span>
          </li>
        ))}
    </ul>
  )
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0">
      <dt className="text-[10px] font-semibold text-[var(--muted-foreground)]">{label}</dt>
      <dd className="mt-0.5 text-[12px] font-medium leading-5 text-[var(--foreground)]">{value}</dd>
    </div>
  )
}

function MetaDot() {
  return <span className="size-0.5 rounded-full bg-[var(--muted-foreground)]/50" aria-hidden="true" />
}
