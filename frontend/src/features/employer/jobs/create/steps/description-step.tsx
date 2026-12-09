import { HugeiconsIcon } from '@hugeicons/react'
import { TickIcon } from '@hugeicons/core-free-icons'

import { Field, FieldDescription, FieldLabel } from '@/components/ui/field'
import { Textarea } from '@/components/ui/textarea'
import { cn } from '@/lib/utils'
import {
  JOB_SKILL_GROUPS,
  JOB_TAGS,
  SKILL_LIMIT,
  TAG_LIMIT,
} from '../../taxonomy'
import { JOB_FORM_LIMITS, type JobFormErrors, type JobFormState } from '../data'
import { CharacterCount, FormErrorText, RequiredMark } from '../components/form-hints'

interface DescriptionStepProps {
  form: JobFormState
  errors: JobFormErrors
  onChange: (patch: Partial<JobFormState>) => void
}

export function DescriptionStep({ form, errors, onChange }: DescriptionStepProps) {
  const skillLimitReached = form.skillIds.length >= SKILL_LIMIT
  const tagLimitReached = form.tagIds.length >= TAG_LIMIT

  function toggleSkill(id: number) {
    const selected = form.skillIds.includes(id)
    if (!selected && skillLimitReached) return
    onChange({
      skillIds: selected ? form.skillIds.filter((item) => item !== id) : [...form.skillIds, id],
    })
  }

  function toggleTag(id: number) {
    const selected = form.tagIds.includes(id)
    if (!selected && tagLimitReached) return
    onChange({
      tagIds: selected ? form.tagIds.filter((item) => item !== id) : [...form.tagIds, id],
    })
  }

  return (
    <div className="grid gap-7">
      <div>
        <h2 className="text-xl font-bold tracking-[-0.025em] text-[var(--foreground)]">
          Tell candidates the story
        </h2>
        <p className="mt-1 max-w-2xl text-sm leading-relaxed text-[var(--muted-foreground)]">
          Write for someone deciding whether to spend an evening on an application. Be specific
          about the work, the team, and what a good first year looks like.
        </p>
      </div>

      <Field data-invalid={errors.description ? true : undefined}>
        <div className="flex items-baseline justify-between gap-3">
          <FieldLabel htmlFor="job-description">
            Role description
            <RequiredMark />
          </FieldLabel>
          <CharacterCount value={form.description} max={JOB_FORM_LIMITS.description} />
        </div>
        <Textarea
          id="job-description"
          value={form.description}
          maxLength={JOB_FORM_LIMITS.description}
          rows={8}
          placeholder="Introduce the team, the problem this role owns, and why the work matters now."
          required
          aria-invalid={errors.description ? true : undefined}
          aria-describedby={errors.description ? 'job-description-error' : 'job-description-help'}
          onChange={(event) => onChange({ description: event.target.value })}
        />
        {errors.description ? (
          <FormErrorText id="job-description-error">{errors.description}</FormErrorText>
        ) : (
          <FieldDescription id="job-description-help">
            Two or three focused paragraphs work better than a list of every technology in the
            stack.
          </FieldDescription>
        )}
      </Field>

      <div className="grid gap-5">
        <OptionalProseField
          id="job-responsibilities"
          label="What you’ll do"
          value={form.responsibilities}
          max={JOB_FORM_LIMITS.responsibilities}
          error={errors.responsibilities}
          placeholder={'Own the checkout services end to end.\nLead design reviews for the platform team.\nMentor engineers and improve incident follow-through.'}
          help="One responsibility per line — each line becomes a bullet."
          onChange={(value) => onChange({ responsibilities: value })}
        />

        <OptionalProseField
          id="job-requirements"
          label="What we’re looking for"
          value={form.requirements}
          max={JOB_FORM_LIMITS.requirements}
          error={errors.requirements}
          placeholder={'7+ years building backend services.\nStrong relational database fundamentals.\nClear written communication.'}
          help="One requirement per line. Keep the must-haves distinct from the nice-to-haves."
          onChange={(value) => onChange({ requirements: value })}
        />

        <OptionalProseField
          id="job-benefits"
          label="What we offer"
          value={form.benefits}
          max={JOB_FORM_LIMITS.benefits}
          error={errors.benefits}
          placeholder={'Full medical, dental, and vision coverage.\nUSD 3,000 annual learning budget.\nHybrid schedule with two office days.'}
          help="One benefit per line. Concrete details are more useful than 'great culture'."
          onChange={(value) => onChange({ benefits: value })}
        />
      </div>

      <section
        className="grid gap-4 border-t border-[color:var(--border)] pt-5"
        aria-labelledby="job-skills-heading"
      >
        <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h3
              id="job-skills-heading"
              className="text-sm font-bold tracking-[-0.01em] text-[var(--foreground)]"
            >
              Skills and tags
            </h3>
            <p className="mt-0.5 text-[11.5px] leading-5 text-[var(--muted-foreground)]">
              Optional. These help candidates find the role and scan the fit.
            </p>
          </div>
          <span className="text-[10.5px] tabular-nums text-[var(--muted-foreground)]">
            {form.skillIds.length} / {SKILL_LIMIT} skills · {form.tagIds.length} / {TAG_LIMIT} tags
          </span>
        </div>

        {errors.skillIds ? <FormErrorText id="job-skills-error">{errors.skillIds}</FormErrorText> : null}
        {errors.tagIds ? <FormErrorText id="job-tags-error">{errors.tagIds}</FormErrorText> : null}

        <div className="grid gap-4">
          {JOB_SKILL_GROUPS.map((group) => (
            <div key={group.label}>
              <p className="text-[9.5px] font-bold uppercase tracking-[0.14em] text-[var(--muted-foreground)]">
                {group.label}
              </p>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {group.options.map((skill) => {
                  const selected = form.skillIds.includes(skill.id)
                  return (
                    <SelectionChip
                      key={skill.id}
                      label={skill.name}
                      selected={selected}
                      disabled={!selected && skillLimitReached}
                      onClick={() => toggleSkill(skill.id)}
                    />
                  )
                })}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-1 border-t border-[color:var(--border)] pt-4">
          <p className="text-[9.5px] font-bold uppercase tracking-[0.14em] text-[var(--muted-foreground)]">
            Tags
          </p>
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {JOB_TAGS.map((tag) => {
              const selected = form.tagIds.includes(tag.id)
              return (
                <SelectionChip
                  key={tag.id}
                  label={tag.name}
                  selected={selected}
                  disabled={!selected && tagLimitReached}
                  onClick={() => toggleTag(tag.id)}
                />
              )
            })}
          </div>
        </div>
      </section>
    </div>
  )
}

function OptionalProseField({
  id,
  label,
  value,
  max,
  error,
  placeholder,
  help,
  onChange,
}: {
  id: string
  label: string
  value: string
  max: number
  error: string | undefined
  placeholder: string
  help: string
  onChange: (value: string) => void
}) {
  return (
    <Field data-invalid={error ? true : undefined}>
      <div className="flex items-baseline justify-between gap-3">
        <FieldLabel htmlFor={id}>{label}</FieldLabel>
        <CharacterCount value={value} max={max} />
      </div>
      <Textarea
        id={id}
        value={value}
        maxLength={max}
        rows={5}
        placeholder={placeholder}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error` : `${id}-help`}
        onChange={(event) => onChange(event.target.value)}
      />
      {error ? (
        <FormErrorText id={`${id}-error`}>{error}</FormErrorText>
      ) : (
        <FieldDescription id={`${id}-help`}>{help}</FieldDescription>
      )}
    </Field>
  )
}

function SelectionChip({
  label,
  selected,
  disabled,
  onClick,
}: {
  label: string
  selected: boolean
  disabled: boolean
  onClick: () => void
}) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      disabled={disabled}
      onClick={onClick}
      className={cn(
        'inline-flex h-7 items-center gap-1 rounded-full border px-2.5 text-[10.5px] font-semibold outline-hidden transition-[background-color,color,box-shadow,opacity] duration-[var(--neu-duration)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--ring)] disabled:cursor-not-allowed disabled:opacity-40 motion-reduce:transition-none',
        selected
          ? 'border-transparent bg-[var(--primary)] [background-image:var(--neu-fill-primary)] text-[var(--primary-foreground)] shadow-[var(--neu-shadow-primary)]'
          : 'border-[color:var(--border)] bg-[var(--neu-surface)] text-[var(--foreground)] shadow-[var(--neu-shadow-raised-sm)] hover:bg-[var(--neu-surface-soft)] hover:shadow-[var(--neu-shadow-hover)]',
      )}
    >
      {selected ? (
        <HugeiconsIcon icon={TickIcon} strokeWidth={3} className="size-3" aria-hidden="true" />
      ) : null}
      {label}
    </button>
  )
}
