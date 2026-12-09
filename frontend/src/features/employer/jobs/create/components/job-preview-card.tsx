import { HugeiconsIcon } from '@hugeicons/react'
import {
  Briefcase01Icon,
  Calendar03Icon,
  DollarCircleIcon,
  Location01Icon,
} from '@hugeicons/core-free-icons'
import type { ReactNode } from 'react'

import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { cn } from '@/lib/utils'
import {
  COMPANY,
  EMPLOYMENT_TYPE_LABEL,
  EXPERIENCE_LEVEL_LABEL,
  WORK_MODE_LABEL,
} from '../../data'
import { categoryName, JOB_SKILL_LABEL, JOB_TAG_LABEL } from '../../taxonomy'
import {
  type JobFormState,
  formatFormDate,
  formLocation,
  formSalary,
} from '../data'

interface JobPreviewCardProps {
  form: JobFormState
  className?: string
}

/**
 * Live candidate-side preview of the composer. It mirrors the information a
 * job card and detail page will show once the posting is published.
 */
export function JobPreviewCard({ form, className }: JobPreviewCardProps) {
  const title = form.title.trim()
  const category = categoryName(form.categoryId)
  const description = form.description.trim()
  const deadline = formatFormDate(form.applicationDeadline)
  const vacancyValue = form.vacancies.trim() || '1'
  const vacancyLabel = Number(vacancyValue) === 1 ? 'opening' : 'openings'
  const skills = form.skillIds.map((id) => JOB_SKILL_LABEL[id]).filter(Boolean)
  const tags = form.tagIds.map((id) => JOB_TAG_LABEL[id]).filter(Boolean)
  const visibleSkills = skills.slice(0, 4)
  const extraSkills = skills.length - visibleSkills.length

  return (
    <Card variant="raised" className={cn('gap-0 overflow-hidden py-0', className)}>
      <div className="border-b border-[color:var(--border)] px-4 pb-3 pt-4">
        <div className="flex items-center justify-between gap-3">
          <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--neu-accent-ink)]">
            Candidate preview
          </p>
          <Badge variant="soft">Draft</Badge>
        </div>
        <p className="mt-1 text-[11px] leading-4 text-[var(--muted-foreground)]">
          This is how the posting will read on the job board.
        </p>
      </div>

      <div className="px-4 py-4">
        <div className="flex items-start gap-3">
          <span
            aria-hidden="true"
            className="grid size-10 shrink-0 place-items-center rounded-[var(--neu-radius-control)] bg-[var(--primary)] [background-image:var(--neu-fill-primary)] text-sm font-bold text-[var(--primary-foreground)] shadow-[var(--neu-shadow-primary)]"
          >
            {COMPANY.name.slice(0, 1)}
          </span>
          <div className="min-w-0">
            <p className="truncate text-[12px] font-semibold text-[var(--foreground)]">
              {COMPANY.name}
            </p>
            <p className="mt-0.5 truncate text-[10.5px] text-[var(--muted-foreground)]">
              {category ?? 'Choose a category to place this role'}
            </p>
          </div>
        </div>

        <h3
          className={cn(
            'mt-4 text-lg font-bold leading-6 tracking-[-0.025em]',
            title ? 'text-[var(--foreground)]' : 'text-[var(--muted-foreground)]',
          )}
        >
          {title || 'Untitled role'}
        </h3>

        <div className="mt-2 flex flex-wrap gap-1.5">
          <PreviewChip>{EMPLOYMENT_TYPE_LABEL[form.employmentType]}</PreviewChip>
          <PreviewChip>{EXPERIENCE_LEVEL_LABEL[form.experienceLevel]}</PreviewChip>
          <PreviewChip>{WORK_MODE_LABEL[form.workMode]}</PreviewChip>
        </div>

        <div className="mt-3 grid gap-2 text-[11px] leading-4 text-[var(--muted-foreground)]">
          <PreviewFact icon={Location01Icon}>{formLocation(form)}</PreviewFact>
          <PreviewFact icon={DollarCircleIcon}>{formSalary(form)}</PreviewFact>
          <PreviewFact icon={Briefcase01Icon}>
            {vacancyValue} {vacancyLabel}
          </PreviewFact>
          <PreviewFact icon={Calendar03Icon}>
            {deadline ? `Applications close ${deadline}` : 'Rolling applications'}
          </PreviewFact>
        </div>

        <div className="mt-4 border-t border-[color:var(--border)] pt-3">
          <p
            className={cn(
              'line-clamp-4 text-[11.5px] leading-5',
              description ? 'text-[var(--foreground)]' : 'text-[var(--muted-foreground)]',
            )}
          >
            {description || 'Add a description to show candidates what this role is about.'}
          </p>
        </div>

        {skills.length > 0 ? (
          <div className="mt-3">
            <p className="text-[9.5px] font-bold uppercase tracking-[0.14em] text-[var(--muted-foreground)]">
              Skills
            </p>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {visibleSkills.map((skill) => (
                <span
                  key={skill}
                  className="rounded-[var(--neu-radius-small)] border border-[color:var(--border)] bg-[var(--neu-surface-soft)] px-2 py-1 text-[10px] font-medium text-[var(--foreground)]"
                >
                  {skill}
                </span>
              ))}
              {extraSkills > 0 ? (
                <span className="rounded-[var(--neu-radius-small)] px-2 py-1 text-[10px] font-semibold text-[var(--muted-foreground)]">
                  +{extraSkills} more
                </span>
              ) : null}
            </div>
          </div>
        ) : null}

        {tags.length > 0 ? (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {tags.slice(0, 3).map((tag) => (
              <span
                key={tag}
                className="rounded-full border border-[color:var(--border)] px-2 py-0.5 text-[9.5px] font-semibold text-[var(--muted-foreground)]"
              >
                {tag}
              </span>
            ))}
            {tags.length > 3 ? (
              <span className="px-1 py-0.5 text-[9.5px] font-semibold text-[var(--muted-foreground)]">
                +{tags.length - 3}
              </span>
            ) : null}
          </div>
        ) : null}
      </div>

      <div className="border-t border-[color:var(--border)] bg-[var(--neu-surface-soft)] px-4 py-2.5">
        <p className="text-[10px] leading-4 text-[var(--muted-foreground)]">
          Draft preview — candidates only see this after you publish.
        </p>
      </div>
    </Card>
  )
}

function PreviewChip({ children }: { children: ReactNode }) {
  return (
    <span className="rounded-full border border-[color:var(--border)] bg-[var(--neu-surface-soft)] px-2 py-0.5 text-[9.5px] font-semibold text-[var(--muted-foreground)]">
      {children}
    </span>
  )
}

function PreviewFact({
  icon,
  children,
}: {
  icon: typeof Location01Icon
  children: ReactNode
}) {
  return (
    <span className="flex min-w-0 items-center gap-1.5">
      <HugeiconsIcon
        icon={icon}
        strokeWidth={1.7}
        className="size-3.5 shrink-0 text-[var(--muted-foreground)]"
        aria-hidden="true"
      />
      <span className="min-w-0 truncate">{children}</span>
    </span>
  )
}
