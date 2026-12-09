/**
 * Placeholder data for the employer dashboard skeleton.
 *
 * Shapes follow the services behind the gateway:
 *   company    → GET /api/companies/my-company
 *   postings   → GET /api/jobs/my-jobs
 *   inbox      → GET /api/companies/{companyId}/applications
 *   screening  → ApplicationScreeningResponse (aiShortListStatus / aiScore)
 *
 * Swap these constants for the service calls when the employer data layer is
 * wired; the components already read the backend's status vocabulary.
 */

export type ApplicationStatus =
  | 'PENDING'
  | 'REVIEWING'
  | 'SHORTLISTED'
  | 'INTERVIEW_SCHEDULED'
  | 'HIRED'
  | 'REJECTED'
  | 'WITHDRAWN'

export type JobStatus =
  | 'DRAFT'
  | 'ACTIVE'
  | 'REJECTED'
  | 'SUSPENDED'
  | 'CLOSED'
  | 'FILLED'
  | 'EXPIRED'

export type BadgeTone = 'default' | 'primary' | 'soft' | 'outline' | 'destructive' | 'success'

/** The backend's `CompanyStatus` enum (company-service). `ACTIVE` = verified. */
export type CompanyStatus = 'PENDING_VERIFICATION' | 'ACTIVE' | 'SUSPENDED'

/** The backend's `AiShortListStatus` enum (application-service screening snapshot). */
export type AiShortListStatus =
  | 'NOT_SCREENED'
  | 'AUTO_SHORTLISTED'
  | 'REVIEW_RECOMMENDED'
  | 'PENDING_REVIEW'
  | 'LOW_MATCH'

/** Mirrors the backend's `ApplicationScreeningResponse`. */
export interface ApplicationScreening {
  aiShortListStatus: AiShortListStatus
  aiScore: number | null
}

export const AI_SHORTLIST_STATUS_LABEL: Record<AiShortListStatus, string> = {
  NOT_SCREENED: 'Not screened',
  AUTO_SHORTLISTED: 'Auto-shortlisted',
  REVIEW_RECOMMENDED: 'Review recommended',
  PENDING_REVIEW: 'Awaiting review',
  LOW_MATCH: 'Low match',
}

/**
 * Employer identity. `company` mirrors `CompanyResponse` from
 * company-service (GET /api/companies/my-company); shortName, initials, and
 * headquarters are derived for the UI — headquarters comes from the company's
 * locations where `headquarters` is true. Verification is companyStatus,
 * exactly as the backend models it.
 */
export const EMPLOYER = {
  company: {
    id: 1,
    name: 'Zosh Technologies Pvt. Ltd.',
    shortName: 'Zosh Technologies',
    initials: 'ZT',
    tagline: 'Building scalable microservices & modern web apps.',
    headquarters: 'Austin, TX, USA',
    companyStatus: 'ACTIVE',
  },
  user: {
    firstName: 'Farhan',
    lastName: 'Kabir',
    initials: 'FK',
    /** Display label for the backend's ROLE_EMPLOYER. */
    role: 'Hiring manager',
  },
} as const

export interface Metric {
  id: string
  label: string
  value: string
  unit?: string
  trend: 'up' | 'down' | 'flat'
  trendLabel: string
  note: string
  good: boolean
}

export const METRICS: Metric[] = [
  {
    id: 'open-roles',
    label: 'Open roles',
    value: '3',
    trend: 'up',
    trendLabel: '1 added',
    note: 'across three teams',
    good: true,
  },
  {
    id: 'new-applications',
    label: 'New applications',
    value: '86',
    trend: 'up',
    trendLabel: '18%',
    note: 'vs. previous 30 days',
    good: true,
  },
  {
    id: 'interviews',
    label: 'In interview',
    value: '5',
    trend: 'flat',
    trendLabel: '2 today',
    note: 'across all live roles',
    good: true,
  },
  {
    id: 'time-to-hire',
    label: 'Time to hire',
    value: '18',
    unit: 'days',
    trend: 'down',
    trendLabel: '3 days',
    note: 'faster than last quarter',
    good: true,
  },
]

export interface TrendPoint {
  label: string
  value: number
}

export const APPLICATION_TREND: TrendPoint[] = [
  { label: 'Oct 12', value: 8 },
  { label: 'Oct 19', value: 11 },
  { label: 'Oct 26', value: 7 },
  { label: 'Nov 2', value: 13 },
  { label: 'Nov 9', value: 10 },
  { label: 'Nov 16', value: 16 },
  { label: 'Nov 23', value: 12 },
  { label: 'Nov 30', value: 9 },
]

export interface PipelineStage {
  id: ApplicationStatus
  label: string
  count: number
  /** Progression through the funnel, used as the bar's strength. */
  strength: number
}

export const PIPELINE: PipelineStage[] = [
  { id: 'PENDING', label: 'New', count: 18, strength: 0.3 },
  { id: 'REVIEWING', label: 'In review', count: 12, strength: 0.46 },
  { id: 'SHORTLISTED', label: 'Shortlisted', count: 8, strength: 0.64 },
  { id: 'INTERVIEW_SCHEDULED', label: 'Interviewing', count: 5, strength: 0.82 },
  { id: 'HIRED', label: 'Hired', count: 2, strength: 1 },
]

export interface RecentApplication {
  id: string
  name: string
  initials: string
  role: string
  /** Job location — from the job's flattened `JobLocation` (city/state/country). */
  location: string
  /** `Instant` — ISO timestamp of submission (`ApplicationResponse.appliedAt`). */
  appliedAt: string
  status: ApplicationStatus
  /** Mirrors `ApplicationScreeningResponse` on the application. */
  screening: ApplicationScreening
  /** `ApplicationResponse.isStarred`. */
  starred: boolean
}

export const RECENT_APPLICATIONS: RecentApplication[] = [
  {
    id: 'app-1',
    name: 'Ayesha Rahman',
    initials: 'AR',
    role: 'Senior Backend Engineer',
    location: 'Austin, TX',
    appliedAt: '2025-12-02T10:42:00Z',
    status: 'REVIEWING',
    screening: { aiShortListStatus: 'AUTO_SHORTLISTED', aiScore: 92 },
    starred: true,
  },
  {
    id: 'app-2',
    name: 'Tanvir Hasan',
    initials: 'TH',
    role: 'Product Designer',
    location: 'Remote · Austin, TX',
    appliedAt: '2025-12-02T09:15:00Z',
    status: 'PENDING',
    screening: { aiShortListStatus: 'NOT_SCREENED', aiScore: null },
    starred: false,
  },
  {
    id: 'app-3',
    name: 'Mira Chowdhury',
    initials: 'MC',
    role: 'Frontend Engineer',
    location: 'Austin, TX',
    appliedAt: '2025-12-01T16:38:00Z',
    status: 'SHORTLISTED',
    screening: { aiShortListStatus: 'AUTO_SHORTLISTED', aiScore: 84 },
    starred: false,
  },
  {
    id: 'app-4',
    name: 'Rafi Ahmed',
    initials: 'RA',
    role: 'Frontend Engineer',
    location: 'Austin, TX',
    appliedAt: '2025-12-01T14:07:00Z',
    status: 'INTERVIEW_SCHEDULED',
    screening: { aiShortListStatus: 'AUTO_SHORTLISTED', aiScore: 88 },
    starred: false,
  },
  {
    id: 'app-5',
    name: 'Nusrat Jahan',
    initials: 'NJ',
    role: 'Senior Backend Engineer',
    location: 'Austin, TX',
    appliedAt: '2025-12-01T11:26:00Z',
    status: 'PENDING',
    screening: { aiShortListStatus: 'NOT_SCREENED', aiScore: null },
    starred: false,
  },
  {
    id: 'app-6',
    name: 'Sadia Karim',
    initials: 'SK',
    role: 'QA Engineer',
    location: 'Dallas, TX',
    appliedAt: '2025-11-30T17:52:00Z',
    status: 'PENDING',
    screening: { aiShortListStatus: 'PENDING_REVIEW', aiScore: 61 },
    starred: false,
  },
  {
    id: 'app-7',
    name: 'Imran Hossain',
    initials: 'IH',
    role: 'DevOps Engineer',
    location: 'Remote · Austin, TX',
    appliedAt: '2025-11-30T09:04:00Z',
    status: 'REVIEWING',
    screening: { aiShortListStatus: 'PENDING_REVIEW', aiScore: 54 },
    starred: false,
  },
  {
    id: 'app-8',
    name: 'Tania Sultana',
    initials: 'TS',
    role: 'DevOps Engineer',
    location: 'Remote · Austin, TX',
    appliedAt: '2025-11-29T15:47:00Z',
    status: 'REJECTED',
    screening: { aiShortListStatus: 'REVIEW_RECOMMENDED', aiScore: 47 },
    starred: false,
  },
]

export type AiInsightTone = 'shortlist' | 'review' | 'suggestion'

export interface AiInsight {
  id: string
  tone: AiInsightTone
  title: string
  detail: string
  href: string
}

export const AI_INSIGHTS: AiInsight[] = [
  {
    id: 'ai-auto-shortlist',
    tone: 'shortlist',
    title: '5 candidates auto-shortlisted today',
    detail:
      'Across three live roles, the screening pass cleared the 85-point bar. Skills coverage carried every suggestion — open the desk to read the evidence.',
    href: '/employer/ai-screening',
  },
  {
    id: 'ai-human-read',
    tone: 'review',
    title: '8 scored candidates need a human read',
    detail:
      'Five are flagged for a closer review and three sit in the middle band. The model makes suggestions, not decisions.',
    href: '/employer/ai-screening',
  },
  {
    id: 'ai-first-pass',
    tone: 'suggestion',
    title: 'Suggestion: 2 applications are waiting for a first pass',
    detail:
      'Both are on the Senior Backend Engineer role. Run their first screening pass, then read the evidence against the rubric.',
    href: '/employer/ai-screening',
  },
]

export interface LivePosting {
  id: string
  title: string
  status: JobStatus
  applicants: number
  views: number
  closingLabel: string
}

export const LIVE_POSTINGS: LivePosting[] = [
  {
    id: 'job-1',
    title: 'Senior Backend Engineer',
    status: 'ACTIVE',
    applicants: 6,
    views: 1_204,
    closingLabel: 'Closes 28 Dec',
  },
  {
    id: 'job-2',
    title: 'Product Designer',
    status: 'ACTIVE',
    applicants: 4,
    views: 760,
    closingLabel: 'Closes 5 Jan',
  },
  {
    id: 'job-3',
    title: 'Frontend Engineer',
    status: 'ACTIVE',
    applicants: 5,
    views: 980,
    closingLabel: 'Closes 12 Jan',
  },
  {
    id: 'job-4',
    title: 'DevOps Engineer',
    status: 'CLOSED',
    applicants: 2,
    views: 2_108,
    closingLabel: 'Closed 22 Nov',
  },
]

export interface AttentionItem {
  id: string
  title: string
  detail: string
  icon: 'review' | 'shortlist' | 'interview'
  href: string
}

export const ATTENTION_ITEMS: AttentionItem[] = [
  {
    id: 'attention-review',
    title: '6 applications waiting for review',
    detail: 'Senior Backend Engineer',
    icon: 'review',
    href: '/employer/applications',
  },
  {
    id: 'attention-shortlist',
    title: '8 shortlisted candidates need a decision',
    detail: 'Across design and engineering',
    icon: 'shortlist',
    href: '/employer/applications',
  },
  {
    id: 'attention-interviews',
    title: '2 interviews scheduled today',
    detail: 'Ayesha Rahman and Rafi Ahmed',
    icon: 'interview',
    href: '/employer/applications',
  },
]

export const APPLICATION_STATUS_LABEL: Record<ApplicationStatus, string> = {
  PENDING: 'New',
  REVIEWING: 'In review',
  SHORTLISTED: 'Shortlisted',
  INTERVIEW_SCHEDULED: 'Interview',
  HIRED: 'Hired',
  REJECTED: 'Rejected',
  WITHDRAWN: 'Withdrawn',
}

export const APPLICATION_STATUS_TONE: Record<ApplicationStatus, BadgeTone> = {
  PENDING: 'soft',
  REVIEWING: 'default',
  SHORTLISTED: 'primary',
  INTERVIEW_SCHEDULED: 'primary',
  HIRED: 'success',
  REJECTED: 'destructive',
  WITHDRAWN: 'soft',
}

export const JOB_STATUS_LABEL: Record<JobStatus, string> = {
  DRAFT: 'Draft',
  ACTIVE: 'Active',
  REJECTED: 'Rejected',
  SUSPENDED: 'Suspended',
  CLOSED: 'Closed',
  FILLED: 'Filled',
  EXPIRED: 'Expired',
}

export const JOB_STATUS_TONE: Record<JobStatus, BadgeTone> = {
  DRAFT: 'soft',
  ACTIVE: 'success',
  REJECTED: 'destructive',
  SUSPENDED: 'destructive',
  CLOSED: 'outline',
  FILLED: 'primary',
  EXPIRED: 'soft',
}
