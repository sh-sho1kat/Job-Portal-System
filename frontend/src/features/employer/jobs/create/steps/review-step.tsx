import { HugeiconsIcon } from '@hugeicons/react'
import { Edit02Icon } from '@hugeicons/core-free-icons'
import type { ReactNode } from 'react'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import {
  EMPLOYMENT_TYPE_LABEL,
  EXPERIENCE_LEVEL_LABEL,
  WORK_MODE_LABEL,
} from '../../data'
import { COMPANY } from '../../data'
import {
  categoryName,
  JOB_SKILL_LABEL,
  JOB_TAG_LABEL,
} from '../../taxonomy'
import {
  formatFormDate,
  formLocation,
  formSalary,
  hasErrors,
  validateAll,
  type JobFormState,
} from '../data'

interface ReviewStepProps {
  form: JobFormState
  onEditStep: (step: number) => void
}

export function ReviewStep({ form, onEditStep }: ReviewStepProps) {
  const ready = !hasErrors(validateAll(form))
  const category = categoryName(form.categoryId)
  const openings = Number(form.vacancies) || 1
  const skills = form.skillIds.map((id) => JOB_SKILL_LABEL[id]).filter(Boolean)
  const tags = form.tagIds.map((id) => JOB_TAG_LABEL[id]).filter(Boolean)

  return (
    <div className="grid gap-6">
      <div>
        <h2 className="text-xl font-bold tracking-[-0.025em] text-[var(--foreground)]">
          Review and publish
        </h2>
        <p className="mt-1 max-w-2xl text-sm leading-relaxed text-[var(--muted-foreground)]">
          Read it the way a candidate would. Saving as a draft keeps it private; publishing puts it
          on the public job board immediately.
        </p>
      </div>

      <Card variant="inset" className="gap-0 px-4 py-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-center gap-2">
            <Badge variant="soft">Draft</Badge>
            <span className="text-[10.5px] font-medium text-[var(--muted-foreground)]">
              {COMPANY.name}
            </span>
          </div>
          <Button
            variant="ghost"
            size="sm"
            className="h-7 px-2 text-[10.5px]"
            onClick={() => onEditStep(0)}
          >
            <HugeiconsIcon icon={Edit02Icon} strokeWidth={1.8} aria-hidden="true" />
            Edit basics
          </Button>
        </div>

        <h3 className="mt-3 text-xl font-bold leading-7 tracking-[-0.025em] text-[var(--foreground)]">
          {form.title.trim() || 'Untitled role'}
        </h3>
        <p className="mt-1 text-[11.5px] font-medium text-[var(--muted-foreground)]">
          {category ?? 'No category selected'}
        </p>

        <div className="mt-3 flex flex-wrap gap-1.5">
          <MetaChip>{EMPLOYMENT_TYPE_LABEL[form.employmentType]}</MetaChip>
          <MetaChip>{EXPERIENCE_LEVEL_LABEL[form.experienceLevel]}</MetaChip>
          <MetaChip>{WORK_MODE_LABEL[form.workMode]}</MetaChip>
          <MetaChip>{formLocation(form)}</MetaChip>
        </div>

        <dl className="mt-4 grid gap-x-5 gap-y-3 border-t border-[color:var(--border)] pt-4 sm:grid-cols-2">
          <Fact label="Compensation" value={formSalary(form)} />
          <Fact label="Openings" value={`${openings} ${openings === 1 ? 'person' : 'people'}`} />
          <Fact
            label="Applications close"
            value={formatFormDate(form.applicationDeadline) ?? 'Rolling'}
          />
          <Fact
            label="Listing expires"
            value={formatFormDate(form.expiresAt) ?? 'No expiry'}
          />
        </dl>
      </Card>

      <ReviewBlock
        title="About the role"
        empty={!form.description.trim()}
        onEdit={() => onEditStep(2)}
      >
        <p className="whitespace-pre-line text-[12.5px] leading-6 text-[var(--foreground)]">
          {form.description.trim()}
        </p>
      </ReviewBlock>

      <div className="grid gap-6 border-t border-[color:var(--border)] pt-5 md:grid-cols-3">
        <ReviewList
          title="Responsibilities"
          value={form.responsibilities}
          onEdit={() => onEditStep(2)}
        />
        <ReviewList
          title="Requirements"
          value={form.requirements}
          onEdit={() => onEditStep(2)}
        />
        <ReviewList title="Benefits" value={form.benefits} onEdit={() => onEditStep(2)} />
      </div>

      <section className="border-t border-[color:var(--border)] pt-5">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-bold text-[var(--foreground)]">Skills and tags</h3>
            <p className="mt-0.5 text-[11.5px] text-[var(--muted-foreground)]">
              Optional discovery aids shown with the posting.
            </p>
          </div>
          <Button
            variant="ghost"
            size="sm"
            className="h-7 px-2 text-[10.5px]"
            onClick={() => onEditStep(2)}
          >
            <HugeiconsIcon icon={Edit02Icon} strokeWidth={1.8} aria-hidden="true" />
            Edit
          </Button>
        </div>

        <div className="mt-3 flex flex-wrap gap-1.5">
          {skills.length > 0 ? (
            skills.map((skill) => (
              <span
                key={skill}
                className="rounded-[var(--neu-radius-small)] border border-[color:var(--border)] bg-[var(--neu-surface-soft)] px-2 py-1 text-[10.5px] font-medium text-[var(--foreground)]"
              >
                {skill}
              </span>
            ))
          ) : (
            <span className="text-[11.5px] text-[var(--muted-foreground)]">No skills selected.</span>
          )}
        </div>
        {tags.length > 0 ? (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {tags.map((tag) => (
              <span
                key={tag}
                className="rounded-full border border-[color:var(--border)] px-2 py-0.5 text-[10px] font-semibold text-[var(--muted-foreground)]"
              >
                {tag}
              </span>
            ))}
          </div>
        ) : null}
      </section>

      <div
        className={
          ready
            ? 'rounded-[var(--neu-radius-control)] border border-[color:var(--success)]/25 bg-[color:var(--success)]/8 px-4 py-3'
            : 'rounded-[var(--neu-radius-control)] border border-[color:var(--destructive)]/25 bg-[color:var(--destructive)]/6 px-4 py-3'
        }
      >
        <div className="flex items-center gap-2">
          <Badge variant={ready ? 'success' : 'destructive'}>
            {ready ? 'Ready to publish' : 'Needs attention'}
          </Badge>
        </div>
        <p
          className={
            ready
              ? 'mt-2 text-[11.5px] leading-5 text-[var(--neu-success-text)]'
              : 'mt-2 text-[11.5px] leading-5 text-[var(--neu-error-text)]'
          }
        >
          {ready
            ? 'All required fields are complete. Publishing makes this posting visible on the public job board; you can close it later from the ledger.'
            : 'Some fields still need attention. Use the edit actions above or the checklist to fix them before saving.'}
        </p>
      </div>
    </div>
  )
}

function MetaChip({ children }: { children: string }) {
  return (
    <span className="rounded-full border border-[color:var(--border)] bg-[var(--neu-surface)] px-2 py-0.5 text-[9.5px] font-semibold text-[var(--muted-foreground)]">
      {children}
    </span>
  )
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-[9.5px] font-bold uppercase tracking-[0.12em] text-[var(--muted-foreground)]">
        {label}
      </dt>
      <dd className="mt-0.5 text-[11.5px] font-medium text-[var(--foreground)]">{value}</dd>
    </div>
  )
}

function ReviewBlock({
  title,
  empty,
  onEdit,
  children,
}: {
  title: string
  empty: boolean
  onEdit: () => void
  children: ReactNode
}) {
  return (
    <section className="border-t border-[color:var(--border)] pt-5">
      <div className="flex items-center justify-between gap-3">
        <h3 className="text-sm font-bold text-[var(--foreground)]">{title}</h3>
        <Button
          variant="ghost"
          size="sm"
          className="h-7 px-2 text-[10.5px]"
          onClick={onEdit}
        >
          <HugeiconsIcon icon={Edit02Icon} strokeWidth={1.8} aria-hidden="true" />
          Edit
        </Button>
      </div>
      <div className="mt-2">
        {empty ? (
          <p className="text-[11.5px] text-[var(--muted-foreground)]">No description added.</p>
        ) : (
          children
        )}
      </div>
    </section>
  )
}

function ReviewList({
  title,
  value,
  onEdit,
}: {
  title: string
  value: string
  onEdit: () => void
}) {
  const lines = value
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
  const visible = lines.slice(0, 4)

  return (
    <div>
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-sm font-bold text-[var(--foreground)]">{title}</h3>
        <Button
          variant="ghost"
          size="icon"
          className="size-7 text-[var(--muted-foreground)]"
          aria-label={`Edit ${title.toLowerCase()}`}
          onClick={onEdit}
        >
          <HugeiconsIcon icon={Edit02Icon} strokeWidth={1.8} aria-hidden="true" />
        </Button>
      </div>
      {visible.length > 0 ? (
        <ul className="mt-1.5 space-y-1">
          {visible.map((line, index) => (
            <li
              key={`${line}-${index}`}
              className="flex gap-1.5 text-[11px] leading-5 text-[var(--foreground)]"
            >
              <span className="mt-2 size-1 shrink-0 rounded-full bg-[var(--primary)]" aria-hidden="true" />
              <span>{line}</span>
            </li>
          ))}
          {lines.length > visible.length ? (
            <li className="ps-2.5 text-[10px] font-medium text-[var(--muted-foreground)]">
              +{lines.length - visible.length} more
            </li>
          ) : null}
        </ul>
      ) : (
        <p className="mt-1.5 text-[11px] text-[var(--muted-foreground)]">Not added.</p>
      )}
    </div>
  )
}
