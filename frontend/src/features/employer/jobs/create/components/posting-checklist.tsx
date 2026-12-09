import { HugeiconsIcon } from '@hugeicons/react'
import { TickIcon } from '@hugeicons/core-free-icons'

import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { cn } from '@/lib/utils'
import { hasErrors, validateAll, validateStep, type JobFormState } from '../data'

/**
 * Readiness rail for the composer. Required items track the fields the job
 * service rejects when missing; optional items only report whether they were
 * added or need attention.
 */
export function PostingChecklist({ form }: { form: JobFormState }) {
  const roleErrors = validateStep(0, form)
  const logisticsErrors = validateStep(1, form)
  const descriptionErrors = validateStep(2, form)
  const allErrors = validateAll(form)

  const roleReady = !hasErrors(roleErrors)
  const locationReady = !logisticsErrors.city && !logisticsErrors.country
  const descriptionReady = !hasErrors(descriptionErrors)
  const requiredComplete = [roleReady, locationReady, descriptionReady].filter(Boolean).length
  const locationNote =
    form.workMode === 'REMOTE'
      ? 'Remote roles can leave the city and country blank.'
      : 'City and country are required for this work mode.'

  const payTouched =
    form.salaryMin.trim().length > 0 ||
    form.salaryMax.trim().length > 0 ||
    form.applicationDeadline !== undefined ||
    form.expiresAt !== undefined
  const payValid =
    !logisticsErrors.salaryMin &&
    !logisticsErrors.salaryMax &&
    !logisticsErrors.salaryPeriod &&
    !logisticsErrors.salaryCurrency &&
    !logisticsErrors.applicationDeadline &&
    !logisticsErrors.expiresAt

  const extras = form.skillIds.length + form.tagIds.length
  const ready = !hasErrors(allErrors)

  return (
    <Card variant="raised" className="gap-0 overflow-hidden py-0">
      <div className="border-b border-[color:var(--border)] px-4 pb-3 pt-4">
        <div className="flex items-center justify-between gap-3">
          <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--neu-accent-ink)]">
            Publish checklist
          </p>
          <Badge variant={ready ? 'success' : 'soft'}>
            {ready ? 'Ready' : requiredComplete === 3 ? 'Check fields' : `${requiredComplete}/3`}
          </Badge>
        </div>
        <div
          className="mt-2 h-1.5 overflow-hidden rounded-full bg-[var(--neu-surface-low)] shadow-[var(--neu-shadow-inset)]"
          role="progressbar"
          aria-label="Required posting fields complete"
          aria-valuemin={0}
          aria-valuemax={3}
          aria-valuenow={requiredComplete}
        >
          <span
            className="block h-full rounded-full bg-[var(--success)] transition-[width] duration-[var(--neu-duration)] motion-reduce:transition-none"
            style={{ width: `${(requiredComplete / 3) * 100}%` }}
          />
        </div>
      </div>

      <div className="px-4 py-3">
        <ul className="space-y-2.5">
          <CheckRow label="Role basics" hint="Title, category, and employment details" done={roleReady} />
          <CheckRow label="Location" hint={locationNote} done={locationReady} />
          <CheckRow
            label="Description"
            hint="About the role and any supporting detail"
            done={descriptionReady}
          />
          <CheckRow
            label="Pay & dates"
            hint={payTouched ? (payValid ? 'Optional details look good' : 'Check the highlighted fields') : 'Optional — add compensation or deadlines'}
            done={payTouched && payValid}
            optional={!payTouched}
            warning={payTouched && !payValid}
          />
          <CheckRow
            label="Skills & tags"
            hint={extras > 0 ? `${extras} selected` : 'Optional — help candidates find the role'}
            done={extras > 0}
            optional={extras === 0}
          />
        </ul>
      </div>

      <div className="border-t border-[color:var(--border)] bg-[var(--neu-surface-soft)] px-4 py-2.5">
        <p className="text-[10px] leading-4 text-[var(--muted-foreground)]">
          Draft and publish use the same required fields. Optional fields can be left blank.
        </p>
      </div>
    </Card>
  )
}

function CheckRow({
  label,
  hint,
  done,
  optional = false,
  warning = false,
}: {
  label: string
  hint: string
  done: boolean
  optional?: boolean
  warning?: boolean
}) {
  return (
    <li className="flex items-start gap-2.5">
      <span
        aria-hidden="true"
        className={cn(
          'mt-0.5 grid size-4 shrink-0 place-items-center rounded-full border',
          done
            ? 'border-transparent bg-[color:var(--success)]/15 text-[var(--neu-success-text)]'
            : optional
              ? 'border-[color:var(--border)] bg-[var(--neu-surface)]'
              : warning
                ? 'border-[color:var(--destructive)]/40 bg-[color:var(--destructive)]/8'
                : 'border-[color:var(--border)] bg-[var(--neu-surface)]',
        )}
      >
        {done ? <HugeiconsIcon icon={TickIcon} strokeWidth={3} className="size-2.5" /> : null}
      </span>
      <div className="min-w-0">
        <p className="text-[11px] font-semibold leading-4 text-[var(--foreground)]">{label}</p>
        <p
          className={cn(
            'mt-0.5 text-[10px] leading-4',
            warning ? 'text-[var(--neu-error-text)]' : 'text-[var(--muted-foreground)]',
          )}
        >
          {hint}
        </p>
      </div>
    </li>
  )
}
