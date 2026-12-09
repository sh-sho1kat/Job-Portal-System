import type { NewEmployerJob } from '../store'
import { formatSalary, type EmploymentType, type ExperienceLevel, type SalaryPeriod, type WorkMode } from '../data'
import { JOB_CATEGORIES, SKILL_LIMIT, TAG_LIMIT } from '../taxonomy'

/**
 * Composer state mirrors `CreateJobRequest`. Numeric inputs stay strings while
 * the employer is typing; `toJobDraft` converts them at the save boundary.
 * Required and length rules below match the DTO and `JobServiceImpl` checks.
 */
export interface JobFormState {
  title: string
  categoryId: string
  employmentType: EmploymentType
  experienceLevel: ExperienceLevel
  workMode: WorkMode
  vacancies: string

  address: string
  city: string
  state: string
  country: string
  zipCode: string

  description: string
  responsibilities: string
  requirements: string
  benefits: string

  salaryMin: string
  salaryMax: string
  salaryCurrency: string
  salaryPeriod: SalaryPeriod
  applicationDeadline: Date | undefined
  expiresAt: Date | undefined

  skillIds: number[]
  tagIds: number[]
}

export type JobFormErrors = Partial<Record<keyof JobFormState, string>>

export const JOB_FORM_LIMITS = {
  title: 150,
  description: 10000,
  responsibilities: 10000,
  requirements: 10000,
  benefits: 5000,
  address: 255,
  city: 100,
  state: 100,
  country: 100,
  zipCode: 20,
  vacancies: 10000,
} as const

export const EMPTY_JOB_FORM: JobFormState = {
  title: '',
  categoryId: '',
  employmentType: 'FULL_TIME',
  experienceLevel: 'MID_LEVEL',
  workMode: 'HYBRID',
  vacancies: '1',
  address: '',
  city: '',
  state: '',
  country: '',
  zipCode: '',
  description: '',
  responsibilities: '',
  requirements: '',
  benefits: '',
  salaryMin: '',
  salaryMax: '',
  salaryCurrency: 'USD',
  salaryPeriod: 'YEARLY',
  applicationDeadline: undefined,
  expiresAt: undefined,
  skillIds: [],
  tagIds: [],
}

export const JOB_STEPS = [
  { id: 'role', label: 'Role' },
  { id: 'logistics', label: 'Logistics' },
  { id: 'description', label: 'Description' },
  { id: 'review', label: 'Review' },
] as const

export const CURRENCY_OPTIONS = [
  { value: 'USD', label: 'USD — US dollar' },
  { value: 'BDT', label: 'BDT — Bangladeshi taka' },
  { value: 'EUR', label: 'EUR — Euro' },
  { value: 'GBP', label: 'GBP — Pound sterling' },
  { value: 'CAD', label: 'CAD — Canadian dollar' },
  { value: 'AUD', label: 'AUD — Australian dollar' },
  { value: 'SGD', label: 'SGD — Singapore dollar' },
  { value: 'INR', label: 'INR — Indian rupee' },
  { value: 'AED', label: 'AED — UAE dirham' },
  { value: 'MYR', label: 'MYR — Malaysian ringgit' },
] as const

const FIELD_STEPS: Record<keyof JobFormState, number> = {
  title: 0,
  categoryId: 0,
  employmentType: 0,
  experienceLevel: 0,
  workMode: 0,
  vacancies: 0,
  address: 1,
  city: 1,
  state: 1,
  country: 1,
  zipCode: 1,
  description: 2,
  responsibilities: 2,
  requirements: 2,
  benefits: 2,
  salaryMin: 1,
  salaryMax: 1,
  salaryCurrency: 1,
  salaryPeriod: 1,
  applicationDeadline: 1,
  expiresAt: 1,
  skillIds: 2,
  tagIds: 2,
}

export function startOfToday() {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  return today
}

export function dateToIso(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

function clean(value: string) {
  return value.trim()
}

function nullable(value: string) {
  const trimmed = value.trim()
  return trimmed ? trimmed : null
}

/** Parses a typed monetary amount, accepting comma separators. */
export function parseAmount(raw: string): number | null {
  const cleaned = raw.replace(/,/g, '').trim()
  if (!cleaned) return null
  if (!/^\d{1,12}(\.\d{1,2})?$/.test(cleaned)) return null
  const amount = Number(cleaned)
  return Number.isFinite(amount) ? amount : null
}

function hasSalary(form: JobFormState) {
  return form.salaryMin.trim().length > 0 || form.salaryMax.trim().length > 0
}

function maxLength(errors: JobFormErrors, key: keyof JobFormState, value: string, max: number, label: string) {
  if (value.length > max) errors[key] = `${label} must be at most ${max.toLocaleString('en-US')} characters.`
}

export function validateStep(step: number, form: JobFormState): JobFormErrors {
  const errors: JobFormErrors = {}

  if (step === 0) {
    const title = clean(form.title)
    if (!title) errors.title = 'Give the role a title.'
    else maxLength(errors, 'title', form.title, JOB_FORM_LIMITS.title, 'The title')

    if (!form.categoryId) errors.categoryId = 'Choose the closest category.'
    else if (!JOB_CATEGORIES.some((category) => String(category.id) === form.categoryId)) {
      errors.categoryId = 'Choose a category from the list.'
    }

    if (!form.employmentType) errors.employmentType = 'Choose an employment type.'
    if (!form.experienceLevel) errors.experienceLevel = 'Choose an experience level.'
    if (!form.workMode) errors.workMode = 'Choose a work mode.'

    if (!/^\d+$/.test(form.vacancies.trim())) {
      errors.vacancies = 'Enter a whole number of openings.'
    } else {
      const vacancies = Number(form.vacancies)
      if (vacancies < 1 || vacancies > JOB_FORM_LIMITS.vacancies) {
        errors.vacancies = `Openings must be between 1 and ${JOB_FORM_LIMITS.vacancies.toLocaleString('en-US')}.`
      }
    }
  }

  if (step === 1) {
    maxLength(errors, 'address', form.address, JOB_FORM_LIMITS.address, 'The address')
    maxLength(errors, 'city', form.city, JOB_FORM_LIMITS.city, 'The city')
    maxLength(errors, 'state', form.state, JOB_FORM_LIMITS.state, 'The state')
    maxLength(errors, 'country', form.country, JOB_FORM_LIMITS.country, 'The country')
    maxLength(errors, 'zipCode', form.zipCode, JOB_FORM_LIMITS.zipCode, 'The ZIP code')

    if (form.workMode !== 'REMOTE') {
      if (!clean(form.city)) errors.city = 'City is required for on-site and hybrid roles.'
      if (!clean(form.country)) errors.country = 'Country is required for on-site and hybrid roles.'
    }

    const minTyped = form.salaryMin.trim().length > 0
    const maxTyped = form.salaryMax.trim().length > 0
    const min = parseAmount(form.salaryMin)
    const max = parseAmount(form.salaryMax)

    if (minTyped && min === null) {
      errors.salaryMin = 'Use a number with up to 2 decimal places.'
    }
    if (maxTyped && max === null) {
      errors.salaryMax = 'Use a number with up to 2 decimal places.'
    }
    if (min !== null && max !== null && min > max) {
      errors.salaryMax = 'The maximum salary cannot be lower than the minimum.'
    }
    if (hasSalary(form) && !form.salaryPeriod) {
      errors.salaryPeriod = 'Choose how the salary is paid.'
    }
    if (hasSalary(form) && !/^[A-Z]{3}$/.test(form.salaryCurrency)) {
      errors.salaryCurrency = 'Choose a 3-letter currency code.'
    }

    const today = startOfToday()
    if (form.applicationDeadline && form.applicationDeadline < today) {
      errors.applicationDeadline = 'Applications cannot close in the past.'
    }
    if (form.expiresAt && form.expiresAt < today) {
      errors.expiresAt = 'The listing cannot expire in the past.'
    }
  }

  if (step === 2) {
    if (!clean(form.description)) errors.description = 'Add a description of the role.'
    else maxLength(errors, 'description', form.description, JOB_FORM_LIMITS.description, 'The description')

    maxLength(
      errors,
      'responsibilities',
      form.responsibilities,
      JOB_FORM_LIMITS.responsibilities,
      'Responsibilities',
    )
    maxLength(errors, 'requirements', form.requirements, JOB_FORM_LIMITS.requirements, 'Requirements')
    maxLength(errors, 'benefits', form.benefits, JOB_FORM_LIMITS.benefits, 'Benefits')

    if (form.skillIds.length > SKILL_LIMIT) {
      errors.skillIds = `Choose at most ${SKILL_LIMIT} skills.`
    }
    if (form.tagIds.length > TAG_LIMIT) {
      errors.tagIds = `Choose at most ${TAG_LIMIT} tags.`
    }
  }

  return errors
}

export function validateAll(form: JobFormState) {
  return {
    ...validateStep(0, form),
    ...validateStep(1, form),
    ...validateStep(2, form),
  }
}

export function hasErrors(errors: JobFormErrors) {
  return Object.keys(errors).length > 0
}

export function firstInvalidStep(errors: JobFormErrors) {
  const keys = Object.keys(errors) as (keyof JobFormState)[]
  if (keys.length === 0) return null
  return Math.min(...keys.map((key) => FIELD_STEPS[key]))
}

export function fieldErrorCount(errors: JobFormErrors) {
  return Object.keys(errors).length
}

/** Converts the typed form into the create seam's request shape. */
export function toJobDraft(form: JobFormState): NewEmployerJob {
  return {
    title: clean(form.title),
    description: clean(form.description),
    responsibilities: nullable(form.responsibilities),
    requirements: nullable(form.requirements),
    benefits: nullable(form.benefits),
    address: nullable(form.address),
    city: nullable(form.city),
    state: nullable(form.state),
    country: nullable(form.country),
    zipCode: nullable(form.zipCode),
    employmentType: form.employmentType,
    experienceLevel: form.experienceLevel,
    workMode: form.workMode,
    categoryId: Number(form.categoryId),
    skillIds: [...form.skillIds],
    tagIds: [...form.tagIds],
    salaryMin: hasSalary(form) ? parseAmount(form.salaryMin) : null,
    salaryMax: hasSalary(form) ? parseAmount(form.salaryMax) : null,
    salaryCurrency: hasSalary(form) ? form.salaryCurrency : null,
    salaryPeriod: hasSalary(form) ? form.salaryPeriod : null,
    vacancies: Number(form.vacancies),
    applicationDeadline: form.applicationDeadline ? dateToIso(form.applicationDeadline) : null,
    expiresAt: form.expiresAt ? dateToIso(form.expiresAt) : null,
  }
}

export function formSalary(form: JobFormState) {
  return formatSalary({
    salaryMin: hasSalary(form) ? parseAmount(form.salaryMin) : null,
    salaryMax: hasSalary(form) ? parseAmount(form.salaryMax) : null,
    salaryCurrency: hasSalary(form) ? form.salaryCurrency : null,
    salaryPeriod: hasSalary(form) ? form.salaryPeriod : null,
  })
}

export function formLocation(form: JobFormState) {
  const place = [form.city, form.state, form.country]
    .map((part) => part.trim())
    .filter(Boolean)
    .join(', ')
  if (place) return place
  return form.workMode === 'REMOTE' ? 'Remote' : 'Location not set'
}

export function formatFormDate(date: Date | undefined) {
  if (!date) return null
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}
