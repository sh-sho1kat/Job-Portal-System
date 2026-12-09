import { EMPLOYER, JOB_STATUS_LABEL, JOB_STATUS_TONE } from '../dashboard/data'
import type { JobStatus } from '../dashboard/data'

export type { JobStatus }
export { JOB_STATUS_LABEL, JOB_STATUS_TONE }

/**
 * Employer job ledger — seeded placeholder data.
 *
 * Shapes follow job-service's `DetailedJobResponse`, the response returned by
 * the owner-scoped endpoints:
 *   create     → POST /api/jobs/create (always starts as DRAFT)
 *   list       → GET  /api/jobs/my-jobs?page=0&size=20
 *   detail     → GET  /api/jobs/{id} (public + view count) / admin detail
 *   update     → PUT  /api/jobs/{id} (full replace; rejected postings return to DRAFT)
 *   publish    → POST /api/jobs/{id}/publish (DRAFT → ACTIVE)
 *   close      → POST /api/jobs/{id}/close (ACTIVE → CLOSED)
 *   delete     → DELETE /api/jobs/{id} (soft delete)
 *
 * `my-jobs` is ordered by createdAt descending. The list page filters and sorts
 * locally for the demo; keep the backend vocabulary on the objects so the
 * service can replace the seed without changing the components.
 *
 * Company verification lives in company-service; the employer's company is
 * mirrored from the dashboard's `EMPLOYER` block. The service cross-lookups
 * (company summary, taxonomy names) are represented by the ids on each job.
 */

export type EmploymentType =
  | 'FULL_TIME'
  | 'PART_TIME'
  | 'CONTRACT'
  | 'INTERNSHIP'
  | 'TEMPORARY'
  | 'FREELANCE'

export type ExperienceLevel = 'ENTRY_LEVEL' | 'MID_LEVEL' | 'SENIOR_LEVEL' | 'LEAD' | 'EXECUTIVE'

export type WorkMode = 'ON_SITE' | 'HYBRID' | 'REMOTE'

export type SalaryPeriod = 'HOURLY' | 'MONTHLY' | 'YEARLY'

export const EMPLOYMENT_TYPE_LABEL: Record<EmploymentType, string> = {
  FULL_TIME: 'Full-time',
  PART_TIME: 'Part-time',
  CONTRACT: 'Contract',
  INTERNSHIP: 'Internship',
  TEMPORARY: 'Temporary',
  FREELANCE: 'Freelance',
}

export const EXPERIENCE_LEVEL_LABEL: Record<ExperienceLevel, string> = {
  ENTRY_LEVEL: 'Entry level',
  MID_LEVEL: 'Mid level',
  SENIOR_LEVEL: 'Senior level',
  LEAD: 'Lead',
  EXECUTIVE: 'Executive',
}

export const WORK_MODE_LABEL: Record<WorkMode, string> = {
  ON_SITE: 'On-site',
  HYBRID: 'Hybrid',
  REMOTE: 'Remote',
}

export const SALARY_PERIOD_LABEL: Record<SalaryPeriod, string> = {
  HOURLY: 'hr',
  MONTHLY: 'mo',
  YEARLY: 'yr',
}

/** Mirrors `CompanySummaryResponse` for the company-service block. */
export interface CompanySummary {
  id: number
  name: string
  slug: string
  logoUrl: string | null
  industryType: 'TECHNOLOGY'
}

/** Mirrors job-service's `DetailedJobResponse`. */
export interface EmployerJob {
  id: number
  companyId: number
  postedByOwnerId: number
  company: CompanySummary

  title: string
  description: string
  responsibilities: string | null
  requirements: string | null
  benefits: string | null

  address: string | null
  city: string | null
  state: string | null
  country: string | null
  zipCode: string | null

  employmentType: EmploymentType
  experienceLevel: ExperienceLevel
  workMode: WorkMode

  categoryId: number
  skillIds: number[]
  tagIds: number[]

  salaryMin: number | null
  salaryMax: number | null
  salaryCurrency: string | null
  salaryPeriod: SalaryPeriod | null

  vacancies: number
  applicationDeadline: string | null
  expiresAt: string | null
  status: JobStatus

  viewCount: number
  applicationCount: number

  publishedAt: string | null
  closedAt: string | null
  createdAt: string
  updatedAt: string
}

export const COMPANY: CompanySummary = {
  id: EMPLOYER.company.id,
  name: EMPLOYER.company.name,
  slug: 'zosh-technologies',
  logoUrl: null,
  industryType: 'TECHNOLOGY',
}

/**
 * Demo clock for actions that would normally stamp server time. Keeps the
 * seeded posting timeline (late Nov / early Dec 2025) internally consistent.
 */
export const DEMO_NOW = '2025-12-05T18:30:00Z'

export const DEMO_OWNER_ID = 1001

function createJob(job: Omit<EmployerJob, 'companyId' | 'postedByOwnerId' | 'company'>): EmployerJob {
  return {
    ...job,
    companyId: COMPANY.id,
    postedByOwnerId: DEMO_OWNER_ID,
    company: COMPANY,
  }
}

/**
 * Eight postings: the four roles in the application inbox, plus drafts and an
 * admin-held role so every owner-side lifecycle state has a home. Counts match
 * the seeded application inbox (6 backend, 4 product, 5 frontend, 2 DevOps) so
 * the jobs page, dashboard postings rail, and applications page tell the same
 * story. Drafts and the filled role have no inbox rows yet.
 */
export const JOBS: EmployerJob[] = [
  createJob({
    id: 11,
    title: 'Senior Backend Engineer',
    description:
      'We are looking for a senior backend engineer to own the services behind Zosh’s checkout and fulfillment platform. You will work across Java, Kafka, and PostgreSQL with a team that treats reliability as a product feature.\n\nThis is a hands-on role with room to shape architecture. You will partner with product on the roadmap, review designs across the platform, and help the team keep p95 latency predictable as volume grows.',
    responsibilities:
      'Design and ship services for checkout, fulfillment, and payment reconciliation.\nOwn reliability for the services you build, including on-call and incident follow-through.\nLead design reviews and help the team make pragmatic architecture trade-offs.\nMentor engineers and raise the bar for observability and testing.',
    requirements:
      '7+ years building backend services in Java or a similar language.\nStrong experience with relational databases and event-driven systems.\nComfortable owning production services and leading incident response.\nClear written communication and a collaborative approach to design.',
    benefits:
      'Full medical, dental, and vision coverage.\nUSD 3,000 annual learning budget with conference time.\nHybrid schedule — two set office days per week.\nStock options after the first year.',
    address: '1201 Congress Ave',
    city: 'Austin',
    state: 'TX',
    country: 'USA',
    zipCode: '78701',
    employmentType: 'FULL_TIME',
    experienceLevel: 'SENIOR_LEVEL',
    workMode: 'HYBRID',
    categoryId: 3,
    skillIds: [11, 12, 13, 14],
    tagIds: [7, 9],
    salaryMin: 145000,
    salaryMax: 175000,
    salaryCurrency: 'USD',
    salaryPeriod: 'YEARLY',
    vacancies: 2,
    applicationDeadline: '2025-12-28',
    expiresAt: '2026-01-15',
    status: 'ACTIVE',
    viewCount: 1204,
    applicationCount: 6,
    publishedAt: '2025-11-20T09:15:00Z',
    closedAt: null,
    createdAt: '2025-11-18T14:20:00Z',
    updatedAt: '2025-12-04T11:30:00Z',
  }),
  createJob({
    id: 12,
    title: 'Product Designer',
    description:
      'We are hiring a product designer to shape the workflows operations teams use every day. You will lead discovery, turn messy systems into clear interfaces, and work closely with engineering from first sketch to shipped detail.\n\nThe design team is small and senior. Expect to own a surface area, run your own research, and contribute to the pattern library rather than hand off pixel-perfect screens and move on.',
    responsibilities:
      'Lead discovery and design for one product area, from problem framing to shipped flows.\nRun interviews and usability sessions, then turn findings into decisions.\nContribute reusable patterns and interaction guidance to the design system.\nPartner with engineers on implementation quality and edge states.',
    requirements:
      '5+ years designing complex B2B or operational products.\nA portfolio that shows end-to-end thinking, not just polished screens.\nComfortable running research and synthesizing it for a mixed audience.\nStrong systems instincts and clear written communication.',
    benefits:
      'Full medical, dental, and vision coverage.\nUSD 3,000 annual learning budget with conference time.\nRemote-first team with an annual onsite.\nStock options after the first year.',
    address: null,
    city: 'Austin',
    state: 'TX',
    country: 'USA',
    zipCode: null,
    employmentType: 'FULL_TIME',
    experienceLevel: 'SENIOR_LEVEL',
    workMode: 'REMOTE',
    categoryId: 8,
    skillIds: [21, 22, 23],
    tagIds: [7, 11],
    salaryMin: 120000,
    salaryMax: 145000,
    salaryCurrency: 'USD',
    salaryPeriod: 'YEARLY',
    vacancies: 1,
    applicationDeadline: '2026-01-05',
    expiresAt: '2026-01-20',
    status: 'ACTIVE',
    viewCount: 760,
    applicationCount: 4,
    publishedAt: '2025-11-24T10:00:00Z',
    closedAt: null,
    createdAt: '2025-11-22T16:10:00Z',
    updatedAt: '2025-12-02T14:20:00Z',
  }),
  createJob({
    id: 13,
    title: 'Frontend Engineer',
    description:
      'We are looking for a frontend engineer who cares about the details that make complex products feel calm. You will build the interfaces behind Zosh’s operational tools in React and TypeScript, with a strong emphasis on accessibility and resilient state.\n\nYou will work alongside designers and backend engineers in a small product team, own features from design review through production, and help keep our component library honest.',
    responsibilities:
      'Build accessible, performant product interfaces in React and TypeScript.\nPartner with design on interaction details and edge states.\nImprove the shared component library and testing patterns.\nProfile and fix performance issues in data-heavy screens.',
    requirements:
      '5+ years building production frontend applications.\nStrong React and TypeScript fundamentals.\nExperience with accessible interaction patterns and keyboard navigation.\nA thoughtful approach to state, loading, and error handling.',
    benefits:
      'Full medical, dental, and vision coverage.\nUSD 3,000 annual learning budget with conference time.\nHybrid schedule — two set office days per week.\nStock options after the first year.',
    address: '1201 Congress Ave',
    city: 'Austin',
    state: 'TX',
    country: 'USA',
    zipCode: '78701',
    employmentType: 'FULL_TIME',
    experienceLevel: 'MID_LEVEL',
    workMode: 'HYBRID',
    categoryId: 3,
    skillIds: [31, 32, 33, 34],
    tagIds: [7, 9],
    salaryMin: 130000,
    salaryMax: 160000,
    salaryCurrency: 'USD',
    salaryPeriod: 'YEARLY',
    vacancies: 2,
    applicationDeadline: '2026-01-12',
    expiresAt: '2026-01-25',
    status: 'ACTIVE',
    viewCount: 980,
    applicationCount: 5,
    publishedAt: '2025-11-26T08:45:00Z',
    closedAt: null,
    createdAt: '2025-11-25T13:05:00Z',
    updatedAt: '2025-12-03T09:40:00Z',
  }),
  createJob({
    id: 14,
    title: 'DevOps Engineer',
    description:
      'We are looking for a DevOps engineer to own the platform foundations behind our services: Kubernetes, infrastructure as code, and the deploy path teams rely on every day.\n\nThis role sits close to application teams. You will make the safe path the easy path, improve observability, and help engineers understand the systems they run in production.',
    responsibilities:
      'Own our Kubernetes platform and the infrastructure-as-code modules around it.\nImprove deployment pipelines, rollback safety, and environment parity.\nBuild observability defaults that make on-call decisions easier.\nPartner with application teams on reliability and capacity planning.',
    requirements:
      '5+ years in DevOps, SRE, or platform engineering.\nStrong Kubernetes and Terraform experience.\nComfortable debugging Linux, networking, and deployment issues.\nA pragmatic approach to reliability and developer experience.',
    benefits:
      'Full medical, dental, and vision coverage.\nUSD 3,000 annual learning budget with conference time.\nRemote-first team with an annual onsite.\nStock options after the first year.',
    address: null,
    city: 'Austin',
    state: 'TX',
    country: 'USA',
    zipCode: null,
    employmentType: 'FULL_TIME',
    experienceLevel: 'SENIOR_LEVEL',
    workMode: 'REMOTE',
    categoryId: 3,
    skillIds: [41, 42, 43],
    tagIds: [7, 10],
    salaryMin: 135000,
    salaryMax: 165000,
    salaryCurrency: 'USD',
    salaryPeriod: 'YEARLY',
    vacancies: 1,
    applicationDeadline: '2025-11-22',
    expiresAt: '2025-12-06',
    status: 'CLOSED',
    viewCount: 2108,
    applicationCount: 2,
    publishedAt: '2025-10-30T11:30:00Z',
    closedAt: '2025-11-22T17:00:00Z',
    createdAt: '2025-10-28T09:15:00Z',
    updatedAt: '2025-11-22T17:00:00Z',
  }),
  createJob({
    id: 15,
    title: 'Staff Platform Engineer',
    description:
      'We are opening a staff platform role to set the technical direction for shared services, developer tooling, and the boundaries between our product teams. This is a draft while we finalize the scope with engineering leadership.\n\nThe role will be hands-on, with a mandate to simplify the platform rather than add another layer to it.',
    responsibilities:
      'Set the architecture for shared platform services and internal tooling.\nLead cross-team design reviews and document the decisions that matter.\nReduce operational toil through paved-road tooling and clear ownership.\nCoach senior engineers across product teams.',
    requirements:
      '8+ years in backend or platform engineering, including staff-level scope.\nA track record of simplifying systems without losing reliability.\nStrong written communication and cross-team influence.\nExperience with Java or Go services and cloud infrastructure.',
    benefits:
      'Full medical, dental, and vision coverage.\nUSD 4,000 annual learning budget with conference time.\nHybrid schedule — two set office days per week.\nStock options after the first year.',
    address: '1201 Congress Ave',
    city: 'Austin',
    state: 'TX',
    country: 'USA',
    zipCode: '78701',
    employmentType: 'FULL_TIME',
    experienceLevel: 'LEAD',
    workMode: 'HYBRID',
    categoryId: 3,
    skillIds: [51, 52, 53],
    tagIds: [7, 9],
    salaryMin: 170000,
    salaryMax: 200000,
    salaryCurrency: 'USD',
    salaryPeriod: 'YEARLY',
    vacancies: 1,
    applicationDeadline: '2026-01-31',
    expiresAt: '2026-02-14',
    status: 'DRAFT',
    viewCount: 0,
    applicationCount: 0,
    publishedAt: null,
    closedAt: null,
    createdAt: '2025-12-03T10:10:00Z',
    updatedAt: '2025-12-04T16:25:00Z',
  }),
  createJob({
    id: 16,
    title: 'Engineering Manager',
    description:
      'We are drafting an engineering manager role for the platform group. The team is small, senior, and distributed across two time zones; the manager will focus on people, planning, and the interface between product and engineering.\n\nThis posting is not live yet. We are still aligning the team shape and reporting line before opening it to candidates.',
    responsibilities:
      'Lead a team of six to eight engineers across two time zones.\nPartner with product on planning, priorities, and delivery health.\nCoach engineers on growth, feedback, and technical direction.\nKeep the team’s operating rhythm clear and humane.',
    requirements:
      '2+ years managing engineers, or clear staff-level leadership experience.\nA strong technical background in backend or platform engineering.\nExperience growing senior engineers and running healthy teams.\nComfortable with async communication across time zones.',
    benefits:
      'Full medical, dental, and vision coverage.\nUSD 4,000 annual learning budget with conference time.\nHybrid schedule — two set office days per week.\nStock options after the first year.',
    address: '1201 Congress Ave',
    city: 'Austin',
    state: 'TX',
    country: 'USA',
    zipCode: '78701',
    employmentType: 'FULL_TIME',
    experienceLevel: 'LEAD',
    workMode: 'HYBRID',
    categoryId: 3,
    skillIds: [61, 62],
    tagIds: [9, 12],
    salaryMin: 190000,
    salaryMax: 225000,
    salaryCurrency: 'USD',
    salaryPeriod: 'YEARLY',
    vacancies: 1,
    applicationDeadline: '2026-02-09',
    expiresAt: '2026-02-23',
    status: 'DRAFT',
    viewCount: 0,
    applicationCount: 0,
    publishedAt: null,
    closedAt: null,
    createdAt: '2025-12-04T15:30:00Z',
    updatedAt: '2025-12-05T09:05:00Z',
  }),
  createJob({
    id: 17,
    title: 'Data Engineer',
    description:
      'We are looking for a data engineer to build the ingestion and modeling layer behind our reporting products. The role is currently on hold while we review the platform roadmap and data ownership model.\n\nThe posting will be re-opened once that review is complete.',
    responsibilities:
      'Build and operate batch and streaming ingestion pipelines.\nModel warehouse data for reliable, documented reporting.\nImprove data quality checks and failure recovery.\nPartner with analytics on definitions and lineage.',
    requirements:
      '4+ years building data pipelines in Python or Java.\nStrong SQL and warehouse modeling experience.\nComfortable operating production data systems.\nClear documentation and collaboration habits.',
    benefits:
      'Full medical, dental, and vision coverage.\nUSD 3,000 annual learning budget with conference time.\nRemote-first team with an annual onsite.\nStock options after the first year.',
    address: null,
    city: 'Austin',
    state: 'TX',
    country: 'USA',
    zipCode: null,
    employmentType: 'FULL_TIME',
    experienceLevel: 'MID_LEVEL',
    workMode: 'REMOTE',
    categoryId: 3,
    skillIds: [71, 72, 73],
    tagIds: [7, 10],
    salaryMin: 140000,
    salaryMax: 170000,
    salaryCurrency: 'USD',
    salaryPeriod: 'YEARLY',
    vacancies: 1,
    applicationDeadline: '2026-01-15',
    expiresAt: '2026-01-30',
    status: 'SUSPENDED',
    viewCount: 432,
    applicationCount: 0,
    publishedAt: '2025-11-10T12:00:00Z',
    closedAt: null,
    createdAt: '2025-11-08T10:30:00Z',
    updatedAt: '2025-12-01T08:50:00Z',
  }),
  createJob({
    id: 18,
    title: 'QA Automation Engineer',
    description:
      'We hired this role through an internal transfer in early December. The posting is kept in the ledger so the team can reference the scope and interview bar when the next quality engineering opening is approved.\n\nNo new applications will be accepted for this posting.',
    responsibilities:
      'Own end-to-end test coverage for the core checkout and account flows.\nBuild stable browser automation with Playwright or a similar tool.\nPartner with engineers on testability and release confidence.\nKeep test signal actionable and flake-free.',
    requirements:
      '3+ years in QA automation for web applications.\nStrong JavaScript or TypeScript and browser automation experience.\nComfortable reading application code to diagnose failures.\nA pragmatic approach to coverage and release risk.',
    benefits:
      'Full medical, dental, and vision coverage.\nUSD 2,000 annual learning budget with conference time.\nHybrid schedule — two set office days per week.\nStock options after the first year.',
    address: '1201 Congress Ave',
    city: 'Austin',
    state: 'TX',
    country: 'USA',
    zipCode: '78701',
    employmentType: 'FULL_TIME',
    experienceLevel: 'MID_LEVEL',
    workMode: 'HYBRID',
    categoryId: 3,
    skillIds: [81, 82, 83],
    tagIds: [9, 10],
    salaryMin: 110000,
    salaryMax: 135000,
    salaryCurrency: 'USD',
    salaryPeriod: 'YEARLY',
    vacancies: 1,
    applicationDeadline: '2025-11-30',
    expiresAt: '2025-12-12',
    status: 'FILLED',
    viewCount: 885,
    applicationCount: 0,
    publishedAt: '2025-10-15T09:45:00Z',
    closedAt: '2025-12-01T14:00:00Z',
    createdAt: '2025-10-12T11:20:00Z',
    updatedAt: '2025-12-01T14:00:00Z',
  }),
]

/** Canonical order for status filters; zero-count chips are filtered by the page. */
export const JOB_STATUS_ORDER: JobStatus[] = [
  'ACTIVE',
  'DRAFT',
  'SUSPENDED',
  'CLOSED',
  'FILLED',
  'EXPIRED',
  'REJECTED',
]

/** Statuses present in the seeded ledger; keeps the chip set stable across actions. */
export const SEEDED_STATUSES = JOB_STATUS_ORDER.filter((status) =>
  JOBS.some((job) => job.status === status),
)

export const NEXT_JOB_STATUS: Partial<
  Record<JobStatus, { status: JobStatus; label: string }>
> = {
  DRAFT: { status: 'ACTIVE', label: 'Publish' },
  ACTIVE: { status: 'CLOSED', label: 'Close' },
}

const shortDate = new Intl.DateTimeFormat('en-US', {
  day: 'numeric',
  month: 'short',
  timeZone: 'UTC',
})

const longDate = new Intl.DateTimeFormat('en-US', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
})

const dateTime = new Intl.DateTimeFormat('en-US', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  hour: 'numeric',
  minute: '2-digit',
  timeZone: 'UTC',
})

const salary = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
})

const integer = new Intl.NumberFormat('en-US')

/** Accepts both API timestamps and date-only fields (`applicationDeadline`). */
function parseDate(value: string) {
  return new Date(value.length === 10 ? `${value}T00:00:00Z` : value)
}

export function formatDate(value: string) {
  return longDate.format(parseDate(value))
}

export function formatShortDate(value: string) {
  return shortDate.format(parseDate(value))
}

export function formatDateTime(value: string) {
  return dateTime.format(new Date(value))
}

export function formatSalary(
  job: Pick<EmployerJob, 'salaryMin' | 'salaryMax' | 'salaryCurrency' | 'salaryPeriod'>,
) {
  const suffix = job.salaryPeriod ? ` / ${SALARY_PERIOD_LABEL[job.salaryPeriod]}` : ''
  let amount = salary

  if (job.salaryCurrency && job.salaryCurrency !== 'USD') {
    try {
      amount = new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: job.salaryCurrency,
        maximumFractionDigits: 0,
      })
    } catch {
      // Fall back to USD formatting if the API sends an unrecognized code.
    }
  }

  if (job.salaryMin === null && job.salaryMax === null) return 'Salary not set'
  if (job.salaryMin !== null && job.salaryMax !== null) {
    return `${amount.format(job.salaryMin)} – ${amount.format(job.salaryMax)}${suffix}`
  }
  if (job.salaryMin !== null) return `From ${amount.format(job.salaryMin)}${suffix}`
  return `Up to ${amount.format(job.salaryMax ?? 0)}${suffix}`
}

export function formatInteger(value: number) {
  return integer.format(value)
}

export function jobLocation(job: EmployerJob) {
  const place = [job.city, job.state, job.country].filter(Boolean).join(', ')
  if (place) return place
  return job.workMode === 'REMOTE' ? 'Remote' : 'Location not set'
}

export function jobTiming(job: EmployerJob) {
  if (job.status === 'ACTIVE') {
    return {
      label: 'Closes',
      value: job.applicationDeadline ? formatShortDate(job.applicationDeadline) : 'Rolling',
    }
  }

  if (job.status === 'CLOSED') {
    return {
      label: 'Closed',
      value: job.closedAt ? formatShortDate(job.closedAt) : formatShortDate(job.updatedAt),
    }
  }

  if (job.status === 'FILLED') {
    return {
      label: 'Filled',
      value: job.closedAt ? formatShortDate(job.closedAt) : formatShortDate(job.updatedAt),
    }
  }

  if (job.status === 'EXPIRED') {
    return {
      label: 'Expired',
      value: job.expiresAt ? formatShortDate(job.expiresAt) : formatShortDate(job.updatedAt),
    }
  }

  if (job.status === 'DRAFT') {
    return { label: 'Edited', value: formatShortDate(job.updatedAt) }
  }

  return { label: 'Updated', value: formatShortDate(job.updatedAt) }
}

export function jobStatusNote(job: EmployerJob) {
  switch (job.status) {
    case 'DRAFT':
      return 'Draft — candidates cannot see this posting yet.'
    case 'SUSPENDED':
      return 'Suspended by an administrator. Contact support to reactivate this posting.'
    case 'CLOSED':
      return 'Closed — the posting no longer accepts applications.'
    case 'FILLED':
      return 'Filled — the role has been hired and the posting is archived.'
    case 'EXPIRED':
      return 'Expired — the listing has passed its expiry date.'
    case 'REJECTED':
      return 'Rejected by review — editing is required before this posting can return to drafts.'
    default:
      return null
  }
}

export const STATUS_DOT_CLASS: Record<JobStatus, string> = {
  ACTIVE: 'bg-[color:var(--success)]',
  DRAFT: 'bg-[var(--muted-foreground)]',
  SUSPENDED: 'bg-[color:var(--destructive)]',
  CLOSED: 'bg-[var(--muted-foreground)]',
  FILLED: 'bg-[var(--primary)]',
  EXPIRED: 'bg-[var(--muted-foreground)]',
  REJECTED: 'bg-[color:var(--destructive)]',
}

export const SORT_OPTIONS = [
  { value: 'status', label: 'Status order' },
  { value: 'updated', label: 'Recently updated' },
  { value: 'applicants', label: 'Most applicants' },
  { value: 'title', label: 'Title A–Z' },
] as const

export type JobSort = (typeof SORT_OPTIONS)[number]['value']

const STATUS_RANK: Record<JobStatus, number> = {
  ACTIVE: 0,
  DRAFT: 1,
  SUSPENDED: 2,
  CLOSED: 3,
  FILLED: 4,
  EXPIRED: 5,
  REJECTED: 6,
}

export function sortJobs(jobs: EmployerJob[], sort: JobSort) {
  return [...jobs].sort((a, b) => {
    if (sort === 'title') return a.title.localeCompare(b.title)
    if (sort === 'applicants') {
      return b.applicationCount - a.applicationCount || a.title.localeCompare(b.title)
    }
    if (sort === 'updated') {
      return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
    }
    return (
      STATUS_RANK[a.status] - STATUS_RANK[b.status] ||
      new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
    )
  })
}

export function statusCounts(jobs: EmployerJob[]) {
  const counts: Record<JobStatus, number> = {
    DRAFT: 0,
    ACTIVE: 0,
    REJECTED: 0,
    SUSPENDED: 0,
    CLOSED: 0,
    FILLED: 0,
    EXPIRED: 0,
  }
  for (const job of jobs) counts[job.status] += 1
  return counts
}

export function totalApplications(jobs: EmployerJob[]) {
  return jobs.reduce((sum, job) => sum + job.applicationCount, 0)
}

export function totalViews(jobs: EmployerJob[]) {
  return jobs.reduce((sum, job) => sum + job.viewCount, 0)
}
