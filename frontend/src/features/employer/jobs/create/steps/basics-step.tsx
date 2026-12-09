import { Field, FieldDescription, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Select, SelectItem } from '@/components/ui/select'
import {
  EMPLOYMENT_TYPE_LABEL,
  EXPERIENCE_LEVEL_LABEL,
  WORK_MODE_LABEL,
  type EmploymentType,
  type ExperienceLevel,
  type WorkMode,
} from '../../data'
import { JOB_CATEGORIES } from '../../taxonomy'
import { JOB_FORM_LIMITS, type JobFormErrors, type JobFormState } from '../data'
import { CharacterCount, FormErrorText, RequiredMark } from '../components/form-hints'

interface BasicsStepProps {
  form: JobFormState
  errors: JobFormErrors
  onChange: (patch: Partial<JobFormState>) => void
}

export function BasicsStep({ form, errors, onChange }: BasicsStepProps) {
  return (
    <div className="grid gap-5">
      <div>
        <h2 className="text-xl font-bold tracking-[-0.025em] text-[var(--foreground)]">
          Start with the role
        </h2>
        <p className="mt-1 max-w-2xl text-sm leading-relaxed text-[var(--muted-foreground)]">
          Give candidates the short version first: what the job is, where it sits, and how the
          team works.
        </p>
      </div>

      <Field data-invalid={errors.title ? true : undefined}>
        <div className="flex items-baseline justify-between gap-3">
          <FieldLabel htmlFor="job-title">
            Role title
            <RequiredMark />
          </FieldLabel>
          <CharacterCount value={form.title} max={JOB_FORM_LIMITS.title} />
        </div>
        <Input
          id="job-title"
          value={form.title}
          maxLength={JOB_FORM_LIMITS.title}
          placeholder="e.g. Senior Backend Engineer"
          autoComplete="off"
          required
          aria-invalid={errors.title ? true : undefined}
          aria-describedby={errors.title ? 'job-title-error' : 'job-title-help'}
          onChange={(event) => onChange({ title: event.target.value })}
        />
        {errors.title ? (
          <FormErrorText id="job-title-error">{errors.title}</FormErrorText>
        ) : (
          <FieldDescription id="job-title-help">
            Use the title candidates would search for — avoid internal codes.
          </FieldDescription>
        )}
      </Field>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field data-invalid={errors.categoryId ? true : undefined}>
          <FieldLabel htmlFor="job-category">
            Category
            <RequiredMark />
          </FieldLabel>
          <Select
            id="job-category"
            value={form.categoryId}
            required
            aria-invalid={errors.categoryId ? true : undefined}
            aria-describedby={errors.categoryId ? 'job-category-error' : 'job-category-help'}
            onChange={(event) => onChange({ categoryId: event.target.value })}
          >
            <SelectItem value="" disabled>
              Choose a category
            </SelectItem>
            {JOB_CATEGORIES.map((category) => (
              <SelectItem key={category.id} value={String(category.id)}>
                {category.name}
              </SelectItem>
            ))}
          </Select>
          {errors.categoryId ? (
            <FormErrorText id="job-category-error">{errors.categoryId}</FormErrorText>
          ) : (
            <FieldDescription id="job-category-help">
              The closest match keeps the posting in the right search results.
            </FieldDescription>
          )}
        </Field>

        <Field data-invalid={errors.vacancies ? true : undefined}>
          <FieldLabel htmlFor="job-vacancies">
            Openings
            <RequiredMark />
          </FieldLabel>
          <Input
            id="job-vacancies"
            type="number"
            min={1}
            max={JOB_FORM_LIMITS.vacancies}
            step={1}
            inputMode="numeric"
            value={form.vacancies}
            required
            aria-invalid={errors.vacancies ? true : undefined}
            aria-describedby={errors.vacancies ? 'job-vacancies-error' : 'job-vacancies-help'}
            onChange={(event) => onChange({ vacancies: event.target.value })}
          />
          {errors.vacancies ? (
            <FormErrorText id="job-vacancies-error">{errors.vacancies}</FormErrorText>
          ) : (
            <FieldDescription id="job-vacancies-help">
              How many people are you hiring for this posting?
            </FieldDescription>
          )}
        </Field>
      </div>

      <div className="grid gap-5 sm:grid-cols-3">
        <Field data-invalid={errors.employmentType ? true : undefined}>
          <FieldLabel htmlFor="job-employment-type">
            Employment
            <RequiredMark />
          </FieldLabel>
          <Select
            id="job-employment-type"
            value={form.employmentType}
            required
            aria-invalid={errors.employmentType ? true : undefined}
            onChange={(event) =>
              onChange({ employmentType: event.target.value as EmploymentType })
            }
          >
            {Object.entries(EMPLOYMENT_TYPE_LABEL).map(([value, label]) => (
              <SelectItem key={value} value={value}>
                {label}
              </SelectItem>
            ))}
          </Select>
          {errors.employmentType ? (
            <FormErrorText id="job-employment-type-error">{errors.employmentType}</FormErrorText>
          ) : null}
        </Field>

        <Field data-invalid={errors.experienceLevel ? true : undefined}>
          <FieldLabel htmlFor="job-experience-level">
            Experience
            <RequiredMark />
          </FieldLabel>
          <Select
            id="job-experience-level"
            value={form.experienceLevel}
            required
            aria-invalid={errors.experienceLevel ? true : undefined}
            onChange={(event) =>
              onChange({ experienceLevel: event.target.value as ExperienceLevel })
            }
          >
            {Object.entries(EXPERIENCE_LEVEL_LABEL).map(([value, label]) => (
              <SelectItem key={value} value={value}>
                {label}
              </SelectItem>
            ))}
          </Select>
          {errors.experienceLevel ? (
            <FormErrorText id="job-experience-level-error">{errors.experienceLevel}</FormErrorText>
          ) : null}
        </Field>

        <Field data-invalid={errors.workMode ? true : undefined}>
          <FieldLabel htmlFor="job-work-mode">
            Work mode
            <RequiredMark />
          </FieldLabel>
          <Select
            id="job-work-mode"
            value={form.workMode}
            required
            aria-invalid={errors.workMode ? true : undefined}
            onChange={(event) => onChange({ workMode: event.target.value as WorkMode })}
          >
            {Object.entries(WORK_MODE_LABEL).map(([value, label]) => (
              <SelectItem key={value} value={value}>
                {label}
              </SelectItem>
            ))}
          </Select>
          {errors.workMode ? (
            <FormErrorText id="job-work-mode-error">{errors.workMode}</FormErrorText>
          ) : null}
        </Field>
      </div>
    </div>
  )
}
