import { DatePicker } from '@/components/ui/date-picker'
import { Field, FieldDescription, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Select, SelectItem } from '@/components/ui/select'
import { WORK_MODE_LABEL, type SalaryPeriod } from '../../data'
import {
  CURRENCY_OPTIONS,
  JOB_FORM_LIMITS,
  formatFormDate,
  startOfToday,
  type JobFormErrors,
  type JobFormState,
} from '../data'
import { FormErrorText, RequiredMark } from '../components/form-hints'

interface LogisticsStepProps {
  form: JobFormState
  errors: JobFormErrors
  onChange: (patch: Partial<JobFormState>) => void
}

const SALARY_PERIOD_OPTION_LABEL: Record<SalaryPeriod, string> = {
  HOURLY: 'Per hour',
  MONTHLY: 'Per month',
  YEARLY: 'Per year',
}

export function LogisticsStep({ form, errors, onChange }: LogisticsStepProps) {
  const today = startOfToday()
  const locationRequired = form.workMode !== 'REMOTE'

  return (
    <div className="grid gap-7">
      <div>
        <h2 className="text-xl font-bold tracking-[-0.025em] text-[var(--foreground)]">
          Location, pay, and timing
        </h2>
        <p className="mt-1 max-w-2xl text-sm leading-relaxed text-[var(--muted-foreground)]">
          These details sit beside the description. Compensation and dates are optional, but a city
          and country are required for {WORK_MODE_LABEL[form.workMode].toLowerCase()} roles.
        </p>
      </div>

      <section className="grid gap-4" aria-labelledby="job-location-heading">
        <div>
          <h3
            id="job-location-heading"
            className="text-sm font-bold tracking-[-0.01em] text-[var(--foreground)]"
          >
            Where the work happens
          </h3>
          <p className="mt-0.5 text-[11.5px] leading-5 text-[var(--muted-foreground)]">
            {form.workMode === 'REMOTE'
              ? 'Remote roles can leave the city and country blank.'
              : `${WORK_MODE_LABEL[form.workMode]} roles need a city and country.`}
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field className="sm:col-span-2" data-invalid={errors.address ? true : undefined}>
            <FieldLabel htmlFor="job-address">Street address</FieldLabel>
            <Input
              id="job-address"
              value={form.address}
              maxLength={JOB_FORM_LIMITS.address}
              autoComplete="address-line1"
              placeholder="e.g. 1201 Congress Ave"
              aria-invalid={errors.address ? true : undefined}
              aria-describedby={errors.address ? 'job-address-error' : undefined}
              onChange={(event) => onChange({ address: event.target.value })}
            />
            {errors.address ? (
              <FormErrorText id="job-address-error">{errors.address}</FormErrorText>
            ) : null}
          </Field>

          <Field data-invalid={errors.city ? true : undefined}>
            <FieldLabel htmlFor="job-city">
              City
              {locationRequired ? <RequiredMark /> : null}
            </FieldLabel>
            <Input
              id="job-city"
              value={form.city}
              maxLength={JOB_FORM_LIMITS.city}
              autoComplete="address-level2"
              placeholder="e.g. Austin"
              aria-invalid={errors.city ? true : undefined}
              aria-describedby={errors.city ? 'job-city-error' : undefined}
              onChange={(event) => onChange({ city: event.target.value })}
            />
            {errors.city ? <FormErrorText id="job-city-error">{errors.city}</FormErrorText> : null}
          </Field>

          <Field data-invalid={errors.state ? true : undefined}>
            <FieldLabel htmlFor="job-state">State / region</FieldLabel>
            <Input
              id="job-state"
              value={form.state}
              maxLength={JOB_FORM_LIMITS.state}
              autoComplete="address-level1"
              placeholder="e.g. TX"
              aria-invalid={errors.state ? true : undefined}
              aria-describedby={errors.state ? 'job-state-error' : undefined}
              onChange={(event) => onChange({ state: event.target.value })}
            />
            {errors.state ? <FormErrorText id="job-state-error">{errors.state}</FormErrorText> : null}
          </Field>

          <Field data-invalid={errors.country ? true : undefined}>
            <FieldLabel htmlFor="job-country">
              Country
              {locationRequired ? <RequiredMark /> : null}
            </FieldLabel>
            <Input
              id="job-country"
              value={form.country}
              maxLength={JOB_FORM_LIMITS.country}
              autoComplete="country-name"
              placeholder="e.g. USA"
              aria-invalid={errors.country ? true : undefined}
              aria-describedby={errors.country ? 'job-country-error' : undefined}
              onChange={(event) => onChange({ country: event.target.value })}
            />
            {errors.country ? (
              <FormErrorText id="job-country-error">{errors.country}</FormErrorText>
            ) : null}
          </Field>

          <Field data-invalid={errors.zipCode ? true : undefined}>
            <FieldLabel htmlFor="job-zip">ZIP / postal code</FieldLabel>
            <Input
              id="job-zip"
              value={form.zipCode}
              maxLength={JOB_FORM_LIMITS.zipCode}
              autoComplete="postal-code"
              placeholder="e.g. 78701"
              aria-invalid={errors.zipCode ? true : undefined}
              aria-describedby={errors.zipCode ? 'job-zip-error' : undefined}
              onChange={(event) => onChange({ zipCode: event.target.value })}
            />
            {errors.zipCode ? (
              <FormErrorText id="job-zip-error">{errors.zipCode}</FormErrorText>
            ) : null}
          </Field>
        </div>
      </section>

      <section
        className="grid gap-4 border-t border-[color:var(--border)] pt-5"
        aria-labelledby="job-pay-heading"
      >
        <div>
          <h3
            id="job-pay-heading"
            className="text-sm font-bold tracking-[-0.01em] text-[var(--foreground)]"
          >
            Compensation
          </h3>
          <p className="mt-0.5 text-[11.5px] leading-5 text-[var(--muted-foreground)]">
            Leave both amounts blank to hide pay from candidates. Add a range or a single figure.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field data-invalid={errors.salaryMin ? true : undefined}>
            <FieldLabel htmlFor="job-salary-min">Minimum amount</FieldLabel>
            <Input
              id="job-salary-min"
              value={form.salaryMin}
              inputMode="decimal"
              placeholder="e.g. 120000"
              aria-invalid={errors.salaryMin ? true : undefined}
              aria-describedby={errors.salaryMin ? 'job-salary-min-error' : 'job-salary-help'}
              onChange={(event) => onChange({ salaryMin: event.target.value })}
            />
            {errors.salaryMin ? (
              <FormErrorText id="job-salary-min-error">{errors.salaryMin}</FormErrorText>
            ) : null}
          </Field>

          <Field data-invalid={errors.salaryMax ? true : undefined}>
            <FieldLabel htmlFor="job-salary-max">Maximum amount</FieldLabel>
            <Input
              id="job-salary-max"
              value={form.salaryMax}
              inputMode="decimal"
              placeholder="e.g. 150000"
              aria-invalid={errors.salaryMax ? true : undefined}
              aria-describedby={errors.salaryMax ? 'job-salary-max-error' : 'job-salary-help'}
              onChange={(event) => onChange({ salaryMax: event.target.value })}
            />
            {errors.salaryMax ? (
              <FormErrorText id="job-salary-max-error">{errors.salaryMax}</FormErrorText>
            ) : null}
          </Field>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field data-invalid={errors.salaryCurrency ? true : undefined}>
            <FieldLabel htmlFor="job-currency">Currency</FieldLabel>
            <Select
              id="job-currency"
              value={form.salaryCurrency}
              aria-invalid={errors.salaryCurrency ? true : undefined}
              aria-describedby={errors.salaryCurrency ? 'job-currency-error' : undefined}
              onChange={(event) => onChange({ salaryCurrency: event.target.value })}
            >
              {CURRENCY_OPTIONS.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </Select>
            {errors.salaryCurrency ? (
              <FormErrorText id="job-currency-error">{errors.salaryCurrency}</FormErrorText>
            ) : null}
          </Field>

          <Field data-invalid={errors.salaryPeriod ? true : undefined}>
            <FieldLabel htmlFor="job-salary-period">Paid</FieldLabel>
            <Select
              id="job-salary-period"
              value={form.salaryPeriod}
              aria-invalid={errors.salaryPeriod ? true : undefined}
              aria-describedby={errors.salaryPeriod ? 'job-salary-period-error' : undefined}
              onChange={(event) =>
                onChange({ salaryPeriod: event.target.value as SalaryPeriod })
              }
            >
              {Object.entries(SALARY_PERIOD_OPTION_LABEL).map(([value, label]) => (
                <SelectItem key={value} value={value}>
                  {label}
                </SelectItem>
              ))}
            </Select>
            {errors.salaryPeriod ? (
              <FormErrorText id="job-salary-period-error">{errors.salaryPeriod}</FormErrorText>
            ) : null}
          </Field>
        </div>

        <p id="job-salary-help" className="text-sm leading-relaxed text-[var(--muted-foreground)]">
          Amounts are shown exactly as entered. Currency and pay period only appear when an amount
          is set.
        </p>
      </section>

      <section
        className="grid gap-4 border-t border-[color:var(--border)] pt-5"
        aria-labelledby="job-timeline-heading"
      >
        <div>
          <h3
            id="job-timeline-heading"
            className="text-sm font-bold tracking-[-0.01em] text-[var(--foreground)]"
          >
            Timeline
          </h3>
          <p className="mt-0.5 text-[11.5px] leading-5 text-[var(--muted-foreground)]">
            Both dates are optional. Leave them blank for a rolling posting.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field data-invalid={errors.applicationDeadline ? true : undefined}>
            <FieldLabel htmlFor="job-deadline">Applications close</FieldLabel>
            <DatePicker
              id="job-deadline"
              label="Applications close"
              value={form.applicationDeadline}
              onValueChange={(date) => onChange({ applicationDeadline: date })}
              invalid={Boolean(errors.applicationDeadline)}
              describedBy={errors.applicationDeadline ? 'job-deadline-error' : undefined}
              disabledDates={{ before: today }}
              startMonth={new Date(today.getFullYear(), today.getMonth(), 1)}
              endMonth={new Date(today.getFullYear() + 2, 11, 31)}
            />
            {errors.applicationDeadline ? (
              <FormErrorText id="job-deadline-error">{errors.applicationDeadline}</FormErrorText>
            ) : (
              <FieldDescription>
                {form.applicationDeadline
                  ? `Candidates can apply through ${formatFormDate(form.applicationDeadline)}.`
                  : 'When the role stops accepting applications.'}
              </FieldDescription>
            )}
          </Field>

          <Field data-invalid={errors.expiresAt ? true : undefined}>
            <FieldLabel htmlFor="job-expires">Listing expires</FieldLabel>
            <DatePicker
              id="job-expires"
              label="Listing expires"
              value={form.expiresAt}
              onValueChange={(date) => onChange({ expiresAt: date })}
              invalid={Boolean(errors.expiresAt)}
              describedBy={errors.expiresAt ? 'job-expires-error' : undefined}
              disabledDates={{ before: today }}
              startMonth={new Date(today.getFullYear(), today.getMonth(), 1)}
              endMonth={new Date(today.getFullYear() + 2, 11, 31)}
            />
            {errors.expiresAt ? (
              <FormErrorText id="job-expires-error">{errors.expiresAt}</FormErrorText>
            ) : (
              <FieldDescription>
                {form.expiresAt
                  ? `The posting is removed after ${formatFormDate(form.expiresAt)}.`
                  : 'Automatically hide the posting after a date.'}
              </FieldDescription>
            )}
          </Field>
        </div>
      </section>
    </div>
  )
}
