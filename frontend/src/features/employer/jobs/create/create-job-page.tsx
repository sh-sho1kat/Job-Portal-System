import * as React from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import {
  AlertCircleIcon,
  ArrowLeft01Icon,
  ArrowRight01Icon,
  CheckmarkCircle02Icon,
  Note01Icon,
} from '@hugeicons/core-free-icons'
import { Link, useNavigate } from 'react-router-dom'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { addEmployerJob, type CreatedJobRouteState } from '../store'
import {
  EMPTY_JOB_FORM,
  JOB_STEPS,
  fieldErrorCount,
  firstInvalidStep,
  hasErrors,
  toJobDraft,
  validateAll,
  validateStep,
  type JobFormErrors,
  type JobFormState,
} from './data'
import { JobFormStepper } from './components/job-form-stepper'
import { JobPreviewCard } from './components/job-preview-card'
import { PostingChecklist } from './components/posting-checklist'
import { BasicsStep } from './steps/basics-step'
import { DescriptionStep } from './steps/description-step'
import { LogisticsStep } from './steps/logistics-step'
import { ReviewStep } from './steps/review-step'

const CLAY_PRIMARY =
  'border-transparent [background-image:var(--neu-fill-primary)] text-[var(--primary-foreground)] shadow-[var(--neu-shadow-primary)] hover:shadow-[var(--neu-shadow-primary-hover)]'

/**
 * Create-job composer.
 *
 * The form follows `CreateJobRequest` and the service's validation rules. The
 * local store stands in for the API: "Save as draft" maps to create, and
 * "Publish job" maps to create followed by publish. A hard reload restores the
 * seeded ledger.
 */
export function EmployerCreateJobPage() {
  const navigate = useNavigate()
  const [form, setForm] = React.useState<JobFormState>(() => ({
    ...EMPTY_JOB_FORM,
    skillIds: [],
    tagIds: [],
  }))
  const [step, setStep] = React.useState(0)
  const [reached, setReached] = React.useState(0)
  const [errors, setErrors] = React.useState<JobFormErrors>({})
  const [formError, setFormError] = React.useState('')
  const [announcement, setAnnouncement] = React.useState('')
  const formRef = React.useRef<HTMLDivElement>(null)

  function scrollToForm() {
    window.requestAnimationFrame(() => {
      formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    })
  }

  function patchForm(patch: Partial<JobFormState>) {
    setForm((current) => ({ ...current, ...patch }))
    setFormError('')
    setErrors((current) => {
      const keys = Object.keys(patch) as (keyof JobFormState)[]
      if ('salaryMin' in patch || 'salaryMax' in patch) {
        keys.push('salaryMin', 'salaryMax')
      }
      if (patch.workMode === 'REMOTE') {
        keys.push('city', 'country')
      }
      if (!keys.some((key) => current[key])) return current
      const next = { ...current }
      for (const key of keys) delete next[key]
      return next
    })
  }

  function goToStep(index: number) {
    setStep(index)
    setReached((current) => Math.max(current, index))
    scrollToForm()
  }

  function showValidationErrors(nextErrors: JobFormErrors) {
    const count = fieldErrorCount(nextErrors)
    const first = firstInvalidStep(nextErrors) ?? 0

    setErrors(nextErrors)
    setReached((current) => Math.max(current, first))
    setStep(first)

    const message = `${count === 1 ? '1 field needs' : `${count} fields need`} attention. Check ${JOB_STEPS[first]?.label.toLowerCase() ?? 'the form'}.`
    setFormError(message)
    setAnnouncement(message)
    scrollToForm()
  }

  function goNext() {
    const stepErrors = validateStep(step, form)
    if (hasErrors(stepErrors)) {
      showValidationErrors(stepErrors)
      return
    }

    setErrors({})
    setFormError('')
    goToStep(Math.min(step + 1, JOB_STEPS.length - 1))
  }

  function goBack() {
    if (step === 0) return
    setStep(step - 1)
    scrollToForm()
  }

  function save(mode: 'draft' | 'publish') {
    const nextErrors = validateAll(form)
    if (hasErrors(nextErrors)) {
      showValidationErrors(nextErrors)
      return
    }

    const job = addEmployerJob(toJobDraft(form), mode === 'publish')
    const state: CreatedJobRouteState = { createdJobId: job.id }
    navigate('/employer/jobs', { replace: true, state })
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (step === JOB_STEPS.length - 1) {
      save('publish')
    } else {
      goNext()
    }
  }

  return (
    <div className="mx-auto w-full max-w-[88rem] px-4 pb-16 pt-7 md:px-6 lg:px-8 lg:pt-9">
      <p className="sr-only" role="status" aria-live="polite">
        {announcement}
      </p>

      <header className="max-w-3xl">
        <Link
          to="/employer/jobs"
          className="inline-flex items-center gap-1.5 rounded-[var(--neu-radius-small)] text-[11px] font-semibold text-[var(--muted-foreground)] outline-hidden transition-colors hover:text-[var(--neu-accent-ink)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ring)]"
        >
          <HugeiconsIcon icon={ArrowLeft01Icon} strokeWidth={1.8} aria-hidden="true" className="size-3.5" />
          All jobs
        </Link>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[var(--neu-accent-ink)]">
            Hiring desk
          </p>
          <Badge variant="soft">New posting</Badge>
        </div>
        <h1 className="mt-2 text-[30px] font-bold leading-tight tracking-[-0.04em] text-[var(--foreground)] md:text-[36px]">
          Create a job
        </h1>
        <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-[var(--muted-foreground)]">
          Shape the brief candidates will see. Save it privately as a draft, or publish it to the
          public job board when the details are ready.
        </p>
      </header>

      <div className="mt-6 grid gap-5 xl:grid-cols-[minmax(0,1fr)_21rem] xl:items-start">
        <div ref={formRef} className="min-w-0 scroll-mt-24">
          <Card variant="raised" className="gap-0 overflow-hidden py-0">
            <div className="border-b border-[color:var(--border)] px-4 py-3.5 md:px-5">
              <JobFormStepper
                steps={JOB_STEPS}
                current={step}
                reached={reached}
                onStepSelect={goToStep}
              />
            </div>

            <form onSubmit={handleSubmit} noValidate>
              <div className="px-4 py-5 md:px-5">
                {formError ? (
                  <div
                    role="alert"
                    className="mb-5 flex items-start gap-2.5 rounded-[var(--neu-radius-control)] border border-[color:var(--destructive)]/25 bg-[color:var(--destructive)]/6 px-3 py-2.5 text-[12px] font-medium leading-5 text-[var(--neu-error-text)]"
                  >
                    <HugeiconsIcon
                      icon={AlertCircleIcon}
                      strokeWidth={1.8}
                      className="mt-0.5 size-4 shrink-0"
                      aria-hidden="true"
                    />
                    <span>{formError}</span>
                  </div>
                ) : null}

                {step === 0 ? (
                  <BasicsStep form={form} errors={errors} onChange={patchForm} />
                ) : null}
                {step === 1 ? (
                  <LogisticsStep form={form} errors={errors} onChange={patchForm} />
                ) : null}
                {step === 2 ? (
                  <DescriptionStep form={form} errors={errors} onChange={patchForm} />
                ) : null}
                {step === 3 ? <ReviewStep form={form} onEditStep={goToStep} /> : null}
              </div>

              <div className="flex flex-wrap items-center gap-2 border-t border-[color:var(--border)] bg-[var(--neu-surface-soft)] px-4 py-3.5 md:px-5">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => save('draft')}
                  className="h-9 px-2.5 text-[11.5px]"
                >
                  <HugeiconsIcon icon={Note01Icon} strokeWidth={1.8} aria-hidden="true" />
                  Save as draft
                </Button>

                <div className="ms-auto flex items-center gap-2">
                  {step > 0 ? (
                    <Button
                      type="button"
                      variant="soft"
                      size="sm"
                      onClick={goBack}
                      className="h-9 text-[11.5px]"
                    >
                      Back
                    </Button>
                  ) : null}

                  {step < JOB_STEPS.length - 1 ? (
                    <Button
                      type="submit"
                      variant="primary"
                      size="sm"
                      className={`h-9 text-[11.5px] ${CLAY_PRIMARY}`}
                    >
                      Continue
                      <HugeiconsIcon icon={ArrowRight01Icon} strokeWidth={1.8} aria-hidden="true" />
                    </Button>
                  ) : (
                    <Button
                      type="submit"
                      variant="primary"
                      size="sm"
                      className={`h-9 text-[11.5px] ${CLAY_PRIMARY}`}
                    >
                      <HugeiconsIcon
                        icon={CheckmarkCircle02Icon}
                        strokeWidth={1.9}
                        aria-hidden="true"
                      />
                      Publish job
                    </Button>
                  )}
                </div>
              </div>
            </form>
          </Card>

          <p className="mt-4 flex flex-wrap items-center gap-1.5 text-[10.5px] leading-4 text-[var(--muted-foreground)]">
            <span className="size-1.5 rounded-full bg-[var(--primary)]" aria-hidden="true" />
            Posting data is seeded. New roles live in the local ledger until the owner-scoped job
            endpoints are wired; a reload restores the demo set.
          </p>
        </div>

        <aside
          className="hidden min-w-0 xl:sticky xl:top-24 xl:flex xl:flex-col xl:gap-4"
          aria-label="Posting preview and readiness"
        >
          <JobPreviewCard form={form} />
          <PostingChecklist form={form} />
        </aside>
      </div>
    </div>
  )
}
